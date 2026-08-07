import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import logo from '../../assets/4K HD Image Enhancement (1)-Photoroom.png';
import { useAuth } from '../../context/AuthContext';

const CODE_LENGTH = 6;

export default function Login() {
  const { sendOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/account';
  const inputRefs = useRef([]);

  const [email, setEmail]   = useState('');
  const [step, setStep]     = useState('email'); // 'email' | 'otp'
  const [code, setCode]     = useState(Array(CODE_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await sendOtp({ email: email.trim() });
      setStep('otp');
      requestAnimationFrame(() => inputRefs.current[0]?.focus());
    } catch (err) {
      setError(err?.message ?? 'Could not send code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const submitCode = async (token) => {
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      await verifyOtp({ email: email.trim(), token });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.message ?? 'Invalid or expired code.');
      setCode(Array(CODE_LENGTH).fill(''));
      requestAnimationFrame(() => inputRefs.current[0]?.focus());
    } finally {
      setLoading(false);
    }
  };

  const fillCode = (startIndex, value) => {
    const digits = value.replace(/\D/g, '').slice(0, CODE_LENGTH - startIndex).split('');
    if (!digits.length) return;
    const next = [...code];
    digits.forEach((d, i) => { next[startIndex + i] = d; });
    setCode(next);
    const nextIndex = Math.min(startIndex + digits.length, CODE_LENGTH - 1);
    inputRefs.current[nextIndex]?.focus();
    const full = next.join('');
    if (full.length === CODE_LENGTH) void submitCode(full);
  };

  const handleCodeChange = (index, e) => {
    if (!e.target.value) {
      const next = [...code]; next[index] = ''; setCode(next); return;
    }
    fillCode(index, e.target.value);
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <main className="min-h-screen bg-white px-6 py-8 text-[#111] sm:px-10">
      <header className="flex justify-center">
        <Link to="/" aria-label="Back to Above Apparel">
          <img src={logo} alt="Above Apparel" className="h-16 w-auto object-contain sm:h-20" />
        </Link>
      </header>

      <section className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-[500px] items-center">
        <AnimatePresence mode="wait">

          {step === 'email' ? (
            <motion.form
              key="email"
              onSubmit={handleSendOtp}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="w-full"
            >
              <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">Sign in or create an account</h1>
              <p className="mt-3 text-base leading-relaxed text-[#6E6E6E]">
                Enter your email and we&apos;ll send you a verification code.
              </p>

              <label className="mt-10 block text-sm font-medium" htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-3 w-full border-b border-[#B9B9B9] bg-transparent py-3 text-lg outline-none transition-colors placeholder:text-[#A3A3A3] focus:border-[#111]"
              />

              {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="mt-9 inline-flex items-center gap-3 bg-[#111] px-6 py-4 text-sm font-medium text-white transition-colors hover:bg-[#333] disabled:opacity-60"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <>Continue <ArrowRight size={18} /></>}
              </button>
            </motion.form>

          ) : (
            <motion.div
              key="otp"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="w-full"
            >
              <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">Check your email</h1>
              <div className="mt-3 flex items-center gap-3 text-base">
                <span className="truncate text-[#6E6E6E]">Code sent to {email}</span>
                <button
                  type="button"
                  onClick={() => { setStep('email'); setError(''); setCode(Array(CODE_LENGTH).fill('')); }}
                  className="shrink-0 font-medium text-[#111] underline-offset-4 hover:underline"
                >
                  Change
                </button>
              </div>

              <div className="mt-9 flex gap-2 sm:gap-3">
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => { inputRefs.current[index] = el; }}
                    value={digit}
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    aria-label={`Verification code digit ${index + 1}`}
                    disabled={loading}
                    onChange={(e) => handleCodeChange(index, e)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={(e) => { e.preventDefault(); fillCode(index, e.clipboardData.getData('text')); }}
                    className="h-20 min-w-0 flex-1 rounded-[18px] border border-[#D9D9D9] bg-white text-center text-3xl outline-none transition-colors focus:border-[#111] focus:ring-1 focus:ring-[#111] disabled:bg-[#F5F5F5] sm:h-28 sm:text-4xl"
                  />
                ))}
              </div>

              {loading && (
                <div className="mt-5 flex items-center gap-2 text-sm text-[#6E6E6E]">
                  <Loader2 size={16} className="animate-spin" /> Verifying…
                </div>
              )}
              {error && <p className="mt-5 text-sm text-red-600" role="alert">{error}</p>}

              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                className="mt-8 text-sm text-[#555] underline underline-offset-4 hover:text-[#111] disabled:opacity-60"
              >
                Resend code
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </section>
    </main>
  );
}
