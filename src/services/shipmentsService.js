import { supabase } from '../lib/supabaseClient';

export async function invokeShipmentAction(action, payload = {}) {
  if (!supabase) {
    return { data: null, error: new Error('Supabase is not configured') };
  }

  const { data, error } = await supabase.functions.invoke('jnt-shipment', {
    body: { action, ...payload },
  });

  if (error) return { data: null, error };
  if (data?.error) return { data: null, error: new Error(data.error) };
  return { data, error: null };
}

export const createShipment = (orderId) =>
  invokeShipmentAction('create', { order_id: orderId });

export const trackShipment = ({ orderId, shipmentId } = {}) =>
  invokeShipmentAction('track', { order_id: orderId, shipment_id: shipmentId });

export const getShipmentLabel = ({ orderId, shipmentId } = {}) =>
  invokeShipmentAction('label', { order_id: orderId, shipment_id: shipmentId });

export const cancelShipment = ({ orderId, shipmentId } = {}) =>
  invokeShipmentAction('cancel', { order_id: orderId, shipment_id: shipmentId });
