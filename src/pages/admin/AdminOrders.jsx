import { useEffect, useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, X, Package, ChevronDown, Eye, Printer, RotateCcw, Truck, RefreshCw, Trash2, FileText, MapPin } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { formatCurrency } from '../../lib/currency';
import ShippingLabel from '../../components/ShippingLabel';
import { printLabels, downloadLabelsAsPDF } from '../../lib/shippingLabelExport';
import { cancelShipment, createShipment, getShipmentLabel, trackShipment } from '../../services/shipmentsService';

import {
  Toast, TableShell, THead, TBody, Th, Td,
  SkeletonRow, EmptyRow, StatusBadge, DrawerShell, Pagination,
  ExportButton, useToast, usePagination,
  ConfirmModal,
} from './AdminUtils';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
const PER_PAGE = 15;

function ShipModal({ order, onClose, onConfirm }) {
  const [form, setForm] = useState({
    tracking_number: order?.tracking_number ?? '',
    courier: order?.courier ?? '',
    estimated_delivery: order?.estimated_delivery ?? '',
  });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    const { data, error } = await supabase
      .from('orders')
      .update({
        status: 'shipped',
        tracking_number: form.tracking_number || null,
        courier: form.courier || null,
        estimated_delivery: form.estimated_delivery || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', order.id)
      .select()
      .single();

    if (error) {
      alert(`Failed to update: ${error.message}`);
      setSaving(false);
      return;
    }

    onConfirm({ ...order, ...data });
    setSaving(false);
    onClose();
  };

  const inp =
    'w-full bg-[#F5F2EC] border border-[#B89F7A]/30 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#6B5B4B] dark:bg-[#2a2720] dark:text-white';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white dark:bg-[#1e1c18] rounded-2xl p-6 w-full max-w-md shadow-2xl border border-[#B89F7A]/20"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Truck size={18} className="text-[#6B5B4B]" />
            <h2 className="font-bold text-[#2C2C2C] dark:text-white">Mark as Shipped</h2>
          </div>
          <button onClick={onClose} className="text-[#B89F7A] hover:text-[#6B5B4B]">
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-[#B89F7A] mb-4">
          Order{' '}
          <span className="font-mono font-bold">#{order.id.slice(0, 8).toUpperCase()}</span> —{' '}
          {order.full_name}
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-widest text-[#B89F7A] font-semibold block mb-1.5">
              Courier / Shipping Company
            </label>
            <input
              value={form.courier}
              onChange={(e) => setForm((f) => ({ ...f, courier: e.target.value }))}
              placeholder="e.g. J&T Express, LBC, 2GO"
              className={inp}
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-widest text-[#B89F7A] font-semibold block mb-1.5">
              Tracking Number
            </label>
            <input
              value={form.tracking_number}
              onChange={(e) => setForm((f) => ({ ...f, tracking_number: e.target.value }))}
              placeholder="e.g. JT0012345678"
              className={inp}
            />
          </div>

          <div>
            <label className="text-xs uppercase tracking-widest text-[#B89F7A] font-semibold block mb-1.5">
              Estimated Delivery Date
            </label>
            <input
              type="date"
              value={form.estimated_delivery}
              onChange={(e) => setForm((f) => ({ ...f, estimated_delivery: e.target.value }))}
              className={inp}
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-[#B89F7A]/30 text-sm text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-[#6B5B4B] text-white text-sm font-semibold hover:bg-[#2C2C2C] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <Truck size={14} />
            )}
            Confirm Shipment
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function BatchLabelsWrapper({ orders }) {
  if (!Array.isArray(orders) || orders.length === 0) return null;

  const pages = [];
  for (let i = 0; i < orders.length; i += 2) {
    pages.push(orders.slice(i, i + 2));
  }

  return (
    <div className="sl-batch-container">
      {pages.map((pair, pageIdx) => {
        const top = pair[0];
        const bottom = pair[1];
        return (
          <div key={pageIdx} className="sl-a4-page">
            <div className="sl-a4-label sl-a4-top">
              {top && <ShippingLabel order={top} />}
            </div>
            <div className="sl-a4-cut" aria-hidden />
            <div className="sl-a4-label sl-a4-bottom">
              {bottom && <ShippingLabel order={bottom} />}
            </div>
          </div>
        );
      })}
    </div>
  );
}



export default function AdminOrders() {
  const sortBatchOrders = useCallback((arr) => {
    return [...arr].sort((a, b) => {
      const ad = a?.created_at ?? a?.orderDate ?? 0;
      const bd = b?.created_at ?? b?.orderDate ?? 0;
      const da = new Date(ad).getTime();
      const db = new Date(bd).getTime();
      if (!Number.isNaN(da) && !Number.isNaN(db) && da !== db) return da - db;
      return String(a?.id ?? a?.orderId).localeCompare(String(b?.id ?? b?.orderId));
    });
  }, []);

  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('all');
  const [search, setSearch]       = useState('');
  const [selected, setSelected]   = useState(null);
  const [updating, setUpdating]   = useState(null);
const [batchSelectedIds, setBatchSelectedIds] = useState([]);



  const [shipOrder, setShipOrder] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { toast, show }           = useToast();
  const channelRef                = useRef(null);
  // Keep a ref of orders so real-time handler always sees latest state
  const ordersRef                 = useRef([]);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(id, product_name, size, quantity, unit_price), shipments(*, shipment_events(*))')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data);
      ordersRef.current = data;
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();

    channelRef.current?.unsubscribe();

    channelRef.current = supabase
      ?.channel('admin-orders-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' },
        async () => {
          // New order: re-fetch to get order_items too
          await load();
          show('🛍 New order received!');
        }
      )
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' },
        (payload) => {
          // Merge updated fields into existing order (preserves order_items)
          const updated = payload.new;
          setOrders(prev => {
            const next = prev.map(o =>
              o.id === updated.id ? { ...o, ...updated } : o
            );
            ordersRef.current = next;
            return next;
          });
          setSelected(prev =>
            prev?.id === updated.id ? { ...prev, ...updated } : prev
          );
        }
      )
      .subscribe();

    return () => { channelRef.current?.unsubscribe(); };
  }, [load]);

  // ── Update status ─────────────────────────────────────────────────────────
  const updateStatus = async (id, status) => {
    if (status === 'shipped') {
      setShipOrder(orders.find(o => o.id === id));
      return;
    }

    setUpdating(id);


    const { data, error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      // Show the REAL error so we can debug
      show(`Error: ${error.message}`, 'error');
      setUpdating(null);
      return;
    }

    // Update local state with the actual returned row from DB
    setOrders(prev => {
      const next = prev.map(o => o.id === id ? { ...o, ...data } : o);
      ordersRef.current = next;
      return next;
    });
    setSelected(prev => prev?.id === id ? { ...prev, ...data } : prev);
    show(`✅ Status updated to "${status}"`);
    setUpdating(null);
  };

  const onShipConfirmed = (updated) => {
    setOrders(prev => {
      const next = prev.map(o => o.id === updated.id ? { ...o, ...updated } : o);
      ordersRef.current = next;
      return next;
    });
    setSelected(prev => prev?.id === updated.id ? { ...prev, ...updated } : prev);
    show('🚚 Order marked as shipped');
  };

  // ── Filtering ─────────────────────────────────────────────────────────────
  const filtered = orders.filter(o => {
    const matchFilter = filter === 'all' || o.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q
      || o.email?.toLowerCase().includes(q)
      || o.full_name?.toLowerCase().includes(q)
      || o.id.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const { page, setPage, slice: pageItems, total, reset } = usePagination(filtered, PER_PAGE);
  const handleSearch = (v) => { setSearch(v); reset(); };
  const handleFilter = (v) => { setFilter(v); reset(); };

  const orderRevenue = (status) =>
    orders.filter(o => o.status === status).reduce((s, o) => s + Number(o.total || 0), 0);

  const exportData = orders.map(o => ({
    id:           o.id.slice(0, 8).toUpperCase(),
    customer:     o.full_name,
    email:        o.email,
    total:        o.total,
    status:       o.status,
    payment:      o.payment_method ?? 'cod',
    courier:      o.courier ?? '',
    tracking:     o.tracking_number ?? '',
    est_delivery: o.estimated_delivery ?? '',
    date:         new Date(o.created_at).toLocaleDateString(),
  }));

  const canGenerateLabel = (o) => ['processing', 'confirmed', 'shipped'].includes(o?.status);
  const getPrimaryShipment = (o) => Array.isArray(o?.shipments) ? o.shipments[0] : null;

  const refreshOrderInState = (orderId, patch = {}) => {
    setOrders(prev => {
      const next = prev.map(o => o.id === orderId ? { ...o, ...patch } : o);
      ordersRef.current = next;
      return next;
    });
    setSelected(prev => prev?.id === orderId ? { ...prev, ...patch } : prev);
  };

  const handleShipmentAction = async (action, order) => {
    const shipment = getPrimaryShipment(order);
    setUpdating(order.id);

    const actionMap = {
      create: () => createShipment(order.id),
      track: () => trackShipment({ orderId: order.id, shipmentId: shipment?.id }),
      label: () => getShipmentLabel({ orderId: order.id, shipmentId: shipment?.id }),
      cancel: () => cancelShipment({ orderId: order.id, shipmentId: shipment?.id }),
    };

    const { data, error } = await actionMap[action]();
    setUpdating(null);

    if (error) {
      show(`Shipment error: ${error.message}`, 'error');
      return;
    }

    if (action === 'label') {
      if (data?.label_url) {
        window.open(data.label_url, '_blank', 'noopener,noreferrer');
      } else {
        setBatchSelectedIds([String(order.id)]);
        setTimeout(() => {
          const el = document.getElementById('shipping-label-batch-print');
          if (el) printLabels(el);
        }, 50);
      }
      return;
    }

    const nextShipment = data?.shipment;
    if (nextShipment) {
      refreshOrderInState(order.id, {
        shipments: [nextShipment],
        status: nextShipment.shipping_status === 'delivered' ? 'delivered' : action === 'cancel' ? order.status : 'shipped',
        courier: nextShipment.courier,
        tracking_number: nextShipment.tracking_number,
        estimated_delivery: nextShipment.estimated_delivery,
      });
    }

    const labels = {
      create: 'Waybill generated',
      track: 'Shipment status refreshed',
      cancel: 'Shipment cancelled',
    };
    show(labels[action] ?? 'Shipment updated');
  };

  return (
    <div className="space-y-6">
      <Toast toast={toast} />

      {shipOrder && (
        <ShipModal
          order={shipOrder}
          onClose={() => setShipOrder(null)}
          onConfirm={onShipConfirmed}
        />
      )}

      {confirmDelete && (
        <ConfirmModal
          open={!!confirmDelete}
          title="Delete order?"
          message="This cannot be undone."
          danger
          confirmLabel={deleting ? 'Deleting…' : 'Delete'}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={async () => {
            setDeleting(true);
            const id = confirmDelete.id;

            // Optimistically remove from UI to avoid realtime/cache race conditions.
            setOrders(prev => {
              const next = prev.filter(o => o.id !== id);
              ordersRef.current = next;
              return next;
            });
            setSelected(prev => (prev?.id === id ? null : prev));
            setBatchSelectedIds(prev => prev.filter(oid => oid !== String(id)));

            const { error } = await supabase
              .from('orders')
              .delete()
              .eq('id', id);

            if (error) {
              // Rollback UI by refetching (safer than trying to reconstruct the deleted row here).
              show(`Error: ${error.message}`, 'error');
            setDeleting(false);
              // Rollback UI
              await load();
              return;
            }

            setConfirmDelete(null);
            setDeleting(false);
            setBatchSelectedIds([]);
            setSelected(null);

            // Final source of truth.
            await load();
            show('🗑 Order deleted');
          
          }}
        />
      )}



      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Management</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Orders</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors disabled:opacity-50">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <ExportButton data={exportData} filename="orders" />
        </div>
      </div>

      {/* Status filter cards */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {['all', ...STATUSES].map(s => {
          const count = s === 'all' ? orders.length : orders.filter(o => o.status === s).length;
          const rev   = s !== 'all' ? orderRevenue(s) : null;
          return (
            <button key={s} onClick={() => handleFilter(s)}
              className={`rounded-xl border p-3 text-center transition-colors ${
                filter === s
                  ? 'bg-[#6B5B4B] text-white border-[#6B5B4B]'
                  : 'bg-white dark:bg-[#1e1c18] border-[#B89F7A]/20 hover:border-[#6B5B4B]'
              }`}>
              <p className={`text-xl font-bold ${filter === s ? 'text-white' : 'text-[#2C2C2C] dark:text-white'}`}>{count}</p>
              <p className={`text-[10px] uppercase font-semibold tracking-wider mt-0.5 capitalize ${filter === s ? 'text-white/80' : 'text-[#B89F7A]'}`}>{s}</p>
              {rev !== null && (
                <p className={`text-[10px] font-semibold mt-0.5 ${filter === s ? 'text-white/70' : 'text-[#4D7C5A]'}`}>
                  {formatCurrency(rev, { minimumFractionDigits: 0 })}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
        <input value={search} onChange={e => handleSearch(e.target.value)}
          placeholder="Search by customer, email, order ID…"
          className="w-full rounded-xl border border-[#B89F7A]/30 bg-white dark:bg-[#1e1c18] dark:text-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#6B5B4B]" />
        {search && (
          <button onClick={() => handleSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B89F7A]">
            <X size={13} />
          </button>
        )}
      </div>

      {/* Batch controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Batch</span>
          <p className="text-sm text-[#6B5B4B]">Select processing, confirmed, or shipped orders to print labels.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (batchSelectedIds.length === 0) return;
              // One native print job that uses the hidden print-only wrapper.
              setTimeout(() => {
                const el = document.getElementById('shipping-label-batch-print');
                if (el) printLabels(el);
              }, 50);
            }}
            className="rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors disabled:opacity-50"
            disabled={batchSelectedIds.length === 0}
          >
            <Printer size={14} /> Print Selected Labels ({batchSelectedIds.length})
          </button>

          <button
            onClick={async () => {
              if (batchSelectedIds.length === 0) return;
              setTimeout(async () => {
                const el = document.getElementById('shipping-label-batch-export');
                if (!el) return;
                downloadLabelsAsPDF(el, { filename: `aboveapprl-labels-${Date.now()}.pdf` });
              }, 50);
            }}
            className="rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors disabled:opacity-50"
            disabled={batchSelectedIds.length === 0}
          >
            Download PDF ({batchSelectedIds.length})
          </button>

          {batchSelectedIds.length > 0 && (
            <button
              onClick={() => setBatchSelectedIds([])}
              className="rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Batch print-only wrapper (A4, 2 labels per page: top/bottom) */}
      <div className="sl-label-buffer" aria-hidden="true">
        <div id="shipping-label-batch-print" className="sl-batch-print sl-print-target">
          <BatchLabelsWrapper orders={sortBatchOrders(
            orders.filter(o => batchSelectedIds.includes(String(o.id)) && canGenerateLabel(o))
          )} />
        </div>
      </div>

      {/* Batch print wrapper for PDF export */}
      <div className="sl-label-buffer" aria-hidden="true">
        <div id="shipping-label-batch-export" className="sl-batch-print">
          <BatchLabelsWrapper orders={sortBatchOrders(
            orders.filter(o => batchSelectedIds.includes(String(o.id)) && canGenerateLabel(o))
          )} />
        </div>
      </div>

      {/* Table */}
      <TableShell minWidth="820px">
        <THead>
          <Th>Order ID</Th><Th>Customer</Th><Th>Items</Th><Th>Amount</Th>
          <Th>Payment</Th><Th>Status</Th><Th>Date</Th><Th right>Actions</Th>
        </THead>
        <TBody>

          {loading

            ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} cols={8} />)
            : filtered.length === 0
            ? <EmptyRow cols={8} icon={Package} message="No orders found." />
            : pageItems.map(o => (
              <motion.tr key={o.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="hover:bg-[#F5F2EC]/40 dark:hover:bg-white/5 transition-colors">
                <Td>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={batchSelectedIds.includes(String(o.id))}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? Array.from(new Set([...batchSelectedIds, String(o.id)]))
                          : batchSelectedIds.filter(id => id !== String(o.id));
                        setBatchSelectedIds(next);
                      }}
                      disabled={!canGenerateLabel(o)}
                      className="accent-[#6B5B4B]"
                    />
                    <span className="font-mono text-xs text-[#6B5B4B]">#{o.id.slice(0,8).toUpperCase()}</span>
                  </label>
                </Td>

                <Td>
                  <p className="font-semibold text-[#2C2C2C] dark:text-white text-sm">{o.full_name || '—'}</p>
                  <p className="text-xs text-[#B89F7A]">{o.email}</p>
                </Td>
                <Td><span className="text-[#6B5B4B]">{o.order_items?.length ?? 0} item(s)</span></Td>
                <Td><span className="font-bold text-[#2C2C2C] dark:text-white">{formatCurrency(o.total)}</span></Td>
                <Td>
                  <span className="text-[10px] uppercase font-semibold bg-[#B89F7A]/10 text-[#6B5B4B] px-2 py-1 rounded-full">
                    {o.payment_method === 'cod' ? 'COD' : (o.payment_method ?? 'COD')}
                  </span>
                </Td>
                <Td>
                  <motion.div key={o.status} initial={{ scale: 0.85 }} animate={{ scale: 1 }}>
                    <StatusBadge status={o.status} />
                  </motion.div>
                </Td>
                <Td><span className="text-xs text-[#B89F7A]">{new Date(o.created_at).toLocaleDateString()}</span></Td>
                <Td className="text-right">
                  <div className="flex justify-end gap-1.5">
                    <button onClick={() => setSelected(o)}
                      className="h-8 w-8 grid place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors">
                      <Eye size={13} />
                    </button>

                    <button onClick={() => setConfirmDelete(o)}
                      className="h-8 w-8 grid place-items-center rounded-xl border border-red-200/60 text-[#C45A5A] hover:border-red-300 transition-colors disabled:opacity-50"
                      disabled={o.status === 'refunded'}
                      title={o.status === 'refunded' ? 'Refunded orders cannot be deleted' : 'Delete order'}>
                      <Trash2 size={13} />
                    </button>

                    <div className="relative group">

                      <button disabled={updating === o.id}
                        className="h-8 rounded-xl border border-[#B89F7A]/30 px-2.5 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] flex items-center gap-1 transition-colors disabled:opacity-50">
                        {updating === o.id
                          ? <span className="w-3 h-3 border-2 border-[#6B5B4B]/40 border-t-[#6B5B4B] rounded-full animate-spin" />
                          : <><span>Status</span><ChevronDown size={11} /></>
                        }
                      </button>
                      <div className="absolute right-0 top-full z-20 mt-1 hidden min-w-[140px] rounded-xl border border-[#B89F7A]/20 bg-white dark:bg-[#1e1c18] shadow-xl group-hover:block">
                        {STATUSES.map(s => (
                          <button key={s} onClick={() => updateStatus(o.id, s)}
                            className={`flex items-center gap-2 w-full px-4 py-2.5 text-left text-xs capitalize hover:bg-[#F5F2EC] dark:hover:bg-white/10 first:rounded-t-xl last:rounded-b-xl transition-colors ${
                              o.status === s ? 'bg-[#F5F2EC] dark:bg-white/10 font-bold text-[#6B5B4B]' : 'text-[#6B5B4B]'
                            }`}>
                            {o.status === s && <span className="w-1.5 h-1.5 rounded-full bg-[#6B5B4B] shrink-0" />}
                            {s === 'shipped' ? '🚚 ' : ''}{s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </Td>
              </motion.tr>
            ))
          }
        </TBody>
      </TableShell>

      <Pagination page={page} total={total} perPage={PER_PAGE} onChange={setPage} />

      {/* Order Detail Drawer */}
      <DrawerShell
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`#${selected?.id?.slice(0,8).toUpperCase()}`}
        subtitle="Order Details"
      >
        {selected && (
          <div className="space-y-5">
            {/* Quick status buttons */}
            <div>
              <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-semibold mb-2">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map(s => (
                  <button key={s} onClick={() => updateStatus(selected.id, s)}
                    disabled={updating === selected.id}
                    className={`rounded-xl border px-3 py-2 text-[10px] font-semibold capitalize transition-colors disabled:opacity-50 ${
                      selected.status === s
                        ? 'bg-[#6B5B4B] text-white border-[#6B5B4B]'
                        : 'border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]'
                    }`}>
                    {s === 'shipped' ? '🚚 ' : ''}{s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#B89F7A]/20 p-4 text-center">
                <p className="text-lg font-bold text-[#2C2C2C] dark:text-white">{formatCurrency(selected.total)}</p>
                <p className="text-xs text-[#B89F7A] mt-0.5">Total</p>
              </div>
              <div className="rounded-xl border border-[#B89F7A]/20 p-4 text-center">
                <p className="text-lg font-bold text-[#2C2C2C] dark:text-white">{selected.order_items?.length ?? 0}</p>
                <p className="text-xs text-[#B89F7A] mt-0.5">Items</p>
              </div>
            </div>

            {/* Customer info */}
            <div className="rounded-xl border border-[#B89F7A]/20 p-4 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B89F7A] mb-2">Customer</p>
              <p className="font-semibold text-[#2C2C2C] dark:text-white">{selected.full_name}</p>
              <p className="text-sm text-[#B89F7A]">{selected.email}</p>
              {selected.phone && <p className="text-sm text-[#B89F7A]">{selected.phone}</p>}
              <span className="text-xs uppercase font-semibold bg-[#B89F7A]/10 text-[#6B5B4B] inline-block px-2 py-0.5 rounded-full mt-1">
                {selected.payment_method === 'cod' ? 'Cash on Delivery' : (selected.payment_method ?? 'COD')}
              </span>
            </div>

            {/* Shipping address */}
            {selected.shipping_address && Object.keys(selected.shipping_address).length > 0 && (
              <div className="rounded-xl border border-[#B89F7A]/20 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B89F7A] mb-2">Shipping Address</p>
                {Object.entries(selected.shipping_address).map(([k, v]) => (
                  <p key={k} className="text-sm text-[#6B5B4B] capitalize">{k.replace(/_/g, ' ')}: {v}</p>
                ))}
              </div>
            )}

            {/* Notes */}
            {selected.notes && (
              <div className="rounded-xl border border-[#B89F7A]/20 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B89F7A] mb-1">Customer Notes</p>
                <p className="text-sm text-[#6B5B4B]">{selected.notes}</p>
              </div>
            )}

            {/* J&T shipment controls */}
            <div className="rounded-xl border border-[#B89F7A]/20 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">J&T Shipment</p>
                  <p className="text-xs text-[#6B5B4B]">Generate, track, print, or cancel this waybill.</p>
                </div>
                {getPrimaryShipment(selected) && (
                  <StatusBadge status={getPrimaryShipment(selected).shipping_status} />
                )}
              </div>

              {getPrimaryShipment(selected) ? (
                <div className="mb-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  <p className="text-[#6B5B4B]">Courier: <strong>{getPrimaryShipment(selected).courier}</strong></p>
                  <p className="text-[#6B5B4B]">Tracking: <strong className="font-mono">{getPrimaryShipment(selected).tracking_number ?? 'Pending'}</strong></p>
                  <p className="text-[#6B5B4B]">Waybill: <strong className="font-mono">{getPrimaryShipment(selected).waybill_number ?? 'Pending'}</strong></p>
                  {getPrimaryShipment(selected).estimated_delivery && (
                    <p className="text-[#6B5B4B]">
                      ETA: <strong>{new Date(getPrimaryShipment(selected).estimated_delivery).toLocaleDateString()}</strong>
                    </p>
                  )}
                </div>
              ) : (
                <p className="mb-4 rounded-xl bg-[#F5F2EC] px-3 py-2 text-sm text-[#6B5B4B]">
                  No J&T waybill has been generated for this order yet.
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleShipmentAction('create', selected)}
                  disabled={updating === selected.id || !!getPrimaryShipment(selected)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2C2C2C] disabled:opacity-50"
                >
                  <Truck size={13} /> Generate Waybill
                </button>
                <button
                  onClick={() => handleShipmentAction('track', selected)}
                  disabled={updating === selected.id || !getPrimaryShipment(selected)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] transition-colors hover:border-[#6B5B4B] disabled:opacity-50"
                >
                  <MapPin size={13} /> Track
                </button>
                <button
                  onClick={() => handleShipmentAction('label', selected)}
                  disabled={updating === selected.id || !getPrimaryShipment(selected)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] transition-colors hover:border-[#6B5B4B] disabled:opacity-50"
                >
                  <FileText size={13} /> Print Label
                </button>
                <button
                  onClick={() => handleShipmentAction('cancel', selected)}
                  disabled={updating === selected.id || !getPrimaryShipment(selected) || getPrimaryShipment(selected).shipping_status === 'cancelled'}
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-[#C45A5A] transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  <X size={13} /> Cancel Shipment
                </button>
              </div>

              {getPrimaryShipment(selected)?.shipment_events?.length > 0 && (
                <div className="mt-4 border-t border-[#B89F7A]/10 pt-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">Shipping History</p>
                  <div className="space-y-2">
                    {getPrimaryShipment(selected).shipment_events.map((event) => (
                      <div key={event.id} className="rounded-xl bg-[#F5F2EC] p-3 text-xs text-[#6B5B4B]">
                        <p className="font-bold capitalize text-[#2C2C2C]">{event.status}</p>
                        {event.description && <p>{event.description}</p>}
                        {event.location && <p>Location: {event.location}</p>}
                        {event.happened_at && <p>{new Date(event.happened_at).toLocaleString()}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Shipment info */}
            {selected.status === 'shipped' && (selected.courier || selected.tracking_number || selected.estimated_delivery) && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 dark:bg-indigo-900/20 p-4 space-y-1">
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 mb-2 flex items-center gap-1.5">
                  <Truck size={12} /> Shipment Info
                </p>
                {selected.courier          && <p className="text-sm text-indigo-700">Courier: <strong>{selected.courier}</strong></p>}
                {selected.tracking_number  && <p className="text-sm text-indigo-700 font-mono">Tracking: <strong>{selected.tracking_number}</strong></p>}
                {selected.estimated_delivery && (
                  <p className="text-sm text-indigo-700">
                    Est. Delivery: <strong>
                      {new Date(selected.estimated_delivery).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </strong>
                  </p>
                )}
              </div>
            )}

            {/* Order items */}
            {selected.order_items?.length > 0 && (
              <div className="rounded-xl border border-[#B89F7A]/20 p-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B89F7A] mb-3">Items</p>
                <div className="space-y-2">
                  {selected.order_items.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-[#2C2C2C] dark:text-white">{item.product_name} × {item.quantity} ({item.size})</span>
                      <span className="font-semibold text-[#6B5B4B]">{formatCurrency(item.unit_price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 border-t border-[#B89F7A]/20 pt-3 flex justify-between font-bold text-[#2C2C2C] dark:text-white">
                  <span>Total</span><span>{formatCurrency(selected.total)}</span>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (!canGenerateLabel(selected)) return;
                  setBatchSelectedIds([String(selected.id)]);
                  setTimeout(() => {
                    const el = document.getElementById('shipping-label-batch-print');
                    if (el) printLabels(el);
                  }, 50);
                }}
                disabled={!canGenerateLabel(selected)}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-[#B89F7A]/30 py-2.5 text-sm font-semibold text-[#6B5B4B] hover:border-[#6B5B4B]">

                <Printer size={14} /> Print Waybill
              </button>
              {selected.status !== 'refunded' && (
                <button onClick={() => updateStatus(selected.id, 'refunded')}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm font-semibold text-[#C45A5A] hover:bg-red-50">
                  <RotateCcw size={14} /> Refund
                </button>
              )}
            </div>
          </div>
        )}
      </DrawerShell>
    </div>
  );
}
