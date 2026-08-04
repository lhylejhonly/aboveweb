import { useState } from 'react';
import { Loader2, Check, User, Mail, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';

export default function AccountProfile() {
  const { user, profile, updateProfile } = useAuth();
  const [form, setForm]     = useState({
    full_name: profile?.full_name ?? '',
    phone:     profile?.phone ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved]     = useState(false);
  const [error, setError]     = useState('');

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await updateProfile({ full_name: form.full_name, phone: form.phone });
      setSaved(true); setTimeout(() => setSaved(false), 2500);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-[#C2A878]/10">
        <h2 className="font-semibold text-[#2C2C2C]">Profile Settings</h2>
        <p className="text-xs text-[#8B7355] mt-0.5">Update your personal information</p>
      </div>
      <div className="p-6">
        {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-500 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
          <div>
            <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">Full Name</label>
            <div className="relative">
              <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B7355]" />
              <input type="text" value={form.full_name} onChange={set('full_name')} placeholder="Your full name"
                className="w-full pl-11 pr-4 py-3 bg-[#F5F1EA] border border-[#C2A878]/30 rounded-xl text-sm outline-none focus:border-[#8B7355] focus:ring-2 focus:ring-[#8B7355]/20 transition-all" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">Email Address</label>
            <div className="relative">
              <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B7355]" />
              <input type="email" value={user?.email ?? ''} disabled
                className="w-full pl-11 pr-4 py-3 bg-[#F5F1EA]/50 border border-[#C2A878]/20 rounded-xl text-sm text-[#8B7355] cursor-not-allowed" />
            </div>
            <p className="text-[11px] text-[#8B7355] mt-1">Email cannot be changed here. Contact support.</p>
          </div>
          <div>
            <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">Phone Number</label>
            <div className="relative">
              <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B7355]" />
              <input type="tel" value={form.phone} onChange={set('phone')} placeholder="+1 (555) 000-0000"
                className="w-full pl-11 pr-4 py-3 bg-[#F5F1EA] border border-[#C2A878]/30 rounded-xl text-sm outline-none focus:border-[#8B7355] focus:ring-2 focus:ring-[#8B7355]/20 transition-all" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">Account Role</label>
            <div className="px-4 py-3 bg-[#F5F1EA]/50 border border-[#C2A878]/20 rounded-xl text-sm text-[#8B7355] capitalize">
              {profile?.role ?? 'customer'}
            </div>
          </div>
          <button type="submit" disabled={loading}
            className={`flex items-center gap-2 px-8 py-3 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-60 ${saved ? 'bg-green-500' : 'bg-[#5C4B3C] hover:bg-[#2C2C2C]'}`}>
            {loading ? <Loader2 size={15} className="animate-spin" /> : saved ? <><Check size={15} /> Saved!</> : 'Save Changes'}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
