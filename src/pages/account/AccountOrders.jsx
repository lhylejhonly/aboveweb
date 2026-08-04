import { useEffect, useState, useRef, useCallback } from 'react';
import { ShoppingBag, Package, Truck, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Link, useSearchParams } from 'react-router-dom';
import { formatCurrency } from '../../lib/currency';
import { AnimatePresence, motion } from 'framer-motion';

const STEPS = [
  { key: 'pending',    label: 'Order Placed',  icon: Clock,       desc: 'We received your order.' },
  { key: 'processing', label: 'Processing',    icon: Package,     desc: 'Staff is preparing your items.' },
  { key: 'shipped',    label: 'Shipped',       icon: Truck,       desc: 'Your order is on the way.' },
  { key: 'delivered',  label: 'Delivered',     icon: CheckCircle, desc: 'Package delivered successfully.' },
];

const STATUS_INDEX = { pending: 0, processing: 1, shipped: 2, delivered: 3 };

const STATUS_COLOR = {
  pending:    'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped:    'bg-indigo-100 text-indigo-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-600',
  refunded:   'bg-gray-100 text-gray-600',
};

function StatusToast({ msg, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 4000);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      className="fixed top-20 right-4 z-50 flex items-center gap-3 bg-[#5C4B3C] text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-xl"
    >
      <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
      {msg}
    </motion.div>
  );
}

