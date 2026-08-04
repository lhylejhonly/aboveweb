import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type ShipmentAction = 'create' | 'track' | 'label' | 'cancel';

type JsonRecord = Record<string, unknown>;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const SHIPMENT_STATUSES: Record<string, string> = {
  pending: 'pending',
  created: 'created',
  picked_up: 'picked_up',
  in_transit: 'in_transit',
  out_for_delivery: 'out_for_delivery',
  delivered: 'delivered',
  cancelled: 'cancelled',
  failed: 'failed',
};

function json(body: JsonRecord, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function requireEnv(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

function compact<T extends JsonRecord>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined && v !== null && v !== '')) as T;
}

function generateMockCode(prefix: string) {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
  return `${prefix}${stamp}${random}`;
}

function getShippingAddress(order: JsonRecord) {
  const address = (order.shipping_address ?? {}) as JsonRecord;
  return {
    name: order.full_name,
    phone: order.phone,
    address: address.address,
    barangay: address.barangay,
    city: address.city,
    province: address.province,
    zip: address.zip ?? address.zipCode ?? address.zip_code,
  };
}

function normalizeJntResponse(payload: JsonRecord) {
  const data = (payload.data ?? payload.result ?? payload) as JsonRecord;
  return {
    providerOrderId: String(data.order_id ?? data.txlogistic_id ?? data.billCode ?? data.id ?? ''),
    trackingNumber: String(data.tracking_number ?? data.trackingNo ?? data.billCode ?? data.waybillNo ?? ''),
    waybillNumber: String(data.waybill_number ?? data.waybillNo ?? data.billCode ?? data.trackingNo ?? ''),
    labelUrl: String(data.label_url ?? data.labelUrl ?? data.pdf_url ?? data.printUrl ?? ''),
    shippingStatus: String(data.status ?? data.shipping_status ?? 'created'),
    estimatedDelivery: data.estimated_delivery ?? data.estimatedDelivery ?? null,
  };
}

async function callJntApi(path: string, payload: JsonRecord) {
  const baseUrl = requireEnv('JNT_API_BASE_URL').replace(/\/$/, '');
  const apiKey = requireEnv('JNT_API_KEY');
  const customerCode = Deno.env.get('JNT_CUSTOMER_CODE');
  const secret = Deno.env.get('JNT_API_SECRET');

  const body = compact({
    customerCode,
    ...payload,
  });

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };

  // J&T contracts differ by market. If your account requires signatures,
  // add the exact signature header here from your merchant documentation.
  if (secret) headers['X-Api-Secret'] = secret;

  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  const text = await response.text();
  let data: JsonRecord = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!response.ok) {
    throw Object.assign(new Error(`J&T API failed with status ${response.status}`), {
      statusCode: response.status,
      responsePayload: data,
      requestPayload: body,
    });
  }

  return { statusCode: response.status, requestPayload: body, responsePayload: data };
}

async function createShipmentWithProvider(order: JsonRecord) {
  const useMock = Deno.env.get('JNT_MOCK_MODE') !== 'false' || !Deno.env.get('JNT_API_BASE_URL');

  if (useMock) {
    const trackingNumber = generateMockCode('JT');
    const waybillNumber = generateMockCode('WB');
    return {
      requestPayload: { mock: true, order_id: order.id },
      responsePayload: {
        mock: true,
        tracking_number: trackingNumber,
        waybill_number: waybillNumber,
        shipping_status: 'created',
      },
      normalized: {
        providerOrderId: String(order.id),
        trackingNumber,
        waybillNumber,
        labelUrl: '',
        shippingStatus: 'created',
        estimatedDelivery: null,
      },
      statusCode: 200,
    };
  }

  const receiver = getShippingAddress(order);
  const orderItems = Array.isArray(order.order_items) ? order.order_items : [];
  const payload = {
    order_id: order.order_number ?? order.id,
    receiver,
    cod_amount: order.payment_method === 'cod' ? order.total : 0,
    items: orderItems.map((item: JsonRecord) => ({
      name: item.product_name,
      quantity: item.quantity,
      price: item.unit_price,
      size: item.size,
    })),
  };

  const result = await callJntApi('/shipments/create', payload);
  return { ...result, normalized: normalizeJntResponse(result.responsePayload) };
}

