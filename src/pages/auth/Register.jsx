import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../../assets/4K HD Image Enhancement (1)-Photoroom.png';
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight, Loader2, Check, Calendar, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const CODE_LENGTH = 6;

function PasswordStrength({ password }) {
  const checks = [
    { label: '8+ chars',   pass: password.length >= 8 },
    { label: 'Uppercase',  pass: /[A-Z]/.test(password) },
    { label: 'Number',     pass: /[0-9]/.test(password) },
    { label: 'Special',    pass: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.pass).length;
  const bar   = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-[#4D7C5A]'];
  const lbl   = ['Weak', 'Fair', 'Good', 'Strong'];
  if (!password) return null;
  return (
    <div className="mt-2 space-y-2">
      <div className="flex gap-1">
        {[0,1,2,3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < score ? bar[score-1] : 'bg-[#2C2C2C]/10'}`} />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-[#6B5B4B]">Strength: <span className="font-bold">{lbl[score-1] ?? 'Too short'}</span></span>
        <div className="flex gap-2">
          {checks.map(c => (
            <span key={c.label} className={`flex items-center gap-0.5 text-[9px] font-semibold ${c.pass ? 'text-[#4D7C5A]' : 'text-[#6B5B4B]/50'}`}>
              <Check size={9} />{c.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const inputCls = "w-full pl-11 pr-4 py-3 bg-[#F5F2EC] border border-[#2C2C2C]/10 rounded-xl text-sm outline-none focus:border-[#6B5B4B] focus:ring-2 focus:ring-[#6B5B4B]/15 transition-all placeholder:text-[#6B5B4B]/40";

export default function Register() {
  const { signUp, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/account';
  const inputRefs = useRef([]);

  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirm: '', dob: '', gender: '' });
  const [showPw, setShowPw]   = useState(false);
  const [showCf, setShowCf]   = useState(false);
  const [terms, setTerms]     = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [step, setStep]       = useState('form'); // 'form' | 'otp'
  const [otp, setOtp]         = useState(Array(CODE_LENGTH).fill(''));

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (!terms || !privacy) { setError('Please accept the Terms & Conditions and Privacy Policy.'); return; }
    setLoading(true);
    try {
      await signUp({ email: form.email, password: form.password, firstName: form.firstName, lastName: form.lastName, phone: form.phone });
      setStep('otp');
      requestAnimationFrame(() => inputRefs.current[0]?.focus());
    } catch (err) {
      setError(err.message ?? 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  const fillOtp = (startIndex, value) => {
    const digits = value.replace(/\D/g, '').slice(0, CODE_LENGTH - startIndex).split('');
    if (!digits.length) return;
    const next = [...otp];
    digits.forEach((d, i) => { next[startIndex + i] = d; });
    setOtp(next);
    const nextIndex = Math.min(startIndex + digits.length, CODE_LENGTH - 1);
    inputRefs.current[nextIndex]?.focus();
    const full = next.join('');
    if (full.length === CODE_LENGTH) void submitOtp(full);
  };

  const handleOtpChange = (index, e) => {
    if (!e.target.value) {
      const next = [...otp]; next[index] = ''; setOtp(next); return;
    }
    fillOtp(index, e.target.value);
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      e.preventDefault(); inputRefs.current[index - 1]?.focus();
    }
  };

  const submitOtp = async (token) => {
    if (loading) return;
    setError(''); setLoading(true);
    try {
      await verifyOtp({ email: form.email, token });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message ?? 'Invalid or expired code.');
      setOtp(Array(CODE_LENGTH).fill(''));
      requestAnimationFrame(() => inputRefs.current[0]?.focus());
    } finally { setLoading(false); }
  };

  if (step === 'otp') return (
    <div className="min-h-screen bg-[#F5F2EC] flex items-center justify-center px-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 backdrop-blur-xl border border-white/60 rounded-3xl shadow-xl p-10 max-w-md w-full">
        <h2 className="text-2xl font-black text-[#2C2C2C] uppercase tracking-wide mb-2">Verify your email</h2>
        <p className="text-[#6B5B4B] text-sm leading-relaxed mb-8">
          We sent a 6-digit code to <strong className="text-[#2C2C2C]">{form.email}</strong>. Enter it below.
        </p>
        <div className="flex gap-2">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => { inputRefs.current[index] = el; }}
              value={digit}
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              aria-label={`Code digit ${index + 1}`}
              disabled={loading}
              onChange={(e) => handleOtpChange(index, e)}
              onKeyDown={(e) => handleOtpKeyDown(index, e)}
              onPaste={(e) => { e.preventDefault(); fillOtp(index, e.clipboardData.getData('text')); }}
              className="h-16 min-w-0 flex-1 rounded-2xl border border-[#2C2C2C]/15 bg-white text-center text-2xl outline-none transition-colors focus:border-[#2C2C2C] focus:ring-2 focus:ring-[#2C2C2C]/10 disabled:bg-[#F5F2EC]"
            />
          ))}
        </div>
        {loading && <p className="mt-4 flex items-center gap-2 text-sm text-[#6B5B4B]"><Loader2 size={15} className="animate-spin" /> Verifying…</p>}
        {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}
        <button type="button" onClick={() => setStep('form')} className="mt-6 text-sm text-[#6B5B4B] underline underline-offset-4 hover:text-[#2C2C2C]">
          ← Back
        </button>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F2EC]">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=85"
          alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#2C2C2C]/88 via-[#2C2C2C]/55 to-transparent" />
        <div className="relative z-10 flex flex-col h-full p-12">
          <Link to="/"><img src={logo} alt="Above Apparel" className="h-32 w-auto" /></Link>
          <div className="flex-1 flex flex-col justify-end pb-6">
            <h2 className="text-4xl font-black text-white uppercase leading-[1.05] mb-3">Join the<br />Above<br />community.</h2>
            <p className="text-white/60 text-sm max-w-xs leading-relaxed">Get early access to drops, exclusive member pricing, and free shipping on your first order.</p>
            <div className="flex gap-6 mt-8">
              {[['Free Shipping','First order'],['Early Access','New drops'],['Member Deals','Year-round']].map(([t,s]) => (
                <div key={t}>
                  <p className="text-xs font-black text-[#B89F7A] uppercase tracking-wide">{t}</p>
                  <p className="text-[10px] text-white/50 mt-0.5">{s}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Form */}
      <div className="w-full lg:w-7/12 flex items-start justify-center px-6 py-12 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}
          className="w-full max-w-lg">

          <div className="lg:hidden text-center mb-10">
            <Link to="/"><img src={logo} alt="Above Apparel" className="h-40 w-auto mx-auto" /></Link>
          </div>

          <div className="bg-white/80 backdrop-blur-xl border border-white/60 rounded-3xl shadow-xl shadow-[#2C2C2C]/8 p-8">
            <div className="mb-7">
              <h1 className="text-2xl font-black text-[#2C2C2C] uppercase tracking-wide">Create Account</h1>
              <p className="text-[#6B5B4B] text-sm mt-1">Join Above Apparel and elevate your style.</p>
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
              {/* Name row */}
              <div className="grid grid-cols-2 gap-3">
                {[['firstName','First Name'],['lastName','Last Name']].map(([k, lbl]) => (
                  <div key={k}>
                    <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">{lbl}</label>
                    <div className="relative">
                      <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
                      <input type="text" value={form[k]} onChange={set(k)} required placeholder={lbl}
                        className="w-full pl-9 pr-3 py-3 bg-[#F5F2EC] border border-[#2C2C2C]/10 rounded-xl text-sm outline-none focus:border-[#6B5B4B] focus:ring-2 focus:ring-[#6B5B4B]/15 transition-all placeholder:text-[#6B5B4B]/40" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Email */}
              <div>
                <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">Email Address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
                  <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" placeholder="you@example.com"
                    className={inputCls} />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">
                  Phone <span className="normal-case tracking-normal font-normal text-[#6B5B4B]/60">(optional)</span>
                </label>
                <div className="relative">
                  <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
                  <input type="tel" value={form.phone} onChange={set('phone')} placeholder="+1 (555) 000-0000"
                    className={inputCls} />
                </div>
              </div>

              {/* DOB + Gender */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">
                    Date of Birth <span className="normal-case tracking-normal font-normal text-[#6B5B4B]/60">(opt)</span>
                  </label>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
                    <input type="date" value={form.dob} onChange={set('dob')}
                      className="w-full pl-9 pr-3 py-3 bg-[#F5F2EC] border border-[#2C2C2C]/10 rounded-xl text-sm outline-none focus:border-[#6B5B4B] focus:ring-2 focus:ring-[#6B5B4B]/15 transition-all text-[#2C2C2C]" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">
                    Gender <span className="normal-case tracking-normal font-normal text-[#6B5B4B]/60">(opt)</span>
                  </label>
                  <div className="relative">
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B89F7A] pointer-events-none" />
                    <select value={form.gender} onChange={set('gender')}
                      className="w-full px-3 pr-8 py-3 bg-[#F5F2EC] border border-[#2C2C2C]/10 rounded-xl text-sm outline-none focus:border-[#6B5B4B] focus:ring-2 focus:ring-[#6B5B4B]/15 transition-all appearance-none text-[#2C2C2C]">
                      <option value="">Prefer not to say</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="non-binary">Non-binary</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
                  <input type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')} required autoComplete="new-password"
                    placeholder="Create a strong password" className={inputCls} />
                  <button type="button" onClick={() => setShowPw(s => !s)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#B89F7A] hover:text-[#6B5B4B] transition-colors">
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <PasswordStrength password={form.password} />
              </div>

              {/* Confirm */}
              <div>
                <label className="text-[10px] font-black tracking-[0.2em] uppercase text-[#6B5B4B] block mb-2">Confirm Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
                  <input type={showCf ? 'text' : 'password'} value={form.confirm} onChange={set('confirm')} required autoComplete="new-password"
                    placeholder="Repeat your password"
                    className={`w-full pl-11 pr-11 py-3 bg-[#F5F2EC] border rounded-xl text-sm outline-none focus:ring-2 transition-all placeholder:text-[#6B5B4B]/40 ${form.confirm && form.password !== form.confirm ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : 'border-[#2C2C2C]/10 focus:border-[#6B5B4B] focus:ring-[#6B5B4B]/15'}`} />
                  <button type="button" onClick={() => setShowCf(s => !s)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#B89F7A] hover:text-[#6B5B4B] transition-colors">
                    {showCf ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {form.confirm && form.password !== form.confirm && (
                  <p className="text-xs text-red-500 mt-1">Passwords don't match</p>
                )}
              </div>

              {/* Agreements */}
              <div className="space-y-3 pt-1">
                {[
                  { val: terms, set: setTerms, label: <>I agree to the <a href="#" className="text-[#2C2C2C] font-black hover:underline">Terms & Conditions</a></> },
                  { val: privacy, set: setPrivacy, label: <>I have read the <a href="#" className="text-[#2C2C2C] font-black hover:underline">Privacy Policy</a></> },
                ].map(({ val, set: setVal, label }, i) => (
                  <label key={i} className="flex items-start gap-3 cursor-pointer select-none">
                    <div onClick={() => setVal(v => !v)}
                      className={`w-5 h-5 mt-0.5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${val ? 'bg-[#2C2C2C] border-[#2C2C2C]' : 'border-[#B89F7A]/60 bg-white'}`}>
                      {val && <span className="text-white text-[10px] font-black">✓</span>}
                    </div>
                    <span className="text-sm text-[#6B5B4B] leading-relaxed">{label}</span>
                  </label>
                ))}
              </div>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#2C2C2C] text-white font-black tracking-[0.2em] uppercase text-xs rounded-2xl hover:bg-[#6B5B4B] transition-all disabled:opacity-60 mt-2">
                {loading ? <Loader2 size={16} className="animate-spin" /> : <><span>Create Account</span><ArrowRight size={15} /></>}
              </button>
            </form>

            <p className="text-center text-sm text-[#6B5B4B] mt-6">
              Already have an account?{' '}
              <Link to="/login" state={{ from }} className="text-[#2C2C2C] font-black hover:text-[#6B5B4B] transition-colors">Sign in</Link>
            </p>
          </div>

          <p className="text-center mt-5">
            <Link to="/" className="text-xs text-[#6B5B4B] hover:text-[#2C2C2C] transition-colors">← Back to store</Link>
          </p>
          <p className="text-center mt-3 text-[10px] italic font-display text-[#B89F7A]/50 select-none">by Lyle Pelayo</p>
        </motion.div>
      </div>
    </div>
  );
}
