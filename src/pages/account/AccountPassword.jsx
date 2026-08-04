import { useState } from 'react';
import { Lock, Eye, EyeOff, Loader2, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';

export default function AccountPassword() {
  const { updatePassword } = useAuth();
  const [form, setForm]     = useState({ password: '', confirm: '' });
  const [show, setShow]     = useState({ pw: false, cf: false });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [error, setError]   = useState('');

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await updatePassword(form.password);
      setSaved(true); setForm({ password: '', confirm: '' });
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-[#C2A878]/10">
        <h2 className="font-semibold text-[#2C2C2C]">Change Password</h2>
        <p className="text-xs text-[#8B7355] mt-0.5">Choose a strong password to keep your account secure</p>
      </div>
      <div className="p-6">
        {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-500 text-sm">{error}</div>}
        {saved && <div className="mb-4 bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-green-600 text-sm flex items-center gap-2"><Check size={15} /> Password updated successfully!</div>}
        <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
          {[
            { k: 'password', label: 'New Password',     shownKey: 'pw' },
            { k: 'confirm',  label: 'Confirm Password', shownKey: 'cf' },
          ].map(({ k, label, shownKey }) => (
            <div key={k}>
              <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">{label}</label>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B7355]" />
                <input type={show[shownKey] ? 'text' : 'password'} value={form[k]} onChange={set(k)} required placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-3 bg-[#F5F1EA] border border-[#C2A878]/30 rounded-xl text-sm outline-none focus:border-[#8B7355] focus:ring-2 focus:ring-[#8B7355]/20 transition-all" />
                <button type="button" onClick={() => setShow(s => ({ ...s, [shownKey]: !s[shownKey] }))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8B7355] hover:text-[#5C4B3C]">
                  {show[shownKey] ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          ))}
          <button type="submit" disabled={loading}
            className="flex items-center gap-2 px-8 py-3 bg-[#5C4B3C] text-white text-sm font-semibold rounded-xl hover:bg-[#2C2C2C] transition-all disabled:opacity-60">
            {loading ? <Loader2 size={15} className="animate-spin" /> : 'Update Password'}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
