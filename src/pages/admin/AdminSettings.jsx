import { useState } from 'react';
import { Save, Store, Bell, Shield, Globe } from 'lucide-react';

const TABS = [
  { id: 'store', label: 'Store Info', icon: Store },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'localization', label: 'Localization', icon: Globe },
];

function Input({ label, ...props }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">{label}</label>
      <input {...props} className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] dark:bg-[#2a2720] dark:text-white px-4 py-2.5 text-sm outline-none focus:border-[#6B5B4B]" />
    </div>
  );
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-[#B89F7A]/10 last:border-0">
      <div>
        <p className="text-sm font-semibold text-[#2C2C2C] dark:text-white">{label}</p>
        {description && <p className="text-xs text-[#B89F7A] mt-0.5">{description}</p>}
      </div>
      <button onClick={() => onChange(!checked)} className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-[#6B5B4B]' : 'bg-[#B89F7A]/30'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </div>
  );
}

export default function AdminSettings() {
  const [tab, setTab] = useState('store');
  const [saved, setSaved] = useState(false);
  const [notifs, setNotifs] = useState({ newOrder: true, lowStock: true, newReview: false, newsletter: true });
  const [storeForm, setStoreForm] = useState({ name: 'Above Apparel', email: 'hello@aboveapparel.com', phone: '+1 (555) 000-0000', currency: 'PHP', website: 'https://aboveapparel.com' });

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Configuration</p>
        <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Settings</h1>
      </div>

      <div className="flex gap-2 flex-wrap">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${tab === id ? 'bg-[#6B5B4B] text-white' : 'bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/30 text-[#6B5B4B]'}`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-6 max-w-2xl">
        {tab === 'store' && (
          <div className="space-y-4">
            <Input label="Store Name" value={storeForm.name} onChange={(e) => setStoreForm((p) => ({ ...p, name: e.target.value }))} />
            <Input label="Contact Email" type="email" value={storeForm.email} onChange={(e) => setStoreForm((p) => ({ ...p, email: e.target.value }))} />
            <Input label="Phone Number" value={storeForm.phone} onChange={(e) => setStoreForm((p) => ({ ...p, phone: e.target.value }))} />
            <Input label="Website URL" value={storeForm.website} onChange={(e) => setStoreForm((p) => ({ ...p, website: e.target.value }))} />
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">Currency</label>
              <select value={storeForm.currency} onChange={(e) => setStoreForm((p) => ({ ...p, currency: e.target.value }))}
                className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] dark:bg-[#2a2720] dark:text-white px-4 py-2.5 text-sm outline-none focus:border-[#6B5B4B]">
                <option>PHP</option><option>USD</option><option>EUR</option><option>GBP</option><option>CAD</option>
              </select>
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <div>
            <Toggle label="New Order Notifications" description="Email when a new order is placed" checked={notifs.newOrder} onChange={(v) => setNotifs((p) => ({ ...p, newOrder: v }))} />
            <Toggle label="Low Stock Alerts" description="Alert when product stock drops below threshold" checked={notifs.lowStock} onChange={(v) => setNotifs((p) => ({ ...p, lowStock: v }))} />
            <Toggle label="New Review Notifications" description="Email when a customer leaves a review" checked={notifs.newReview} onChange={(v) => setNotifs((p) => ({ ...p, newReview: v }))} />
            <Toggle label="Newsletter Digest" description="Weekly summary of store performance" checked={notifs.newsletter} onChange={(v) => setNotifs((p) => ({ ...p, newsletter: v }))} />
          </div>
        )}

        {tab === 'security' && (
          <div className="space-y-4">
            <Input label="Current Password" type="password" placeholder="••••••••" />
            <Input label="New Password" type="password" placeholder="••••••••" />
            <Input label="Confirm New Password" type="password" placeholder="••••••••" />
            <div className="rounded-xl border border-[#B89F7A]/20 p-4">
              <p className="font-semibold text-[#2C2C2C] dark:text-white text-sm">Two-Factor Authentication</p>
              <p className="text-xs text-[#B89F7A] mt-0.5">Add an extra layer of security to your admin account.</p>
              <button className="mt-3 rounded-xl bg-[#6B5B4B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2C2C2C]">Enable 2FA</button>
            </div>
          </div>
        )}

        {tab === 'localization' && (
          <div className="space-y-4">
            {[
              { label: 'Timezone', options: ['America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Tokyo'] },
              { label: 'Date Format', options: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'] },
              { label: 'Language', options: ['English (US)', 'Spanish', 'French', 'German'] },
              { label: 'Weight Unit', options: ['lb', 'kg', 'oz', 'g'] },
            ].map(({ label, options }) => (
              <div key={label}>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">{label}</label>
                <select className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] dark:bg-[#2a2720] dark:text-white px-4 py-2.5 text-sm outline-none focus:border-[#6B5B4B]">
                  {options.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
        )}

        <button onClick={handleSave}
          className={`mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold transition-colors ${saved ? 'bg-[#4D7C5A] text-white' : 'bg-[#6B5B4B] text-white hover:bg-[#2C2C2C]'}`}>
          <Save size={15} /> {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
