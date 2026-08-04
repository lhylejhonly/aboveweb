import { useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/4K HD Image Enhancement (1)-Photoroom.png';
import { Mail, ArrowRight, Loader2, Check, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

export default function ForgotPassword() {
  const { resetPasswordEmail } = useAuth();
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await resetPasswordEmail(email);
      setSent(true);
    } catch (err) {
      setError(err.message ?? 'Something went wrong. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EC] flex items-center justify-center px-6 py-14">
      {/* Background accent */}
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
            {sent ? (
              <motion.div key="sent" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                <div className="w-16 h-16 bg-[#4D7C5A]/10 rounded-full flex items-center justify-center mx-auto mb-5">
                  <Check size={32} className="text-[#4D7C5A]" />
                </div>
                <h2 className="text-2xl font-black text-[#2C2C2C] uppercase tracking-wide mb-3">Check your inbox</h2>
                <p className="text-[#6B5B4B] text-sm leading-relaxed mb-6">
                  We sent a reset link to <strong className="text-[#2C2C2C]">{email}</strong>.<br />
                  Check your spam folder if you don't see it within a few minutes.
                </p>
                <Link to="/login" className="block w-full py-3.5 bg-[#2C2C2C] text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-[#6B5B4B] transition-colors text-center">
                  Back to Sign In
                </Link>
                <button onClick={() => { setSent(false); setEmail(''); }}
                  className="mt-3 text-xs text-[#6B5B4B] hover:text-[#2C2C2C] transition-colors w-full py-2">
                  Try a different email
                </button>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="mb-7">
                  <div className="w-12 h-12 bg-[#F5F2EC] rounded-2xl flex items-center justify-center mb-4">
                    <Mail size={20} className="text-[#6B5B4B]" />
                  </div>
                  <h1 className="text-2xl font-black text-[#2C2C2C] uppercase tracking-wide">Reset Password</h1>
                  <p className="text-[#6B5B4B] text-sm mt-1">Enter your email and we'll send you a secure reset link.</p>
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
                  <div>
                    <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">Email Address</label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email"
                        className="w-full pl-11 pr-4 py-3 bg-[#F5F2EC] border border-[#2C2C2C]/10 rounded-xl text-sm outline-none focus:border-[#6B5B4B] focus:ring-2 focus:ring-[#6B5B4B]/15 transition-all placeholder:text-[#6B5B4B]/40" />
                    </div>
                  </div>
                  <button type="submit" disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#2C2C2C] text-white font-black tracking-[0.2em] uppercase text-xs rounded-2xl hover:bg-[#6B5B4B] transition-all disabled:opacity-60">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <><span>Send Reset Link</span><ArrowRight size={15} /></>}
                  </button>
                </form>

                <p className="text-center text-sm text-[#6B5B4B] mt-5">
                  Remember your password?{' '}
                  <Link to="/login" className="text-[#2C2C2C] font-black hover:text-[#6B5B4B] transition-colors">Sign in</Link>
                </p>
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
