import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

export default function RequireAuth() {
  const { isLoggedIn, loading } = useAuth();
  const location = useLocation();

  if (loading) return (
    <div className="min-h-screen bg-[#F5F1EA] flex items-center justify-center">
      <Loader2 size={24} className="animate-spin text-[#8B7355]" />
    </div>
  );

  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return <Outlet />;
}
