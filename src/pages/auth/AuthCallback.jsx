import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function completeVerification() {
      const next = searchParams.get('next') || '/account';
      const code = searchParams.get('code');

      if (!supabase) {
        setError('Supabase is not configured.');
        return;
      }

      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          if (active) setError(exchangeError.message);
          return;
        }
      } else {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          setError('The verification link is invalid or has expired.');
          return;
        }
      }

      if (active) {
        window.setTimeout(() => navigate(next, { replace: true }), 800);
      }
    }

    completeVerification();
    return () => {
      active = false;
    };
  }, [navigate, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F2EC] px-6">
      <div className="w-full max-w-md rounded-3xl border border-white/60 bg-white/80 p-10 text-center shadow-xl backdrop-blur-xl">
        {error ? (
          <>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <AlertCircle size={32} className="text-red-500" />
            </div>
            <h1 className="mb-3 text-2xl font-black uppercase tracking-wide text-[#2C2C2C]">Verification Failed</h1>
            <p className="mb-6 text-sm leading-relaxed text-[#6B5B4B]">{error}</p>
            <Link
              to="/login"
              className="block w-full rounded-2xl bg-[#2C2C2C] py-3.5 text-xs font-black uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#6B5B4B]"
            >
              Go to Sign In
            </Link>
          </>
        ) : (
          <>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#4D7C5A]/10">
              <CheckCircle size={32} className="text-[#4D7C5A]" />
            </div>
            <h1 className="mb-3 text-2xl font-black uppercase tracking-wide text-[#2C2C2C]">Email Verified</h1>
            <p className="mb-6 text-sm leading-relaxed text-[#6B5B4B]">
              Your account is confirmed. We are completing your sign in.
            </p>
            <Loader2 size={22} className="mx-auto animate-spin text-[#8B7355]" />
          </>
        )}
      </div>
    </div>
  );
}
