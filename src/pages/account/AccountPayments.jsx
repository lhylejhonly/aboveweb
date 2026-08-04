import { useState } from 'react';
import { CreditCard, Plus, Trash2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const defaultMethods = [
  { id: 1, type: 'gcash', label: 'GCash', number: '09XX XXX XXXX', default: true },
];

const paymentTypes = [
  { value: 'gcash', label: 'GCash' },
  { value: 'maya', label: 'Maya' },
  { value: 'credit', label: 'Credit Card' },
  { value: 'debit', label: 'Debit Card' },
];

const typeIcon = { gcash: '💙', maya: '💚', credit: '💳', debit: '🏦' };

export default function AccountPayments() {
  const [methods, setMethods]   = useState(defaultMethods);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: 'gcash', number: '' });

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSave = (e) => {
    e.preventDefault();
    setMethods(m => [...m, { ...form, id: Date.now(), label: paymentTypes.find(p => p.value === form.type)?.label, default: false }]);
    setForm({ type: 'gcash', number: '' });
    setShowForm(false);
  };

  const remove = (id) => setMethods(m => m.filter(x => x.id !== id));
  const setDefault = (id) => setMethods(m => m.map(x => ({ ...x, default: x.id === id })));

  const inputCls = "w-full px-4 py-3 bg-[#F5F2EC] border border-[#2C2C2C]/10 rounded-xl text-sm outline-none focus:border-[#6B5B4B] focus:ring-2 focus:ring-[#6B5B4B]/15 transition-all";

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#B89F7A]/15 shadow-sm px-6 py-5 flex items-center justify-between">
        <div>
          <h2 className="font-black text-[#2C2C2C] uppercase tracking-wide text-sm">Payment Methods</h2>
          <p className="text-xs text-[#6B5B4B] mt-0.5">Manage your saved payment options</p>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-2 px-4 py-2 bg-[#2C2C2C] text-white text-xs font-black rounded-full hover:bg-[#6B5B4B] transition-all uppercase tracking-wide">
          <Plus size={13} /> Add Method
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-2xl border border-[#B89F7A]/15 shadow-sm p-6">
            <h3 className="font-black text-[#2C2C2C] uppercase tracking-wide text-sm mb-5">Add Payment Method</h3>
            <form onSubmit={handleSave} className="space-y-4 max-w-sm">
              <div>
                <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">Type</label>
                <select value={form.type} onChange={set('type')} className={inputCls}>
                  {paymentTypes.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">
                  {form.type === 'gcash' || form.type === 'maya' ? 'Mobile Number' : 'Card Number (last 4 digits)'}
                </label>
                <input required value={form.number} onChange={set('number')} placeholder={form.type === 'gcash' || form.type === 'maya' ? '09XX XXX XXXX' : 'XXXX'} className={inputCls} />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex items-center gap-2 px-6 py-2.5 bg-[#2C2C2C] text-white text-xs font-black rounded-xl hover:bg-[#6B5B4B] transition-all uppercase tracking-wide">
                  Save Method
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-6 py-2.5 border border-[#B89F7A]/40 text-[#6B5B4B] text-xs font-semibold rounded-xl hover:border-[#2C2C2C] transition-all">
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {methods.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#B89F7A]/15 shadow-sm py-16 text-center">
          <CreditCard size={36} className="text-[#B89F7A] mx-auto mb-3" />
          <p className="text-[#6B5B4B] text-sm">No payment methods saved yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {methods.map(m => (
            <div key={m.id} className={`bg-white rounded-2xl border shadow-sm p-5 relative ${m.default ? 'border-[#2C2C2C]' : 'border-[#B89F7A]/15'}`}>
              {m.default && (
                <span className="absolute top-3 right-3 flex items-center gap-1 text-[9px] bg-[#2C2C2C] text-white px-2 py-0.5 rounded-full font-black uppercase tracking-wide">
                  <Check size={9} /> Default
                </span>
              )}
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{typeIcon[m.type] ?? '💳'}</span>
                <div>
                  <p className="text-sm font-black text-[#2C2C2C]">{m.label}</p>
                  <p className="text-xs text-[#6B5B4B]">{m.number}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {!m.default && (
                  <button onClick={() => setDefault(m.id)}
                    className="text-xs px-3 py-1.5 border border-[#B89F7A]/40 text-[#6B5B4B] rounded-full hover:border-[#2C2C2C] hover:text-[#2C2C2C] transition-all">
                    Set Default
                  </button>
                )}
                <button onClick={() => remove(m.id)}
                  className="text-xs px-3 py-1.5 border border-red-200 text-red-400 rounded-full hover:bg-red-50 transition-all flex items-center gap-1">
                  <Trash2 size={11} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
