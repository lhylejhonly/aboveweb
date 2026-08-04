import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, X, Users, ShoppingCart, PhilippinePeso, TrendingUp, Ban, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { formatCurrency } from '../../lib/currency';
import {
  Toast, ConfirmModal, TableShell, THead, TBody, Th, Td,
  SkeletonRow, EmptyRow, StatusBadge, DrawerShell, Pagination,
  ExportButton, useToast, usePagination, StatCard,
} from './AdminUtils';

const PER_PAGE = 20;

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selected, setSelected]   = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { toast, show }           = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: c }, { data: o }] = await Promise.all([
      supabase?.from('profiles').select('*').order('created_at', { ascending: false }) ?? { data: [] },
      supabase?.from('orders').select('id,user_id,total,status,created_at') ?? { data: [] },
    ]);
    setCustomers(c ?? []);
    setOrders(o ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const customerOrders = uid => orders.filter(o => o.user_id === uid);
  const totalSpent     = uid => customerOrders(uid).reduce((s, o) => s + Number(o.total || 0), 0);
  const avgOrder       = uid => { const co = customerOrders(uid); return co.length ? totalSpent(uid) / co.length : 0; };

  const filtered = customers.filter(c => {
    const q = search.toLowerCase();
    const matchQ = !q || (c.full_name ?? '').toLowerCase().includes(q) || (c.phone ?? '').includes(q) || c.id.toLowerCase().includes(q);
    const matchRole = roleFilter === 'all' || c.role === roleFilter;
    return matchQ && matchRole;
  });

  const { page, setPage, slice: pageItems, total, reset } = usePagination(filtered, PER_PAGE);

  const updateRole = async (id, role) => {
    await supabase?.from('profiles').update({ role }).eq('id', id);
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, role } : c));
    if (selected?.customer?.id === id) setSelected(p => ({ ...p, customer: { ...p.customer, role } }));
    show(`Role updated to ${role}`);
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    await supabase?.from('profiles').delete().eq('id', confirmDelete.id);
    setCustomers(prev => prev.filter(c => c.id !== confirmDelete.id));
    setConfirmDelete(null);
    show('Customer removed');
  };

  const exportData = customers.map(c => ({
    name: c.full_name || '', phone: c.phone || '', role: c.role,
    orders: customerOrders(c.id).length, spent: totalSpent(c.id).toFixed(2),
    joined: new Date(c.created_at).toLocaleDateString(),
  }));

  const totalRevenue = orders.reduce((s, o) => s + Number(o.total || 0), 0);
  const topCustomer  = customers.sort((a, b) => totalSpent(b.id) - totalSpent(a.id))[0];

  return (
    <div className="space-y-6">
      <Toast toast={toast} />
      <ConfirmModal open={!!confirmDelete} title="Remove Customer?" danger
        message={`This will remove ${confirmDelete?.full_name || 'this customer'}'s profile. Orders will be retained.`}
        onConfirm={handleDelete} onCancel={() => setConfirmDelete(null)} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Management</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Customers</h1>
        </div>
        <ExportButton data={exportData} filename="customers" />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard icon={Users} label="Total Customers" value={customers.length} color="bg-[#6B5B4B]" />
        <StatCard icon={ShoppingCart} label="Total Orders" value={orders.length} color="bg-[#2C2C2C]" />
        <StatCard icon={PhilippinePeso} label="Total Revenue" value={formatCurrency(totalRevenue)} color="bg-[#4D7C5A]" />
        <StatCard icon={TrendingUp} label="Top Customer" value={topCustomer?.full_name?.split(' ')[0] ?? '—'} color="bg-[#B89F7A]" />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
          <input value={search} onChange={e => { setSearch(e.target.value); reset(); }} placeholder="Search customers…"
            className="w-full rounded-xl border border-[#B89F7A]/30 bg-white dark:bg-[#1e1c18] dark:text-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#6B5B4B]" />
          {search && <button onClick={() => { setSearch(''); reset(); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B89F7A]"><X size={13} /></button>}
        </div>
        <div className="flex gap-2">
          {['all','customer','admin'].map(r => (
            <button key={r} onClick={() => { setRoleFilter(r); reset(); }}
              className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition-colors ${roleFilter === r ? 'bg-[#6B5B4B] text-white' : 'bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/30 text-[#6B5B4B]'}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <TableShell minWidth="680px">
        <THead>
          <Th>Customer</Th><Th>Role</Th><Th>Orders</Th><Th>Total Spent</Th>
          <Th>Avg Order</Th><Th>Joined</Th><Th right>Actions</Th>
        </THead>
        <TBody>
          {loading ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} cols={7} />) :
           filtered.length === 0 ? <EmptyRow cols={7} icon={Users} message="No customers found." /> :
           pageItems.map(c => (
            <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="hover:bg-[#F5F2EC]/40 dark:hover:bg-white/5 transition-colors">
              <Td>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-[#6B5B4B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {(c.full_name ?? 'U')[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-[#2C2C2C] dark:text-white text-sm">{c.full_name || 'Unnamed'}</p>
                    <p className="text-xs text-[#B89F7A]">{c.phone || '—'}</p>
                  </div>
                </div>
              </Td>
              <Td><StatusBadge status={c.role} /></Td>
              <Td><span className="font-semibold text-[#2C2C2C] dark:text-white">{customerOrders(c.id).length}</span></Td>
              <Td><span className="font-bold text-[#4D7C5A]">{formatCurrency(totalSpent(c.id))}</span></Td>
              <Td><span className="text-[#6B5B4B]">{formatCurrency(avgOrder(c.id))}</span></Td>
              <Td><span className="text-xs text-[#B89F7A]">{new Date(c.created_at).toLocaleDateString()}</span></Td>
              <Td className="text-right">
                <div className="flex justify-end gap-1.5">
                  <button onClick={() => setSelected({ customer: c, orders: customerOrders(c.id) })}
                    className="rounded-xl border border-[#B89F7A]/30 px-3 py-1.5 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors">
                    View
                  </button>
                  <button onClick={() => updateRole(c.id, c.role === 'admin' ? 'customer' : 'admin')}
                    className="h-8 w-8 grid place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors">
                    <Ban size={13} />
                  </button>
                  <button onClick={() => setConfirmDelete(c)}
                    className="h-8 w-8 grid place-items-center rounded-xl border border-red-200 text-[#C45A5A] hover:bg-red-50 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </Td>
            </motion.tr>
          ))}
        </TBody>
      </TableShell>

      <Pagination page={page} total={total} perPage={PER_PAGE} onChange={setPage} />

      <DrawerShell open={!!selected} onClose={() => setSelected(null)} title={selected?.customer?.full_name || 'Customer'} subtitle="Customer Profile">
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-[#6B5B4B] text-white text-xl font-bold flex items-center justify-center shrink-0">
                {(selected.customer.full_name ?? 'U')[0].toUpperCase()}
              </div>
              <div>
                <p className="text-lg font-bold text-[#2C2C2C] dark:text-white">{selected.customer.full_name || 'Unnamed'}</p>
                <p className="text-sm text-[#B89F7A]">{selected.customer.phone || 'No phone'}</p>
                <StatusBadge status={selected.customer.role} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Orders', value: selected.orders.length },
                { label: 'Total Spent', value: formatCurrency(totalSpent(selected.customer.id)) },
                { label: 'Avg Order', value: formatCurrency(avgOrder(selected.customer.id)) },
              ].map(s => (
                <div key={s.label} className="rounded-xl border border-[#B89F7A]/20 p-3 text-center">
                  <p className="font-bold text-[#2C2C2C] dark:text-white">{s.value}</p>
                  <p className="text-[10px] uppercase tracking-widest text-[#B89F7A] mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B89F7A] mb-3">Role Management</p>
              <div className="flex gap-2">
                {['customer','admin'].map(r => (
                  <button key={r} onClick={() => updateRole(selected.customer.id, r)}
                    className={`flex-1 rounded-xl py-2 text-sm font-semibold capitalize transition-colors ${selected.customer.role === r ? 'bg-[#6B5B4B] text-white' : 'border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]'}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {selected.orders.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B89F7A] mb-3">Order History</p>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selected.orders.map(o => (
                    <div key={o.id} className="flex justify-between items-center rounded-xl border border-[#B89F7A]/20 px-4 py-2.5">
                      <span className="font-mono text-xs text-[#6B5B4B]">#{o.id.slice(0,8).toUpperCase()}</span>
                      <StatusBadge status={o.status} />
                      <span className="font-bold text-[#2C2C2C] dark:text-white text-sm">{formatCurrency(o.total)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </DrawerShell>
    </div>
  );
}
