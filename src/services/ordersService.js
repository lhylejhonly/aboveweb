import { apiRequest, unwrapApiData } from './apiClient';

export const createOrder = (payload) =>
  apiRequest('/orders', { method: 'POST', body: payload, auth: false });

export const getOrder = (orderId) =>
  apiRequest(`/orders/${encodeURIComponent(orderId)}`);

export const getOrderTracking = (orderId) =>
  apiRequest(`/orders/${encodeURIComponent(orderId)}/tracking`);

export const approveOrder = (orderId) =>
  apiRequest(`/admin/orders/${encodeURIComponent(orderId)}/approve`, { method: 'POST' });

export const createOrderShipment = (orderId) =>
  apiRequest(`/admin/orders/${encodeURIComponent(orderId)}/shipments`, { method: 'POST' });

export const cancelOrderShipment = (orderId) =>
  apiRequest(`/admin/orders/${encodeURIComponent(orderId)}/shipments/cancel`, { method: 'POST' });

export const bookOrderPickup = (orderId) =>
  apiRequest(`/admin/orders/${encodeURIComponent(orderId)}/shipments/pickup`, { method: 'POST' });

export const getOrderWaybill = (orderId) =>
  apiRequest(`/admin/orders/${encodeURIComponent(orderId)}/waybill`);

export const refreshOrderTracking = (orderId) =>
  apiRequest(`/admin/orders/${encodeURIComponent(orderId)}/tracking/refresh`, { method: 'POST' });

export function getOrderFromResponse(payload) {
  const data = unwrapApiData(payload);
  return data?.order ?? data;
}

export function getShipmentFromOrder(order) {
  if (!order) return null;
  return order.shipment
    ?? order.latestShipment
    ?? order.latest_shipment
    ?? (Array.isArray(order.shipments) ? order.shipments[0] : null)
    ?? (order.shipment_id || order.shipmentId ? order : null);
}

export function getLabelUrl(payload, order) {
  const data = unwrapApiData(payload);
  const shipment = getShipmentFromOrder(data?.order ?? data) ?? getShipmentFromOrder(order);
  return data?.labelUrl
    ?? data?.label_url
    ?? data?.url
    ?? data?.waybillUrl
    ?? data?.waybill_url
    ?? shipment?.labelUrl
    ?? shipment?.label_url
    ?? order?.labelUrl
    ?? order?.label_url
    ?? null;
}

