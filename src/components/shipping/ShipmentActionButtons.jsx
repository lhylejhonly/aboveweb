import { Ban, FileText, MapPinned, PackagePlus, Printer, RefreshCw, Truck } from 'lucide-react';

function ActionButton({ children, icon: Icon, onClick, disabled, variant = 'secondary', title }) {
  const styles = {
    primary: 'bg-[#5C4B3C] text-white hover:bg-[#2C2C2C]',
    secondary: 'border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B] hover:bg-[#F5F2EC]',
    danger: 'border border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300',
  };

  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${styles[variant]}`}
    >
      <Icon size={14} /> {children}
    </button>
  );
}

/** Reusable role-gated controls for the order detail screen. */
export default function ShipmentActionButtons({
  order,
  shipment,
  loadingAction,
  onApprove,
  onGenerate,
  onPrint,
  onTrack,
  onCancel,
  onBookPickup,
  onRefresh,
}) {
  const orderStatus = String(order?.order_status ?? order?.orderStatus ?? order?.status ?? 'pending').toLowerCase();
  const shipmentStatus = String(shipment?.shipping_status ?? shipment?.shippingStatus ?? '').toLowerCase();
  const hasShipment = Boolean(shipment?.shipment_id ?? shipment?.shipmentId ?? shipment?.id ?? order?.shipment_id ?? order?.shipmentId);
  const hasLabel = Boolean(shipment?.label_url ?? shipment?.labelUrl ?? order?.label_url ?? order?.labelUrl);
  const hasTracking = Boolean(shipment?.tracking_number ?? shipment?.trackingNumber ?? order?.tracking_number ?? order?.trackingNumber);
  const isCancelled = shipmentStatus === 'cancelled' || orderStatus === 'cancelled';
  const isPending = orderStatus === 'pending';
  const canGenerate = !hasShipment && ['pending', 'approved', 'ready_for_shipment'].includes(orderStatus);
  const busy = Boolean(loadingAction);

  return (
    <div className="flex flex-wrap gap-2" aria-label="Shipment actions">
      <ActionButton icon={Truck} onClick={onApprove} disabled={busy || !isPending || hasShipment} variant="primary" title="Approve order and create the J&T shipment">
        {loadingAction === 'approve' ? 'Approving…' : 'Approve Order'}
      </ActionButton>
      <ActionButton icon={PackagePlus} onClick={onGenerate} disabled={busy || !canGenerate} title="Retry or generate the J&T waybill">
        {loadingAction === 'generate' ? 'Generating…' : 'Generate Waybill'}
      </ActionButton>
      <ActionButton icon={Printer} onClick={onPrint} disabled={busy || !hasLabel} title={hasLabel ? 'Open the official J&T PDF label' : 'A waybill is required before printing'}>
        {loadingAction === 'print' ? 'Opening…' : 'Print Waybill'}
      </ActionButton>
      <ActionButton icon={MapPinned} onClick={onTrack} disabled={busy || !hasTracking} title="View the shipment timeline">
        Track Shipment
      </ActionButton>
      <ActionButton icon={RefreshCw} onClick={onRefresh} disabled={busy || !hasShipment || isCancelled} title="Refresh status from J&T Express">
        {loadingAction === 'refresh' ? 'Refreshing…' : 'Refresh Status'}
      </ActionButton>
      <ActionButton icon={FileText} onClick={onBookPickup} disabled={busy || !hasShipment || isCancelled} title="Request a J&T pickup">
        {loadingAction === 'pickup' ? 'Booking…' : 'Book Pickup'}
      </ActionButton>
      <ActionButton icon={Ban} onClick={onCancel} disabled={busy || !hasShipment || isCancelled} variant="danger" title="Cancel the J&T shipment">
        {loadingAction === 'cancel' ? 'Cancelling…' : 'Cancel Shipment'}
      </ActionButton>
    </div>
  );
}

