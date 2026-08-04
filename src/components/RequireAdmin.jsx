import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';

export default function RequireAdmin() {
  const [status, setStatus] = useState('loading');
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  useEffect(() => {
    let mounted = true;

    async function checkAdmin() {
      if (!isSupabaseConfigured) {
        setStatus('unconfigured');
        return;
      }

      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (!mounted) return;
      if (userError || !userData.user) {
        setStatus('signed-out');
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userData.user.id)
        .single();

      if (!mounted) return;
      setStatus(!profileError && profile?.role === 'admin' ? 'admin' : 'forbidden');
    }

    checkAdmin();

    return () => {
      mounted = false;
    };
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#F5F1EA] flex items-center justify-center px-4">
        <p className="text-sm uppercase tracking-widest text-[#8B7355]">Checking admin access...</p>
      </div>
    );
  }

  if (status === 'unconfigured') {
    return <Navigate to="/admin/login" replace state={{ from: location, reason: 'unconfigured' }} />;
  }

  if (status === 'signed-out') {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (status === 'forbidden') {
    return (
      <div className="min-h-screen bg-[#F5F1EA] flex items-center justify-center px-4">
        <div className="max-w-md rounded-lg bg-white p-8 text-center shadow-sm border border-[#C2A878]/30">
          <h1 className="font-display text-3xl font-bold text-[#2C2C2C]">Admin access required</h1>
          <p className="mt-3 text-sm text-[#8B7355]">Your account is signed in, but it is not marked as an admin.</p>
          <div className="mt-6 flex flex-col gap-2">
            <Link to="/" className="w-full py-2.5 bg-[#2C2C2C] text-white text-sm font-semibold rounded-lg hover:bg-[#5C4B3C] transition-colors">
              ← Back to store
            </Link>
            <button onClick={handleSignOut} disabled={signingOut}
              className="w-full py-2.5 border border-[#C2A878]/40 text-[#8B7355] text-sm font-semibold rounded-lg hover:bg-[#F5F1EA] transition-colors disabled:opacity-60">
              {signingOut ? 'Signing out…' : 'Sign out and switch account'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
