import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import logo from '../../assets/4K HD Image Enhancement (1)-Photoroom.png';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ?? '/account';

  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.message ?? 'Invalid email or password.');
    } finally {
      setLoading(false);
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
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full"
        >
          <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">Sign in</h1>
          <p className="mt-3 text-base leading-relaxed text-[#6E6E6E]">
            Welcome back to Above Apparel.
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

          <label className="mt-7 block text-sm font-medium" htmlFor="password">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPw ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              className="mt-3 w-full border-b border-[#B9B9B9] bg-transparent py-3 text-lg outline-none transition-colors placeholder:text-[#A3A3A3] focus:border-[#111] pr-10"
            />
            <button type="button" onClick={() => setShowPw(s => !s)}
              className="absolute right-0 top-1/2 translate-y-1 text-[#A3A3A3] hover:text-[#111] transition-colors">
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="mt-3 text-right">
            <Link to="/forgot-password" className="text-sm text-[#6E6E6E] hover:text-[#111] transition-colors">
              Forgot password?
            </Link>
          </div>

          {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-9 inline-flex items-center gap-3 bg-[#111] px-6 py-4 text-sm font-medium text-white transition-colors hover:bg-[#333] disabled:opacity-60"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <>Sign in <ArrowRight size={18} /></>}
          </button>

          <p className="mt-8 text-sm text-[#6E6E6E]">
            Don&apos;t have an account?{' '}
            <Link to="/register" state={{ from }} className="font-medium text-[#111] hover:underline">Create one</Link>
          </p>
        </motion.form>
      </section>
    </main>
  );
}
