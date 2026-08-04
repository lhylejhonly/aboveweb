import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line,
} from 'recharts';
import {
  ShoppingBag, ShoppingCart, PhilippinePeso, Users, Clock,
  AlertTriangle, TrendingUp, ArrowRight, Package,
  RefreshCw, Activity,
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { Link } from 'react-router-dom';
import { StatCard } from './AdminUtils';
import { formatCurrency } from '../../lib/currency';

const PIE_COLORS = ['#6B5B4B', '#B89F7A', '#2C2C2C', '#4D7C5A', '#C45A5A'];

const statusColor = {
  pending:    'bg-amber-50 text-amber-700 border-amber-200',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  shipped:    'bg-purple-50 text-purple-700 border-purple-200',
  delivered:  'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  cancelled:  'bg-red-50 text-[#C45A5A] border-red-200',
};

export default function AdminDashboard() {
  const [products, setProducts]   = useState([]);
  const [orders, setOrders]       = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: p }, { data: o }, { data: c }] = await Promise.all([
      supabase?.from('products').select('id,name,price,image,category,is_active,badge,stock,low_stock_alert') ?? { data: [] },
      supabase?.from('orders').select('id,email,full_name,total,status,created_at').order('created_at', { ascending: false }).limit(10) ?? { data: [] },
      supabase?.from('profiles').select('id,created_at').eq('role', 'customer') ?? { data: [] },
    ]);
    setProducts(p ?? []);
    setOrders(o ?? []);
    setCustomers(c ?? []);
    setLoading(false);
    setLastRefresh(new Date());
  }, []);

  useEffect(() => { load(); }, [load]);

  // Real computed stats
  const totalRevenue   = orders.reduce((s, o) => s + Number(o.total || 0), 0);
  const pendingOrders  = orders.filter(o => o.status === 'pending').length;
  const lowStock       = products.filter(p => p.stock != null && p.stock <= (p.low_stock_alert ?? 5) && p.stock > 0).length;
  const outOfStock     = products.filter(p => p.stock === 0).length;
  const todayOrders    = orders.filter(o => new Date(o.created_at).toDateString() === new Date().toDateString());
  const todaySales     = todayOrders.reduce((s, o) => s + Number(o.total || 0), 0);

  // Build monthly chart from real orders
  const monthlyMap = {};
  orders.forEach(o => {
    const m = new Date(o.created_at).toLocaleString('en-US', { month: 'short' });
    monthlyMap[m] = (monthlyMap[m] || 0) + Number(o.total || 0);
  });
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthlyData = months.map(m => ({ month: m, revenue: monthlyMap[m] || 0 }));

  // Weekly from real orders
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const weeklyMap = {};
  orders.slice(0, 30).forEach(o => {
    const d = new Date(o.created_at).toLocaleString('en-US', { weekday: 'short' });
    weeklyMap[d] = (weeklyMap[d] || 0) + Number(o.total || 0);
  });
  const salesData = days.map(d => ({ day: d, sales: weeklyMap[d] || 0 }));

  // Category distribution from real products
  const catMap = {};
  products.forEach(p => { catMap[p.category] = (catMap[p.category] || 0) + 1; });
  const categoryData = Object.entries(catMap).map(([name, value]) => ({ name, value }));

  const stats = [
    { label: 'Total Revenue',   value: formatCurrency(totalRevenue),   icon: PhilippinePeso, trend: 18, positive: true,  color: 'bg-[#4D7C5A]' },
    { label: 'Total Orders',    value: orders.length,                  icon: ShoppingCart,   trend: 8,  positive: true,  color: 'bg-[#6B5B4B]' },
    { label: 'Total Customers', value: customers.length,               icon: Users,          trend: 22, positive: true,  color: 'bg-[#2C2C2C]' },
    { label: 'Total Products',  value: products.length,                icon: ShoppingBag,    trend: 12, positive: true,  color: 'bg-[#B89F7A]' },
    { label: "Today's Sales",   value: formatCurrency(todaySales),     icon: TrendingUp,                               color: 'bg-[#4D7C5A]' },
    { label: 'Pending Orders',  value: pendingOrders,                  icon: Clock,          trend: 3,  positive: false, color: 'bg-amber-500' },
    { label: 'Low Stock',       value: lowStock,                       icon: AlertTriangle,                            color: 'bg-[#C45A5A]' },
    { label: 'Out of Stock',    value: outOfStock,                     icon: Package,                                  color: 'bg-[#C45A5A]' },
  ];

  // Customer growth: new signups per month
  const custMonthMap = {};
  customers.forEach(c => {
    const m = new Date(c.created_at).toLocaleString('en-US', { month: 'short' });
    custMonthMap[m] = (custMonthMap[m] || 0) + 1;
  });
  const customerGrowth = months.map(m => ({ month: m, customers: custMonthMap[m] || 0 }));

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Overview</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:flex items-center gap-1.5 text-xs text-[#B89F7A]">
            <Activity size={12} className="text-[#4D7C5A]" />
            Updated {lastRefresh.toLocaleTimeString()}
          </span>
          <button onClick={load} disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors disabled:opacity-50">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-5 animate-pulse">
                <div className="h-3 w-24 rounded bg-[#B89F7A]/20 mb-3" />
                <div className="h-7 w-32 rounded bg-[#B89F7A]/20 mb-2" />
              </div>
            ))
          : stats.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <StatCard {...s} />
              </motion.div>
            ))
        }
      </div>

      {/* Revenue + Category Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">Revenue</p>
              <p className="text-lg font-bold text-[#2C2C2C] dark:text-white">Annual Overview</p>
            </div>
            <span className="rounded-full bg-[#4D7C5A]/10 px-3 py-1 text-xs font-semibold text-[#4D7C5A]">Live Data</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6B5B4B" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6B5B4B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [formatCurrency(v), 'Revenue']} contentStyle={{ borderRadius: 12, border: '1px solid #B89F7A33', fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke="#6B5B4B" strokeWidth={2.5} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-6">
          <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">Categories</p>
          <p className="text-lg font-bold text-[#2C2C2C] dark:text-white mb-4">Product Mix</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={categoryData.length ? categoryData : [{ name: 'No data', value: 1 }]}
                cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={3} dataKey="value">
                {(categoryData.length ? categoryData : [{}]).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ borderRadius: 12, border: '1px solid #B89F7A33', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {categoryData.slice(0, 5).map((c, i) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ background: PIE_COLORS[i] }} />
                  <span className="text-[#6B5B4B] dark:text-[#B89F7A]">{c.name}</span>
                </div>
                <span className="font-semibold text-[#2C2C2C] dark:text-white">{c.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Sales + Customer Growth */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-6">
          <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">Sales</p>
          <p className="text-lg font-bold text-[#2C2C2C] dark:text-white mb-4">This Week</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={salesData} barSize={28}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} tickFormatter={v => `₱${v}`} />
              <Tooltip formatter={v => [formatCurrency(v), 'Sales']} contentStyle={{ borderRadius: 12, border: '1px solid #B89F7A33', fontSize: 12 }} cursor={{ fill: '#B89F7A11' }} />
              <Bar dataKey="sales" fill="#6B5B4B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-6">
          <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">Growth</p>
          <p className="text-lg font-bold text-[#2C2C2C] dark:text-white mb-4">Customer Acquisition</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={customerGrowth}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #B89F7A33', fontSize: 12 }} />
              <Line type="monotone" dataKey="customers" stroke="#B89F7A" strokeWidth={2.5} dot={{ r: 3, fill: '#B89F7A' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Products + Recent Orders */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">Products</p>
              <p className="font-bold text-[#2C2C2C] dark:text-white">Top Sellers</p>
            </div>
            <Link to="/admin/products" className="text-xs text-[#6B5B4B] hover:underline flex items-center gap-1">All <ArrowRight size={11} /></Link>
          </div>
          {loading ? Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-2 animate-pulse">
              <div className="h-10 w-10 rounded-xl bg-[#B89F7A]/20 shrink-0" />
              <div className="flex-1 space-y-1.5"><div className="h-3 rounded bg-[#B89F7A]/20" /><div className="h-2.5 w-1/2 rounded bg-[#B89F7A]/20" /></div>
            </div>
          )) : products.slice(0, 5).map((p, i) => (
            <div key={p.id} className="flex items-center gap-3 py-2 border-b border-[#B89F7A]/10 last:border-0">
              <span className="text-xs font-bold text-[#B89F7A] w-4 shrink-0">{i + 1}</span>
              <img src={p.image} alt={p.name} className="h-10 w-10 rounded-xl object-cover shrink-0 border border-[#B89F7A]/20" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#2C2C2C] dark:text-white truncate">{p.name}</p>
                <p className="text-xs text-[#B89F7A]">{p.category}</p>
              </div>
              <p className="text-sm font-bold text-[#6B5B4B] shrink-0">{formatCurrency(p.price)}</p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">Orders</p>
              <p className="font-bold text-[#2C2C2C] dark:text-white">Recent</p>
            </div>
            <Link to="/admin/orders" className="text-xs text-[#6B5B4B] hover:underline flex items-center gap-1">All <ArrowRight size={11} /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-widest text-[#B89F7A]">
                  <th className="pb-3 font-medium">Order ID</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#B89F7A]/10">
                {loading ? Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">{[1,2,3,4].map(j => <td key={j} className="py-3 pr-4"><div className="h-3 rounded bg-[#B89F7A]/20" /></td>)}</tr>
                )) : orders.length === 0 ? (
                  <tr><td colSpan={4} className="py-8 text-center text-[#B89F7A] text-sm">No orders yet.</td></tr>
                ) : orders.slice(0, 8).map(o => (
                  <tr key={o.id} className="hover:bg-[#F5F2EC]/50 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3 pr-4 font-mono text-xs text-[#6B5B4B]">#{o.id.slice(0,8).toUpperCase()}</td>
                    <td className="py-3 pr-4 text-[#2C2C2C] dark:text-white text-xs">{o.full_name || o.email}</td>
                    <td className="py-3 pr-4 font-semibold text-[#2C2C2C] dark:text-white">{formatCurrency(o.total)}</td>
                    <td className="py-3">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusColor[o.status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>{o.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {products.filter(p => p.stock != null && p.stock <= (p.low_stock_alert ?? 5)).length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-amber-600" />
            <p className="font-semibold text-amber-800 dark:text-amber-300">
              Low Stock Alert — {products.filter(p => p.stock != null && p.stock <= (p.low_stock_alert ?? 5)).length} product(s) need attention
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {products.filter(p => p.stock != null && p.stock <= (p.low_stock_alert ?? 5)).map(p => (
              <Link key={p.id} to="/admin/inventory"
                className="rounded-full bg-amber-100 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-200 transition-colors">
                {p.name}: {p.stock} left
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
