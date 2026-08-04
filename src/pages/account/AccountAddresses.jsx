import { useState } from 'react';
import { Plus, MapPin, Trash2, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const defaultAddresses = [
  { id: 1, label: 'Home', street: '123 Oak Street', city: 'New York', state: 'NY', zip: '10001', country: 'United States', default: true },
];

export default function AccountAddresses() {
  const [addresses, setAddresses] = useState(defaultAddresses);
  const [showForm, setShowForm]   = useState(false);
  const [form, setForm] = useState({ label: 'Home', street: '', city: '', state: '', zip: '', country: 'United States' });
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setAddresses(a => [...a, { ...form, id: Date.now(), default: false }]);
    setForm({ label: 'Home', street: '', city: '', state: '', zip: '', country: 'United States' });
    setShowForm(false); setSaving(false);
  };

  const remove = (id) => setAddresses(a => a.filter(x => x.id !== id));
  const setDefault = (id) => setAddresses(a => a.map(x => ({ ...x, default: x.id === id })));

  const inputCls = "w-full px-4 py-3 bg-[#F5F1EA] border border-[#C2A878]/30 rounded-xl text-sm outline-none focus:border-[#8B7355] focus:ring-2 focus:ring-[#8B7355]/20 transition-all";

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm px-6 py-5 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-[#2C2C2C]">Saved Addresses</h2>
          <p className="text-xs text-[#8B7355] mt-0.5">Manage your delivery addresses</p>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-2 px-4 py-2 bg-[#5C4B3C] text-white text-xs font-semibold rounded-full hover:bg-[#2C2C2C] transition-all">
          <Plus size={13} /> Add Address
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm p-6">
            <h3 className="font-semibold text-[#2C2C2C] mb-5">New Address</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">Label</label>
                <select value={form.label} onChange={set('label')} className={inputCls}>
                  {['Home','Work','Other'].map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">Street Address</label>
                <input required value={form.street} onChange={set('street')} placeholder="123 Main St" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[['city','City'],['state','State']].map(([k,l]) => (
                  <div key={k}><label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">{l}</label>
                    <input required value={form[k]} onChange={set(k)} placeholder={l} className={inputCls} /></div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[['zip','ZIP Code'],['country','Country']].map(([k,l]) => (
                  <div key={k}><label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">{l}</label>
                    <input required value={form[k]} onChange={set(k)} placeholder={l} className={inputCls} /></div>
                ))}
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={saving}
                  className="flex items-center gap-2 px-6 py-2.5 bg-[#5C4B3C] text-white text-sm font-semibold rounded-xl hover:bg-[#2C2C2C] transition-all disabled:opacity-60">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : 'Save Address'}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-6 py-2.5 border border-[#C2A878]/40 text-[#8B7355] text-sm rounded-xl hover:border-[#5C4B3C] transition-all">
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {addresses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm py-16 text-center">
          <MapPin size={36} className="text-[#C2A878] mx-auto mb-3" />
          <p className="text-[#8B7355]">No addresses saved yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map(addr => (
            <div key={addr.id} className={`bg-white rounded-2xl border shadow-sm p-5 relative ${addr.default ? 'border-[#5C4B3C]' : 'border-[#C2A878]/20'}`}>
              {addr.default && (
                <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] bg-[#5C4B3C] text-white px-2 py-0.5 rounded-full">
                  <Check size={9} /> Default
                </span>
              )}
              <div className="flex items-center gap-2 mb-3">
                <MapPin size={14} className="text-[#C2A878]" />
                <span className="text-xs font-semibold uppercase tracking-widest text-[#5C4B3C]">{addr.label}</span>
              </div>
              <p className="text-sm text-[#2C2C2C] font-medium">{addr.street}</p>
              <p className="text-sm text-[#8B7355]">{addr.city}, {addr.state} {addr.zip}</p>
              <p className="text-sm text-[#8B7355]">{addr.country}</p>
              <div className="flex gap-2 mt-4">
                {!addr.default && (
                  <button onClick={() => setDefault(addr.id)}
                    className="text-xs px-3 py-1.5 border border-[#C2A878]/40 text-[#8B7355] rounded-full hover:border-[#5C4B3C] hover:text-[#5C4B3C] transition-all">
                    Set Default
                  </button>
                )}
                <button onClick={() => remove(addr.id)}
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
