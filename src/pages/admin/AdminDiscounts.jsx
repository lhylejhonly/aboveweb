import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Tag, X, Copy } from 'lucide-react';

const INITIAL = [
  { id: 1, code: 'ABOVE20', type: 'percentage', value: 20, usage: 48, limit: 100, expires: '2025-06-30', status: 'active' },
  { id: 2, code: 'WELCOME10', type: 'fixed', value: 10, usage: 122, limit: null, expires: null, status: 'active' },
  { id: 3, code: 'SUMMERDROP', type: 'percentage', value: 15, usage: 75, limit: 75, expires: '2025-03-01', status: 'expired' },
  { id: 4, code: 'FREESHIP', type: 'shipping', value: 0, usage: 30, limit: 50, expires: '2025-12-31', status: 'active' },
];

const empty = { code: '', type: 'percentage', value: '', limit: '', expires: '' };

export default function AdminDiscounts() {
  const [coupons, setCoupons] = useState(INITIAL);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const save = (e) => {
    e.preventDefault();
    setCoupons((prev) => [...prev, { ...form, id: Date.now(), usage: 0, status: 'active', limit: form.limit || null, expires: form.expires || null }]);
    setModal(false);
    setForm(empty);
    showToast('Coupon created.');
  };

  const remove = (id) => { setCoupons((prev) => prev.filter((c) => c.id !== id)); showToast('Coupon deleted.'); };

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="fixed right-6 top-20 z-50 rounded-xl bg-[#4D7C5A] px-5 py-3 text-sm font-semibold text-white shadow-lg">{toast}</motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Promotions</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Discounts & Coupons</h1>
        </div>
        <button onClick={() => setModal(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2C2C2C]">
          <Plus size={16} /> New Coupon
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {coupons.map((c) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <Tag size={16} className="text-[#6B5B4B]" />
                <span className="font-mono text-lg font-bold text-[#2C2C2C] dark:text-white">{c.code}</span>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { navigator.clipboard.writeText(c.code); showToast('Copied!'); }}
                  className="rounded-lg p-1.5 text-[#B89F7A] hover:bg-[#F5F2EC] dark:hover:bg-white/10"><Copy size={13} /></button>
                <button onClick={() => remove(c.id)} className="rounded-lg p-1.5 text-[#C45A5A] hover:bg-red-50"><X size={13} /></button>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#B89F7A]">Discount</span>
                <span className="font-semibold text-[#2C2C2C] dark:text-white capitalize">
                  {c.type === 'shipping' ? 'Free Shipping' : c.type === 'percentage' ? `${c.value}% off` : `$${c.value} off`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#B89F7A]">Usage</span>
                <span className="font-semibold text-[#2C2C2C] dark:text-white">{c.usage}{c.limit ? ` / ${c.limit}` : ''}</span>
              </div>
              {c.limit && (
                <div className="h-1.5 rounded-full bg-[#F5F2EC]">
                  <div className="h-1.5 rounded-full bg-[#6B5B4B] transition-all" style={{ width: `${Math.min((c.usage / c.limit) * 100, 100)}%` }} />
                </div>
              )}
              <div className="flex justify-between items-center pt-1">
                <span className="text-[#B89F7A] text-xs">{c.expires ? `Expires ${new Date(c.expires).toLocaleDateString()}` : 'No expiry'}</span>
                <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${c.status === 'active' ? 'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                  {c.status}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1e1c18] p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-bold text-[#2C2C2C] dark:text-white">New Coupon</h2>
                <button onClick={() => setModal(false)} className="rounded-xl p-2 text-[#B89F7A] hover:bg-[#F5F2EC]"><X size={18} /></button>
              </div>
              <form onSubmit={save} className="space-y-4">
                {[
                  { label: 'Coupon Code', key: 'code', placeholder: 'ABOVE20', required: true },
                  { label: 'Value', key: 'value', type: 'number', placeholder: '20', required: true },
                  { label: 'Usage Limit', key: 'limit', type: 'number', placeholder: 'Leave blank for unlimited' },
                  { label: 'Expiry Date', key: 'expires', type: 'date' },
                ].map(({ label, key, ...rest }) => (
                  <div key={key}>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">{label}</label>
                    <input {...rest} value={form[key]} onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                      className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] px-4 py-2.5 text-sm outline-none focus:border-[#6B5B4B]" />
                  </div>
                ))}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">Type</label>
                  <select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                    className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] px-4 py-2.5 text-sm outline-none focus:border-[#6B5B4B]">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($)</option>
                    <option value="shipping">Free Shipping</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModal(false)} className="flex-1 rounded-xl border border-[#B89F7A]/30 py-2.5 text-sm font-semibold text-[#6B5B4B]">Cancel</button>
                  <button type="submit" className="flex-1 rounded-xl bg-[#6B5B4B] py-2.5 text-sm font-semibold text-white hover:bg-[#2C2C2C]">Create</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
