import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import logo from '../../assets/4K HD Image Enhancement (1)-Photoroom.png';
import { Lock, Mail, Eye, EyeOff, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';

export default function AdminLogin() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow]         = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const navigate  = useNavigate();
  const location  = useLocation();

  if (!isSupabaseConfigured && location.state?.reason !== 'unconfigured') {
    return <Navigate to="/admin/login" replace state={{ reason: 'unconfigured' }} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isSupabaseConfigured) {
      setError('Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file first.');
      return;
    }
    setLoading(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) { setError(signInError.message); setLoading(false); return; }

    // Verify admin role
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single();
    if (profile?.role !== 'admin') {
      await supabase.auth.signOut();
      setError('Access denied. This portal is for administrators only.');
      setLoading(false);
      return;
    }
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#111] flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1400&q=85"
          alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#111] via-[#111]/80 to-transparent" />
        <div className="relative z-10 flex flex-col h-full p-14">
          <img src={logo} alt="Above Apparel" className="h-32 w-auto" />
          <div className="flex-1 flex flex-col justify-end pb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#B89F7A]/20 rounded-2xl flex items-center justify-center">
                <ShieldCheck size={20} className="text-[#B89F7A]" />
              </div>
              <span className="text-xs font-black tracking-[0.2em] uppercase text-[#B89F7A]">Admin Portal</span>
            </div>
            <h2 className="text-4xl font-black text-white uppercase leading-[1.05] mb-3">
              Control<br />Center.
            </h2>
            <p className="text-white/40 text-sm max-w-xs leading-relaxed">
              Authorized personnel only. All access is logged and monitored.
            </p>
            <div className="flex gap-6 mt-10">
              {[['Products','Manage catalog'],['Orders','Track fulfillment'],['Analytics','View insights']].map(([t,s]) => (
                <div key={t}>
                  <p className="text-xs font-black text-[#B89F7A] uppercase tracking-wide">{t}</p>
                  <p className="text-[10px] text-white/30 mt-0.5">{s}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-14 bg-[#0A0A0A]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
          className="w-full max-w-md">

          <div className="lg:hidden text-center mb-10">
            <img src={logo} alt="Above Apparel" className="h-40 w-auto mx-auto" />
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
            <div className="flex items-center gap-3 mb-7">
              <div className="w-10 h-10 bg-[#B89F7A]/15 rounded-2xl flex items-center justify-center">
                <Lock size={18} className="text-[#B89F7A]" />
              </div>
              <div>
                <h1 className="text-xl font-black text-white uppercase tracking-wide">Admin Sign In</h1>
                <p className="text-white/40 text-xs mt-0.5">Restricted access — admin accounts only</p>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  className="mb-5 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-black tracking-[0.2em] uppercase text-white/40 block mb-2">Email Address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email"
                    placeholder="admin@above.com"
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-[#B89F7A]/50 focus:ring-2 focus:ring-[#B89F7A]/15 transition-all placeholder:text-white/20" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black tracking-[0.2em] uppercase text-white/40 block mb-2">Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                    placeholder="••••••••"
                    className="w-full pl-11 pr-11 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-[#B89F7A]/50 focus:ring-2 focus:ring-[#B89F7A]/15 transition-all placeholder:text-white/20" />
                  <button type="button" onClick={() => setShow(s => !s)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                    {show ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#B89F7A] text-[#111] font-black tracking-[0.2em] uppercase text-xs rounded-2xl hover:bg-white transition-all disabled:opacity-60 mt-2">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <><span>Access Admin</span><ArrowRight size={15} /></>}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-white/5 text-center">
              <p className="text-[10px] text-white/20 leading-relaxed">
                Unauthorized access attempts are logged.<br />
                By signing in you agree to our security policy.
              </p>
            </div>
          </div>

          <div className="text-center mt-6">
            <a href="/" className="text-xs text-white/30 hover:text-white/60 transition-colors">← Back to storefront</a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
