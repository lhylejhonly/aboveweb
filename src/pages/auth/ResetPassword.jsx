import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/4K HD Image Enhancement (1)-Photoroom.png';
import { Lock, Eye, EyeOff, ArrowRight, Loader2, Check, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

function PasswordStrength({ password }) {
  const checks = [
    { label: '8+ chars',  pass: password.length >= 8 },
    { label: 'Uppercase', pass: /[A-Z]/.test(password) },
    { label: 'Number',    pass: /[0-9]/.test(password) },
    { label: 'Special',   pass: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.pass).length;
  const bar   = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-[#4D7C5A]'];
  const lbl   = ['Weak', 'Fair', 'Good', 'Strong'];
  if (!password) return null;
  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[0,1,2,3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < score ? bar[score-1] : 'bg-[#2C2C2C]/10'}`} />
        ))}
      </div>
      <p className="text-[10px] text-[#6B5B4B]">Strength: <span className="font-bold">{lbl[score-1] ?? 'Too short'}</span></p>
    </div>
  );
}

export default function ResetPassword() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ password: '', confirm: '' });
  const [show, setShow]     = useState({ pw: false, cf: false });
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');
  const [done, setDone]     = useState(false);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await updatePassword(form.password);
      setDone(true);
      setTimeout(() => navigate('/account'), 2500);
    } catch (err) {
      setError(err.message ?? 'Failed to update password.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EC] flex items-center justify-center px-6 py-14">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#B89F7A]/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#6B5B4B]/8 rounded-full blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
        className="w-full max-w-md relative">

        <div className="text-center mb-8">
          <Link to="/"><img src={logo} alt="Above Apparel" className="h-40 w-auto mx-auto" /></Link>
        </div>

        <div className="bg-white/80 backdrop-blur-xl border border-white/60 rounded-3xl shadow-xl shadow-[#2C2C2C]/8 p-8">
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                <div className="w-16 h-16 bg-[#4D7C5A]/10 rounded-full flex items-center justify-center mx-auto mb-5">
                  <Check size={32} className="text-[#4D7C5A]" />
                </div>
                <h2 className="text-2xl font-black text-[#2C2C2C] uppercase tracking-wide mb-2">Password Updated!</h2>
                <p className="text-[#6B5B4B] text-sm">Redirecting you to your account…</p>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="mb-7">
                  <div className="w-12 h-12 bg-[#F5F2EC] rounded-2xl flex items-center justify-center mb-4">
                    <Lock size={20} className="text-[#6B5B4B]" />
                  </div>
                  <h1 className="text-2xl font-black text-[#2C2C2C] uppercase tracking-wide">New Password</h1>
                  <p className="text-[#6B5B4B] text-sm mt-1">Choose a strong new password for your account.</p>
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      className="mb-5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-500 text-sm">
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {[
                    { k: 'password', label: 'New Password',     shownKey: 'pw', strength: true },
                    { k: 'confirm',  label: 'Confirm Password', shownKey: 'cf', strength: false },
                  ].map(({ k, label, shownKey, strength }) => (
                    <div key={k}>
                      <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">{label}</label>
                      <div className="relative">
                        <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
                        <input type={show[shownKey] ? 'text' : 'password'} value={form[k]} onChange={set(k)} required placeholder="••••••••"
                          className="w-full pl-11 pr-11 py-3 bg-[#F5F2EC] border border-[#2C2C2C]/10 rounded-xl text-sm outline-none focus:border-[#6B5B4B] focus:ring-2 focus:ring-[#6B5B4B]/15 transition-all" />
                        <button type="button" onClick={() => setShow(s => ({ ...s, [shownKey]: !s[shownKey] }))}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#B89F7A] hover:text-[#6B5B4B] transition-colors">
                          {show[shownKey] ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      {strength && <PasswordStrength password={form.password} />}
                      {k === 'confirm' && form.confirm && form.password !== form.confirm && (
                        <p className="text-xs text-red-500 mt-1">Passwords don't match</p>
                      )}
                    </div>
                  ))}

                  <button type="submit" disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#2C2C2C] text-white font-black tracking-[0.2em] uppercase text-xs rounded-2xl hover:bg-[#6B5B4B] transition-all disabled:opacity-60 mt-2">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <><span>Update Password</span><ArrowRight size={15} /></>}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="text-center mt-5">
          <Link to="/" className="text-xs text-[#6B5B4B] hover:text-[#2C2C2C] transition-colors inline-flex items-center gap-1">
            <ArrowLeft size={12} /> Back to store
          </Link>
        </div>
        <p className="text-center mt-3 text-[10px] italic font-display text-[#B89F7A]/50 select-none">by Lyle Pelayo</p>
      </motion.div>
    </div>
  );
}
