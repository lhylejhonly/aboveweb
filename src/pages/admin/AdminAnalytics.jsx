import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { RefreshCw, TrendingUp, ShoppingCart, Users, DollarSign } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { formatCurrency } from '../../lib/currency';

const PIE_COLORS = ['#6B5B4B', '#B89F7A', '#2C2C2C', '#4D7C5A', '#C45A5A'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const RANGES = [
  { label: 'This Year',  months: 12 },
  { label: 'Last 6 Mo',  months: 6  },
  { label: 'Last 3 Mo',  months: 3  },
];

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-6">
      <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">{subtitle}</p>
      <p className="text-lg font-bold text-[#2C2C2C] dark:text-white mb-5">{title}</p>
      {children}
    </div>
  );
}

function Skeleton({ h = 'h-[240px]' }) {
  return <div className={`${h} rounded-xl bg-[#B89F7A]/10 animate-pulse`} />;
}

export default function AdminAnalytics() {
  const [orders, setOrders]       = useState([]);
  const [items, setItems]         = useState([]);
  const [profiles, setProfiles]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [range, setRange]         = useState(12);

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data: o }, { data: i }, { data: p }] = await Promise.all([
      supabase.from('orders').select('id,total,status,created_at,payment_method'),
      supabase.from('order_items').select('product_name,quantity,unit_price'),
      supabase.from('profiles').select('id,created_at'),
    ]);
    setOrders(o ?? []);
    setItems(i ?? []);
    setProfiles(p ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const ch = supabase?.channel('analytics-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, load)
      .subscribe();
    return () => ch?.unsubscribe();
  }, [load]);

  // ── Derived data ───────────────────────────────────────────────────────────
  const now = new Date();

  const monthlyData = useMemo(() => {
    const result = [];
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = `${MONTHS[d.getMonth()]} ${d.getFullYear() !== now.getFullYear() ? d.getFullYear() : ''}`.trim();
      const inMonth = o =>
        new Date(o.created_at).getFullYear() === d.getFullYear() &&
        new Date(o.created_at).getMonth()    === d.getMonth();

      const monthOrders = orders.filter(inMonth);
      const revenue     = monthOrders.reduce((s, o) => s + Number(o.total || 0), 0);
      const newCustomers = profiles.filter(p => {
        const pd = new Date(p.created_at);
        return pd.getFullYear() === d.getFullYear() && pd.getMonth() === d.getMonth();
      }).length;

      result.push({ month: label, revenue, orders: monthOrders.length, customers: newCustomers });
    }
    return result;
  }, [orders, profiles, range]);

  const topProducts = useMemo(() => {
    const map = {};
    items.forEach(i => {
      const name = i.product_name || 'Unknown';
      if (!map[name]) map[name] = 0;
      map[name] += Number(i.quantity || 0);
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, sales]) => ({ name: name.length > 20 ? name.slice(0, 18) + '…' : name, sales }));
  }, [items]);

  const paymentSources = useMemo(() => {
    const map = {};
    orders.forEach(o => {
      const key = o.payment_method === 'cod' ? 'COD' : (o.payment_method ?? 'COD');
      map[key] = (map[key] || 0) + 1;
    });
    const total = orders.length || 1;
    return Object.entries(map).map(([name, count]) => ({ name, value: Math.round((count / total) * 100) }));
  }, [orders]);

  const statusBreakdown = useMemo(() => {
    const map = {};
    orders.forEach(o => { map[o.status] = (map[o.status] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [orders]);

  // KPIs
  const totalRevenue  = orders.reduce((s, o) => s + Number(o.total || 0), 0);
  const totalOrders   = orders.length;
  const avgOrderValue = totalOrders ? totalRevenue / totalOrders : 0;
  const totalCustomers = profiles.length;

  // compare last 2 full months for trend arrows
  const prevMonth = monthlyData[monthlyData.length - 2] ?? {};
  const currMonth = monthlyData[monthlyData.length - 1] ?? {};
  const revChange  = prevMonth.revenue  ? (((currMonth.revenue  - prevMonth.revenue)  / prevMonth.revenue)  * 100).toFixed(1) : null;
  const ordChange  = prevMonth.orders   ? (((currMonth.orders   - prevMonth.orders)   / prevMonth.orders)   * 100).toFixed(1) : null;

  const kpis = [
    { label: 'Total Revenue',    value: formatCurrency(totalRevenue,   { minimumFractionDigits: 0 }), change: revChange,  icon: DollarSign },
    { label: 'Total Orders',     value: totalOrders.toLocaleString(),  change: ordChange,  icon: ShoppingCart },
    { label: 'Avg Order Value',  value: formatCurrency(avgOrderValue), change: null,       icon: TrendingUp },
    { label: 'Customers',        value: totalCustomers.toLocaleString(), change: null,     icon: Users },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Insights</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Analytics</h1>
        </div>
        <div className="flex items-center gap-2">
          {RANGES.map(r => (
            <button key={r.months} onClick={() => setRange(r.months)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                range === r.months ? 'bg-[#6B5B4B] text-white' : 'border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]'
              }`}>
              {r.label}
            </button>
          ))}
          <button onClick={load} disabled={loading}
            className="flex items-center gap-1.5 rounded-xl border border-[#B89F7A]/30 px-3 py-1.5 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] disabled:opacity-50 transition-colors">
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {kpis.map(k => {
          const Icon = k.icon;
          const up   = k.change > 0;
          return (
            <div key={k.label} className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">{k.label}</p>
                <div className="rounded-xl bg-[#6B5B4B]/10 p-2"><Icon size={14} className="text-[#6B5B4B]" /></div>
              </div>
              {loading ? <div className="h-7 w-24 rounded bg-[#B89F7A]/15 animate-pulse" /> : (
                <>
                  <p className="text-2xl font-bold text-[#2C2C2C] dark:text-white">{k.value}</p>
                  {k.change !== null && (
                    <p className={`mt-1 text-xs font-semibold ${up ? 'text-[#4D7C5A]' : 'text-[#C45A5A]'}`}>
                      {up ? '↑' : '↓'} {Math.abs(k.change)}% vs prev month
                    </p>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Revenue Trend */}
      <ChartCard title="Revenue Trend" subtitle="Over Time">
        {loading ? <Skeleton /> : (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="revG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6B5B4B" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6B5B4B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false}
                tickFormatter={v => `${formatCurrency(v / 1000, { minimumFractionDigits: 0 })}k`} />
              <Tooltip formatter={v => [formatCurrency(v), 'Revenue']}
                contentStyle={{ borderRadius: 12, border: '1px solid #B89F7A33', fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" stroke="#6B5B4B" strokeWidth={2.5} fill="url(#revG)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Orders vs New Customers */}
        <ChartCard title="Orders vs New Customers" subtitle="Monthly">
          {loading ? <Skeleton h="h-[220px]" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyData}>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #B89F7A33', fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="orders"    stroke="#6B5B4B" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="customers" stroke="#B89F7A" strokeWidth={2} dot={false} strokeDasharray="4 2" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Top Products */}
        <ChartCard title="Top Selling Products" subtitle="Performance">
          {loading ? <Skeleton h="h-[220px]" /> : topProducts.length === 0 ? (
            <p className="text-sm text-[#B89F7A] text-center py-16">No order items data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topProducts} layout="vertical" barSize={16}>
                <XAxis type="number" tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#6B5B4B' }} axisLine={false} tickLine={false} width={130} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #B89F7A33', fontSize: 12 }} />
                <Bar dataKey="sales" fill="#6B5B4B" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Payment Methods */}
        <ChartCard title="Payment Methods" subtitle="Breakdown">
          {loading ? <Skeleton h="h-[200px]" /> : paymentSources.length === 0 ? (
            <p className="text-sm text-[#B89F7A] text-center py-16">No data yet.</p>
          ) : (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie data={paymentSources} cx="50%" cy="50%" innerRadius={50} outerRadius={74} paddingAngle={3} dataKey="value">
                    {paymentSources.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={v => [`${v}%`, 'Share']} contentStyle={{ borderRadius: 12, border: '1px solid #B89F7A33', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 flex-1">
                {paymentSources.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-2 text-sm">
                    <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i] }} />
                    <span className="text-[#6B5B4B] dark:text-[#B89F7A]">{s.name}</span>
                    <span className="ml-auto font-bold text-[#2C2C2C] dark:text-white">{s.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>

        {/* Order Status Breakdown */}
        <ChartCard title="Order Status Breakdown" subtitle="Fulfillment">
          {loading ? <Skeleton h="h-[200px]" /> : statusBreakdown.length === 0 ? (
            <p className="text-sm text-[#B89F7A] text-center py-16">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={statusBreakdown} barSize={28}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #B89F7A33', fontSize: 12 }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {statusBreakdown.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Monthly Revenue Bars */}
      <ChartCard title="Monthly Revenue Bars" subtitle="Comparison">
        {loading ? <Skeleton h="h-[200px]" /> : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData} barSize={32}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#B89F7A' }} axisLine={false} tickLine={false}
                tickFormatter={v => `${formatCurrency(v / 1000, { minimumFractionDigits: 0 })}k`} />
              <Tooltip formatter={v => [formatCurrency(v), 'Revenue']}
                contentStyle={{ borderRadius: 12, border: '1px solid #B89F7A33', fontSize: 12 }} />
              <Bar dataKey="revenue" fill="#B89F7A" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
    </div>
  );
}
