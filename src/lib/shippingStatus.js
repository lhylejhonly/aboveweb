export const SHIPMENT_STEPS = [
  { key: 'pending_pickup', label: 'Pending Pickup' },
  { key: 'picked_up', label: 'Picked Up' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'failed_delivery', label: 'Failed Delivery' },
  { key: 'returned', label: 'Returned' },
];

const STATUS_ALIASES = {
  pending: 'pending_pickup',
  pending_pickup: 'pending_pickup',
  ready_for_shipment: 'pending_pickup',
  shipment_created: 'pending_pickup',
  created: 'pending_pickup',
  pickup_pending: 'pending_pickup',
  picked_up: 'picked_up',
  pickedup: 'picked_up',
  in_transit: 'in_transit',
  transit: 'in_transit',
  out_for_delivery: 'out_for_delivery',
  outfordelivery: 'out_for_delivery',
  delivered: 'delivered',
  failed_delivery: 'failed_delivery',
  delivery_failed: 'failed_delivery',
  failed: 'failed_delivery',
  returned: 'returned',
  return_to_sender: 'returned',
  cancelled: 'cancelled',
};

export function normalizeShippingStatus(status) {
  if (!status) return 'pending_pickup';
  const key = String(status)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
    .replace(/[^a-z_]/g, '');
  return STATUS_ALIASES[key] ?? key;
}

export function shippingStatusLabel(status) {
  const normalized = normalizeShippingStatus(status);
  return SHIPMENT_STEPS.find((step) => step.key === normalized)?.label
    ?? normalized.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function shippingStatusTone(status) {
  const normalized = normalizeShippingStatus(status);
  if (normalized === 'delivered') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (normalized === 'failed_delivery' || normalized === 'returned' || normalized === 'cancelled') {
    return 'bg-red-50 text-red-700 border-red-200';
  }
  if (normalized === 'out_for_delivery') return 'bg-violet-50 text-violet-700 border-violet-200';
  if (normalized === 'in_transit' || normalized === 'picked_up') return 'bg-blue-50 text-blue-700 border-blue-200';
  return 'bg-amber-50 text-amber-700 border-amber-200';
}

export function formatAddress(address = {}) {
  const value = typeof address === 'string' ? { address } : address;
  return [
    value.address ?? value.completeAddress ?? value.complete_address,
    value.barangay,
    value.municipality,
    value.city,
    value.province,
    value.postalCode ?? value.postal_code ?? value.zip ?? value.zipCode,
  ].filter(Boolean).join(', ');
}

export function formatDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

