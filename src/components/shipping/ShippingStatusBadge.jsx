import { shippingStatusLabel, shippingStatusTone } from '../../lib/shippingStatus';

export default function ShippingStatusBadge({ status, className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${shippingStatusTone(status)} ${className}`}>
      {shippingStatusLabel(status)}
    </span>
  );
}

