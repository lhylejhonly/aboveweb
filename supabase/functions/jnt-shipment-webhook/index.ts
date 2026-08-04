import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type JsonRecord = Record<string, unknown>;

function json(body: JsonRecord, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function normalizeWebhookPayload(payload: JsonRecord) {
  const data = (payload.data ?? payload.result ?? payload) as JsonRecord;
  return {
    trackingNumber: String(data.tracking_number ?? data.trackingNo ?? data.billCode ?? ''),
    waybillNumber: String(data.waybill_number ?? data.waybillNo ?? data.billCode ?? ''),
    status: String(data.status ?? data.shipping_status ?? 'in_transit'),
    description: data.description ? String(data.description) : null,
    location: data.location ? String(data.location) : null,
    happenedAt: data.happened_at ?? data.time ?? data.timestamp ?? new Date().toISOString(),
    raw: payload,
  };
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const webhookSecret = Deno.env.get('JNT_WEBHOOK_SECRET');
  if (webhookSecret) {
    const signature = req.headers.get('x-jnt-signature') ?? req.headers.get('x-webhook-secret');
    if (signature !== webhookSecret) return json({ error: 'Invalid webhook signature' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) return json({ error: 'Server is not configured' }, 500);

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const payload = await req.json().catch(() => ({}));
  const event = normalizeWebhookPayload(payload);

  if (!event.trackingNumber && !event.waybillNumber) {
    return json({ error: 'Missing tracking or waybill number' }, 400);
  }

  const query = supabase.from('shipments').select('*').limit(1);
  const { data: shipment, error } = event.trackingNumber
    ? await query.eq('tracking_number', event.trackingNumber).single()
    : await query.eq('waybill_number', event.waybillNumber).single();

  if (error || !shipment) return json({ error: 'Shipment not found' }, 404);

  const { data: updated, error: updateError } = await supabase
    .from('shipments')
    .update({
      shipping_status: event.status,
      raw_track_response: payload,
      updated_at: new Date().toISOString(),
    })
    .eq('id', shipment.id)
    .select()
    .single();

  if (updateError) return json({ error: updateError.message }, 500);

  await supabase.from('shipment_events').insert({
    shipment_id: shipment.id,
    status: event.status,
    description: event.description,
    location: event.location,
    happened_at: event.happenedAt,
    raw_event: event.raw,
  });

  await supabase.from('orders').update({
    status: event.status === 'delivered' ? 'delivered' : 'shipped',
    updated_at: new Date().toISOString(),
  }).eq('id', shipment.order_id);

  return json({ shipment: updated });
});
