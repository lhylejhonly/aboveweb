import { useEffect, useState, useCallback } from 'react';
import { AlertTriangle, Package, TrendingDown, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export default function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase?.from('products').select('id,name,category,price,stock,low_stock_alert,image,sku,is_active').order('stock', { ascending: true }) ?? { data: [] };
    setProducts(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const lowStock = products.filter((p) => Number(p.stock ?? 0) <= (p.low_stock_alert ?? 5) && Number(p.stock ?? 0) > 0);
  const outOfStock = products.filter((p) => Number(p.stock ?? 0) === 0);
  const healthy = products.filter((p) => Number(p.stock ?? 0) > (p.low_stock_alert ?? 5));

  const displayed = filter === 'low' ? lowStock : filter === 'out' ? outOfStock : filter === 'healthy' ? healthy : products;

  const totalValue = products.reduce((s, p) => s + (Number(p.stock || 0) * Number(p.price || 0)), 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Stock</p>
        <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Inventory</h1>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total SKUs',    value: products.length, icon: Package,       color: 'bg-[#6B5B4B]' },
          { label: 'Low Stock',     value: lowStock.length,  icon: TrendingDown,  color: 'bg-[#B89F7A]' },
          { label: 'Out of Stock',  value: outOfStock.length,icon: AlertTriangle, color: 'bg-[#C45A5A]' },
          { label: 'Inventory Value', value: `$${totalValue.toLocaleString('en-US', { minimumFractionDigits: 0 })}`, icon: RefreshCw, color: 'bg-[#4D7C5A]' },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-5 flex items-center gap-4">
              <div className={`rounded-xl p-2.5 ${s.color}`}><Icon size={20} className="text-white" /></div>
              <div>
                <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">{s.label}</p>
                <p className="text-xl font-bold text-[#2C2C2C] dark:text-white">{s.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {lowStock.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-amber-600" />
            <p className="font-semibold text-amber-800">Low Stock Alert — {lowStock.length} product(s) need restocking</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map((p) => (
              <span key={p.id} className="rounded-full bg-amber-100 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
                {p.name}: {p.stock} left
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        {[['all', 'All'], ['low', 'Low Stock'], ['out', 'Out of Stock'], ['healthy', 'Healthy']].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${filter === k ? 'bg-[#6B5B4B] text-white' : 'bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/30 text-[#6B5B4B]'}`}>
            {l}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#B89F7A]/20 bg-white dark:bg-[#1e1c18]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead className="bg-[#F5F2EC] dark:bg-[#2a2720] text-left text-xs uppercase tracking-widest text-[#B89F7A]">
              <tr>
                <th className="px-5 py-4 font-medium">Product</th>
                <th className="px-4 py-4 font-medium">SKU</th>
                <th className="px-4 py-4 font-medium">Category</th>
                <th className="px-4 py-4 font-medium">Price</th>
                <th className="px-4 py-4 font-medium">Stock</th>
                <th className="px-4 py-4 font-medium">Alert At</th>
                <th className="px-4 py-4 font-medium">Stock Value</th>
                <th className="px-4 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B89F7A]/10">
              {loading ? Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="animate-pulse">{Array.from({ length: 8 }).map((_, j) => (
                  <td key={j} className="px-4 py-4"><div className="h-3 rounded bg-[#B89F7A]/20" /></td>
                ))}</tr>
              )) : displayed.map((p) => {
                const stock = Number(p.stock ?? 0);
                const isLow = stock <= (p.low_stock_alert ?? 5) && stock > 0;
                const isOut = stock === 0;
                return (
                  <tr key={p.id} className="hover:bg-[#F5F2EC]/40 dark:hover:bg-white/5 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="h-10 w-10 rounded-xl object-cover border border-[#B89F7A]/20" />
                        <p className="font-semibold text-[#2C2C2C] dark:text-white">{p.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-[#B89F7A]">{p.sku || '—'}</td>
                    <td className="px-4 py-4 text-[#6B5B4B]">{p.category}</td>
                    <td className="px-4 py-4 font-semibold text-[#2C2C2C] dark:text-white">${Number(p.price).toFixed(2)}</td>
                    <td className={`px-4 py-4 font-bold text-lg ${isOut ? 'text-[#C45A5A]' : isLow ? 'text-amber-600' : 'text-[#4D7C5A]'}`}>
                      {stock}
                    </td>
                    <td className="px-4 py-4 text-[#B89F7A]">{p.low_stock_alert ?? 5}</td>
                    <td className="px-4 py-4 text-[#6B5B4B]">${(stock * Number(p.price)).toFixed(2)}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${isOut ? 'bg-red-50 text-[#C45A5A] border-red-200' : isLow ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20'}`}>
                        {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
