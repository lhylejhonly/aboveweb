import {
  Check, Circle, Clock3, MapPin, PackageCheck, RotateCcw, Truck, XCircle,
} from 'lucide-react';
import {
  SHIPMENT_STEPS, formatDateTime, normalizeShippingStatus, shippingStatusLabel,
} from '../../lib/shippingStatus';

const STEP_ICONS = {
  pending_pickup: Clock3,
  picked_up: PackageCheck,
  in_transit: Truck,
  out_for_delivery: MapPin,
  delivered: Check,
  failed_delivery: XCircle,
  returned: RotateCcw,
};

function eventForStatus(events, status) {
  return events.find((event) => normalizeShippingStatus(event.status) === status);
}

/** A carrier-neutral timeline; J&T status wording is normalized in one place. */
export default function ShipmentTimeline({ status, events = [], lastUpdated }) {
  const normalizedStatus = normalizeShippingStatus(status);
  const activeIndex = SHIPMENT_STEPS.findIndex((step) => step.key === normalizedStatus);
  const isException = normalizedStatus === 'failed_delivery' || normalizedStatus === 'returned';
  const progressIndex = isException ? 3 : activeIndex;

  return (
    <ol className="space-y-0" aria-label="Shipment progress">
      {SHIPMENT_STEPS.map((step, index) => {
        const Icon = STEP_ICONS[step.key] ?? Circle;
        const isCurrent = step.key === normalizedStatus;
        const isCompleted = !isException && index < activeIndex;
        const isFailedStep = step.key === 'failed_delivery' || step.key === 'returned';
        const isFuture = isException
          ? !isCurrent && !isFailedStep && index > progressIndex
          : index > activeIndex;
        const event = eventForStatus(events, step.key);

        return (
          <li key={step.key} className="relative flex gap-3 pb-5 last:pb-0">
            {index < SHIPMENT_STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-[15px] top-8 h-[calc(100%-20px)] w-px ${
                  isCompleted || (isCurrent && !isException) ? 'bg-[#8B7355]' : 'bg-[#C2A878]/25'
                }`}
              />
            )}
            <span className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border ${
              isCurrent
                ? isException
                  ? 'border-red-500 bg-red-500 text-white'
                  : 'border-[#5C4B3C] bg-[#5C4B3C] text-white'
                : isCompleted
                  ? 'border-[#8B7355] bg-[#F5F1EA] text-[#8B7355]'
                  : 'border-[#C2A878]/30 bg-white text-[#C2A878]'
            }`}>
              {isCompleted ? <Check size={14} /> : <Icon size={14} />}
            </span>
            <div className={`min-w-0 pt-1 ${isFuture ? 'opacity-50' : ''}`}>
              <p className={`text-sm font-semibold ${isCurrent ? 'text-[#2C2C2C]' : 'text-[#6B5B4B]'}`}>
                {step.label}
              </p>
              {event?.description && <p className="mt-0.5 text-xs text-[#8B7355]">{event.description}</p>}
              {event?.location && <p className="mt-0.5 text-xs text-[#8B7355]">{event.location}</p>}
              {event?.happenedAt || event?.happened_at ? (
                <p className="mt-0.5 text-xs text-[#B89F7A]">{formatDateTime(event.happenedAt ?? event.happened_at)}</p>
              ) : isCurrent && lastUpdated ? (
                <p className="mt-0.5 text-xs text-[#B89F7A]">Updated {formatDateTime(lastUpdated)}</p>
              ) : null}
            </div>
          </li>
        );
      })}
      {activeIndex < 0 && (
        <li className="pt-2 text-sm text-[#8B7355]">Current carrier status: {shippingStatusLabel(status)}</li>
      )}
    </ol>
  );
}

