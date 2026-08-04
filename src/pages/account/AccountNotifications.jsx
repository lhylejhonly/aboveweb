import { useState } from 'react';
import { Bell, Check, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const defaultPrefs = [
  { key: 'order_updates',    label: 'Order Updates',       desc: 'Shipping, delivery, and order status changes' },
  { key: 'new_arrivals',     label: 'New Arrivals',        desc: 'Be first to know about new drops' },
  { key: 'promotions',       label: 'Promotions & Sales',  desc: 'Exclusive deals and member discounts' },
  { key: 'wishlist_alerts',  label: 'Wishlist Alerts',     desc: 'Price drops and restocks on saved items' },
  { key: 'account_security', label: 'Account Security',    desc: 'Sign-in activity and password changes' },
];

export default function AccountNotifications() {
  const [prefs, setPrefs]   = useState({ order_updates: true, new_arrivals: true, promotions: false, wishlist_alerts: true, account_security: true });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  const toggle = (key) => setPrefs(p => ({ ...p, [key]: !p[key] }));

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 700));
    setSaving(false); setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#B89F7A]/15 shadow-sm px-6 py-5">
        <h2 className="font-black text-[#2C2C2C] uppercase tracking-wide text-sm">Notifications</h2>
        <p className="text-xs text-[#6B5B4B] mt-0.5">Choose what you'd like to be notified about</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#B89F7A]/15 shadow-sm overflow-hidden">
        {defaultPrefs.map(({ key, label, desc }, i) => (
          <motion.div key={key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
            className="flex items-center justify-between px-6 py-4 border-b border-[#F5F2EC] last:border-0">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${prefs[key] ? 'bg-[#2C2C2C]' : 'bg-[#F5F2EC]'}`}>
                <Bell size={14} className={prefs[key] ? 'text-[#B89F7A]' : 'text-[#B89F7A]/40'} />
              </div>
              <div>
                <p className="text-sm font-black text-[#2C2C2C]">{label}</p>
                <p className="text-[11px] text-[#6B5B4B]">{desc}</p>
              </div>
            </div>
            {/* Toggle */}
            <button onClick={() => toggle(key)}
              className={`relative w-11 h-6 rounded-full transition-all duration-200 flex-shrink-0 ${prefs[key] ? 'bg-[#2C2C2C]' : 'bg-[#B89F7A]/25'}`}>
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${prefs[key] ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-end">
        <button onClick={handleSave} disabled={saving}
          className={`flex items-center gap-2 px-6 py-2.5 text-white text-xs font-black rounded-xl transition-all disabled:opacity-60 uppercase tracking-wide ${saved ? 'bg-[#4D7C5A]' : 'bg-[#2C2C2C] hover:bg-[#6B5B4B]'}`}>
          {saving ? <Loader2 size={14} className="animate-spin" /> : saved ? <><Check size={14} /> Saved!</> : 'Save Preferences'}
        </button>
      </div>
    </div>
  );
}