async function trackShipmentWithProvider(shipment: JsonRecord) {
  const useMock = Deno.env.get('JNT_MOCK_MODE') !== 'false' || !Deno.env.get('JNT_API_BASE_URL');

  if (useMock) {
    return {
      requestPayload: { mock: true, tracking_number: shipment.tracking_number },
      responsePayload: {
        mock: true,
        tracking_number: shipment.tracking_number,
        shipping_status: shipment.shipping_status ?? 'created',
        events: [],
      },
      normalized: {
        shippingStatus: String(shipment.shipping_status ?? 'created'),
        events: [],
      },
      statusCode: 200,
    };
  }

  const result = await callJntApi('/shipments/track', {
    tracking_number: shipment.tracking_number,
    waybill_number: shipment.waybill_number,
  });
  const data = (result.responsePayload.data ?? result.responsePayload.result ?? result.responsePayload) as JsonRecord;
  return {
    ...result,
    normalized: {
      shippingStatus: String(data.status ?? data.shipping_status ?? shipment.shipping_status ?? 'created'),
      events: Array.isArray(data.events) ? data.events : [],
    },
  };
}

async function cancelShipmentWithProvider(shipment: JsonRecord) {
  const useMock = Deno.env.get('JNT_MOCK_MODE') !== 'false' || !Deno.env.get('JNT_API_BASE_URL');

  if (useMock) {
    return {
      requestPayload: { mock: true, tracking_number: shipment.tracking_number },
      responsePayload: { mock: true, shipping_status: 'cancelled' },
      normalized: { shippingStatus: 'cancelled' },
      statusCode: 200,
    };
  }

  const result = await callJntApi('/shipments/cancel', {
    tracking_number: shipment.tracking_number,
    waybill_number: shipment.waybill_number,
  });
  return {
    ...result,
    normalized: { shippingStatus: 'cancelled' },
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const supabaseUrl = requireEnv('SUPABASE_URL');
  const serviceRoleKey = requireEnv('SUPABASE_SERVICE_ROLE_KEY');
  const anonKey = requireEnv('SUPABASE_ANON_KEY');
  const authHeader = req.headers.get('Authorization') ?? '';

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  const { data: authData, error: authError } = await userClient.auth.getUser();
  if (authError || !authData.user) return json({ error: 'Unauthorized' }, 401);

  const { data: profile } = await adminClient
    .from('profiles')
    .select('role')
    .eq('id', authData.user.id)
    .single();

  const isAdmin = profile?.role === 'admin';
  if (!isAdmin) return json({ error: 'Forbidden' }, 403);

  const body = await req.json().catch(() => ({}));
  const action = String(body.action ?? '') as ShipmentAction;
  const orderId = String(body.order_id ?? '');
  const shipmentId = body.shipment_id ? String(body.shipment_id) : '';

  if (!['create', 'track', 'label', 'cancel'].includes(action)) {
    return json({ error: 'Invalid shipment action' }, 400);
  }

  try {
    if (action === 'create') {
      if (!orderId) return json({ error: 'Missing order_id' }, 400);

      const { data: existing } = await adminClient
        .from('shipments')
        .select('*')
        .eq('order_id', orderId)
        .eq('provider', 'jnt')
        .maybeSingle();

      if (existing?.tracking_number || existing?.waybill_number) {
        return json({ shipment: existing, duplicate: true });
      }

      const { data: order, error: orderError } = await adminClient
        .from('orders')
        .select('*, order_items(id, product_name, size, quantity, unit_price)')
        .eq('id', orderId)
        .single();

      if (orderError || !order) return json({ error: 'Order not found' }, 404);

      const provider = await createShipmentWithProvider(order);
      const normalized = provider.normalized;

      const { data: shipment, error: shipmentError } = await adminClient
        .from('shipments')
        .upsert({
          order_id: orderId,
          courier: 'J&T Express',
          provider: 'jnt',
          provider_order_id: normalized.providerOrderId || null,
          tracking_number: normalized.trackingNumber || null,
          waybill_number: normalized.waybillNumber || null,
          label_url: normalized.labelUrl || null,
          label_format: normalized.labelUrl ? 'url' : null,
          shipping_status: normalized.shippingStatus || 'created',
          estimated_delivery: normalized.estimatedDelivery,
          raw_create_response: provider.responsePayload,
          last_error: null,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'order_id,provider' })
        .select()
        .single();

      if (shipmentError) throw shipmentError;

      await adminClient.from('orders').update({
        status: 'shipped',
        tracking_number: shipment.tracking_number,
        courier: shipment.courier,
        estimated_delivery: shipment.estimated_delivery,
        updated_at: new Date().toISOString(),
      }).eq('id', orderId);

      await adminClient.from('shipment_api_logs').insert({
        order_id: orderId,
        shipment_id: shipment.id,
        action,
        request_payload: provider.requestPayload,
        response_payload: provider.responsePayload,
        status_code: provider.statusCode,
      });

      return json({ shipment });
    }

    const shipmentQuery = adminClient
      .from('shipments')
      .select('*')
      .limit(1);

    const { data: shipment, error: shipmentError } = shipmentId
      ? await shipmentQuery.eq('id', shipmentId).single()
      : await shipmentQuery.eq('order_id', orderId).eq('provider', 'jnt').single();

    if (shipmentError || !shipment) return json({ error: 'Shipment not found' }, 404);

    if (action === 'label') {
      if (shipment.label_url) return json({ shipment, label_url: shipment.label_url });
      return json({ shipment, label_url: null, message: 'No provider label URL yet. Use the built-in print waybill.' });
    }

    if (action === 'track') {
      const provider = await trackShipmentWithProvider(shipment);
      const normalized = provider.normalized;

      const { data: updated, error: updateError } = await adminClient
        .from('shipments')
        .update({
          shipping_status: normalized.shippingStatus,
          raw_track_response: provider.responsePayload,
          last_error: null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', shipment.id)
        .select()
        .single();

      if (updateError) throw updateError;

      const events = Array.isArray(normalized.events) ? normalized.events : [];
      if (events.length > 0) {
        await adminClient.from('shipment_events').insert(events.map((event: JsonRecord) => ({
          shipment_id: shipment.id,
          status: String(event.status ?? normalized.shippingStatus),
          description: String(event.description ?? event.desc ?? ''),
          location: event.location ? String(event.location) : null,
          happened_at: event.happened_at ?? event.time ?? event.timestamp ?? null,
          raw_event: event,
        })));
      }

      await adminClient.from('orders').update({
        status: normalized.shippingStatus === SHIPMENT_STATUSES.delivered ? 'delivered' : 'shipped',
        updated_at: new Date().toISOString(),
      }).eq('id', shipment.order_id);

      await adminClient.from('shipment_api_logs').insert({
        order_id: shipment.order_id,
        shipment_id: shipment.id,
        action,
        request_payload: provider.requestPayload,
        response_payload: provider.responsePayload,
        status_code: provider.statusCode,
      });

      return json({ shipment: updated });
    }

    if (action === 'cancel') {
      const provider = await cancelShipmentWithProvider(shipment);
      const { data: updated, error: updateError } = await adminClient
        .from('shipments')
        .update({
          shipping_status: 'cancelled',
          cancelled_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', shipment.id)
        .select()
        .single();

      if (updateError) throw updateError;

      await adminClient.from('shipment_api_logs').insert({
        order_id: shipment.order_id,
        shipment_id: shipment.id,
        action,
        request_payload: provider.requestPayload,
        response_payload: provider.responsePayload,
        status_code: provider.statusCode,
      });

      return json({ shipment: updated });
    }

    return json({ error: 'Unsupported action' }, 400);
  } catch (error) {
    const e = error as Error & { statusCode?: number; responsePayload?: JsonRecord; requestPayload?: JsonRecord };
    await adminClient.from('shipment_api_logs').insert({
      order_id: orderId || null,
      shipment_id: shipmentId || null,
      action,
      request_payload: e.requestPayload ?? body,
      response_payload: e.responsePayload ?? null,
      status_code: e.statusCode ?? null,
      error_message: e.message,
    });
    return json({ error: e.message || 'Shipment request failed' }, 500);
  }
});