function OrderTracker({ order }) {
  const idx   = STATUS_INDEX[order.status] ?? 0;
  const isBad = order.status === 'cancelled' || order.status === 'refunded';
  const shipment = Array.isArray(order.shipments) ? order.shipments[0] : null;

  return (
    <div className="px-6 py-5 border-t border-[#C2A878]/10">
      {isBad ? (
        <div className="flex items-center gap-2 text-red-500 text-sm font-semibold">
          <XCircle size={16} />
          Order {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </div>
      ) : (
        <>
          <div className="flex items-start">
            {STEPS.map((step, i) => {
              const Icon     = step.icon;
              const done     = i <= idx;
              const isActive = i === idx;
              const isLast   = i === STEPS.length - 1;
              return (
                <div key={step.key} className="flex-1 flex flex-col items-center relative">
                  {!isLast && (
                    <div className={`absolute top-4 left-1/2 w-full h-0.5 transition-all duration-700 ${done && idx > i ? 'bg-[#8B7355]' : 'bg-[#C2A878]/20'}`} />
                  )}
                  <motion.div
                    key={`${order.id}-${order.status}-${i}`}
                    initial={{ scale: isActive ? 0.8 : 1 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                      isActive ? 'border-[#8B7355] bg-[#8B7355] text-white shadow-md shadow-[#8B7355]/30' :
                      done     ? 'border-[#8B7355] bg-[#F5F1EA] text-[#8B7355]' :
                                 'border-[#C2A878]/30 bg-white text-[#C2A878]'
                    }`}
                  >
                    <Icon size={14} />
                  </motion.div>
                  <p className={`text-[10px] font-semibold mt-2 text-center leading-tight px-1 ${done ? 'text-[#5C4B3C]' : 'text-[#C2A878]'}`}>
                    {step.label}
                  </p>
                  {isActive && (
                    <p className="text-[9px] text-[#8B7355] text-center mt-0.5 px-1 leading-tight">{step.desc}</p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Courier info when shipped */}
          {(order.status === 'shipped' || shipment) && (order.courier || order.tracking_number || order.estimated_delivery || shipment) && (
            <motion.div
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="mt-5 bg-[#F5F1EA] rounded-xl p-4"
            >
              <div className="flex flex-wrap gap-4">
                {(shipment?.courier || order.courier) && (
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-[#8B7355] font-semibold">Courier</p>
                    <p className="text-sm font-bold text-[#2C2C2C]">{shipment?.courier ?? order.courier}</p>
                  </div>
                )}
                {(shipment?.tracking_number || order.tracking_number) && (
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-[#8B7355] font-semibold">Tracking #</p>
                    <p className="text-sm font-bold text-[#2C2C2C] font-mono">{shipment?.tracking_number ?? order.tracking_number}</p>
                  </div>
                )}
                {shipment?.waybill_number && (
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-[#8B7355] font-semibold">Waybill #</p>
                    <p className="text-sm font-bold text-[#2C2C2C] font-mono">{shipment.waybill_number}</p>
                  </div>
                )}
                {shipment?.shipping_status && (
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-[#8B7355] font-semibold">Shipment Status</p>
                    <p className="text-sm font-bold capitalize text-[#2C2C2C]">{shipment.shipping_status.replace(/_/g, ' ')}</p>
                  </div>
                )}
                {(shipment?.estimated_delivery || order.estimated_delivery) && (
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-[#8B7355] font-semibold">Est. Delivery</p>
                    <p className="text-sm font-bold text-[#2C2C2C]">
                      {new Date(shipment?.estimated_delivery ?? order.estimated_delivery).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                )}
              </div>

              {(shipment?.tracking_number || order.tracking_number) && (
                <a
                  href="https://www.jtexpress.ph/"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex rounded-full bg-[#5C4B3C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2C2C2C]"
                >
                  Track Shipment
                </a>
              )}

              {shipment?.shipment_events?.length > 0 && (
                <div className="mt-4 border-t border-[#C2A878]/20 pt-3">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[#8B7355]">Shipping History</p>
                  <div className="space-y-2">
                    {shipment.shipment_events.map((event) => (
                      <div key={event.id} className="rounded-lg bg-white/70 p-3 text-xs text-[#5C4B3C]">
                        <p className="font-bold capitalize text-[#2C2C2C]">{event.status}</p>
                        {event.description && <p>{event.description}</p>}
                        {event.location && <p>Location: {event.location}</p>}
                        {event.happened_at && <p>{new Date(event.happened_at).toLocaleString()}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}

export default function AccountOrders() {
  const { user }              = useAuth();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [toast, setToast]     = useState(null);
  const [searchParams]        = useSearchParams();
  const successId             = searchParams.get('success');
  const channelRef            = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured || !user) { setLoading(false); return; }
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*, products(name, image)), shipments(*, shipment_events(*))')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setOrders(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!isSupabaseConfigured || !user) { setLoading(false); return; }

    load();

    // Unsubscribe any existing channel first
    channelRef.current?.unsubscribe();

    channelRef.current = supabase
      .channel(`account-orders-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          // NO filter here — row-level filters need extra Supabase config
          // We filter in the handler below instead
        },
        (payload) => {
          const updated = payload.new;
          // Only apply if this order belongs to the current user
          if (updated.user_id !== user.id) return;
          setOrders(prev =>
            prev.map(o => o.id === updated.id ? { ...o, ...updated } : o)
          );
          const labels = {
            processing: '📦 Your order is being processed!',
            shipped:    '🚚 Your order has been shipped!',
            delivered:  '✅ Your order has been delivered!',
            cancelled:  '❌ Your order was cancelled.',
            refunded:   '↩️ Your order has been refunded.',
          };
          if (labels[updated.status]) showToast(labels[updated.status]);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          if (payload.new.user_id === user.id) load();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shipments',
        },
        () => load()
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shipment_events',
        },
        () => load()
      )
      .subscribe((status) => {
        setConnected(status === 'SUBSCRIBED');
      });

    return () => {
      channelRef.current?.unsubscribe();
    };
  }, [user, load, showToast]);

  if (loading) return (
    <div className="py-20 text-center">
      <div className="w-6 h-6 border-2 border-[#8B7355] border-t-transparent rounded-full animate-spin mx-auto" />
    </div>
  );

  if (orders.length === 0) return (
    <div className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm py-20 text-center">
      <ShoppingBag size={40} className="text-[#C2A878] mx-auto mb-4" />
      <p className="font-display text-xl text-[#8B7355] mb-2">No orders yet</p>
      <p className="text-sm text-[#8B7355] mb-5">Your order history will appear here.</p>
      <Link to="/shop" className="inline-block px-6 py-2.5 bg-[#5C4B3C] text-white text-sm rounded-full hover:bg-[#2C2C2C] transition-colors">
        Browse Products
      </Link>
    </div>
  );

  return (
    <>
      {/* Real-time status toast */}
      <AnimatePresence>
        {toast && <StatusToast msg={toast} onDone={() => setToast(null)} />}
      </AnimatePresence>

      <div className="space-y-4">
        {/* Success banner after checkout */}
        {successId && (
          <div className="bg-green-50 border border-green-200 rounded-2xl px-6 py-4 flex items-center gap-3">
            <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-green-800 text-sm">Order placed successfully!</p>
              <p className="text-xs text-green-600">Order #{successId} — Cash on Delivery. We'll process it shortly.</p>
            </div>
          </div>
        )}

        {/* Header with live indicator */}
        <div className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm px-6 py-4 flex items-center justify-between">
          <h2 className="font-semibold text-[#2C2C2C]">
            Order History <span className="text-[#8B7355] font-normal text-sm">({orders.length} orders)</span>
          </h2>
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            {connected ? (
              <>
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-green-600">Live</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-gray-300" />
                <span className="text-gray-400">Connecting…</span>
              </>
            )}
          </div>
        </div>

        {orders.map(order => (
          <motion.div
            key={order.id}
            layout
            className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm overflow-hidden"
          >
            {/* Order header */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#C2A878]/10 bg-[#F5F1EA]/50">
              <div>
                <p className="text-xs text-[#8B7355] mb-0.5">Order ID</p>
                <p className="font-mono font-semibold text-sm text-[#2C2C2C]">#{order.id.slice(0,8).toUpperCase()}</p>
              </div>
              <div>
                <p className="text-xs text-[#8B7355] mb-0.5">Date</p>
                <p className="text-sm font-semibold text-[#2C2C2C]">
                  {new Date(order.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8B7355] mb-0.5">Total</p>
                <p className="text-sm font-bold text-[#5C4B3C]">{formatCurrency(order.total)}</p>
              </div>
              {order.payment_method && (
                <div>
                  <p className="text-xs text-[#8B7355] mb-0.5">Payment</p>
                  <p className="text-xs font-semibold text-[#5C4B3C] uppercase bg-[#C2A878]/20 px-2 py-1 rounded-full">
                    {order.payment_method === 'cod' ? 'Cash on Delivery' : order.payment_method}
                  </p>
                </div>
              )}
              <motion.span
                key={order.status}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold capitalize ${STATUS_COLOR[order.status] ?? STATUS_COLOR.pending}`}
              >
                {order.status}
              </motion.span>
            </div>

            {/* Items */}
            {order.order_items?.length > 0 && (
              <div className="px-6 py-4 flex flex-wrap gap-3 border-b border-[#C2A878]/10">
                {order.order_items.map(item => (
                  <div key={item.id} className="flex items-center gap-3 bg-[#F5F1EA] rounded-xl p-2">
                    {item.products?.image && (
                      <img src={item.products.image} alt={item.product_name} className="w-12 h-14 object-cover rounded-lg flex-shrink-0" />
                    )}
                    <div>
                      <p className="text-xs font-semibold text-[#2C2C2C] max-w-[120px] truncate">{item.product_name}</p>
                      <p className="text-[10px] text-[#8B7355]">Size: {item.size} · Qty: {item.quantity}</p>
                      <p className="text-xs font-bold text-[#5C4B3C]">{formatCurrency(item.unit_price)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Live tracker */}
            <OrderTracker order={order} />
          </motion.div>
        ))}
      </div>
    </>
  );
}
