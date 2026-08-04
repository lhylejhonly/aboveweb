import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '../../components/PageTransition';
import {
  LayoutDashboard, ShoppingBag, MapPin, Heart, User, Lock,
  LogOut, Menu, X, ChevronRight, ChevronLeft, Loader2, CreditCard,
  Tag, Bell, Settings
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/account',              label: 'Dashboard',        icon: LayoutDashboard, end: true },
  { to: '/account/orders',       label: 'My Orders',        icon: ShoppingBag },
  { to: '/account/wishlist',     label: 'Wishlist',         icon: Heart },
  { to: '/account/addresses',    label: 'Saved Addresses',  icon: MapPin },
  { to: '/account/payments',     label: 'Payment Methods',  icon: CreditCard },
  { to: '/account/coupons',      label: 'Coupons',          icon: Tag },
  { to: '/account/notifications',label: 'Notifications',    icon: Bell },
  { to: '/account/profile',      label: 'Profile',          icon: User },
  { to: '/account/password',     label: 'Change Password',  icon: Lock },
  { to: '/account/settings',     label: 'Account Settings', icon: Settings },
];

function SidebarContent({
  initials,
  displayName,
  email,
  isAdmin,
  onLinkClick,
  onLogout,
  loggingOut,
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Profile header */}
      <div className="p-6 bg-gradient-to-br from-[#2C2C2C] to-[#6B5B4B]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#B89F7A] flex items-center justify-center text-white font-black text-lg flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-black text-white text-sm truncate">{displayName}</p>
            <p className="text-white/50 text-xs truncate">{email}</p>
            <span className="inline-block mt-1 text-[9px] bg-[#B89F7A]/25 text-[#B89F7A] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
              Member
            </span>
            {isAdmin && (
              <a href="/admin" className="inline-block mt-1 ml-1 text-[9px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold hover:bg-amber-500/40 transition-colors">
                Admin Panel ↗
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onLinkClick}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${isActive ? 'bg-[#2C2C2C] text-white shadow-sm' : 'text-[#6B5B4B] hover:bg-[#F5F2EC] hover:text-[#2C2C2C]'}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={15} className={isActive ? 'text-[#B89F7A]' : 'text-[#B89F7A]/70'} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight size={13} className="text-[#B89F7A]" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-[#B89F7A]/15">
        <button
          onClick={onLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-50 transition-all disabled:opacity-60"
        >
          {loggingOut ? <Loader2 size={15} className="animate-spin" /> : <LogOut size={15} />}
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default function AccountLayout() {
  const { user, profile, signOut, loading } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen]             = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => { if (!loading && !user) navigate('/login', { replace: true }); }, [user, loading, navigate]);

  const handleLogout = async () => {
    setLoggingOut(true);
    await signOut();
    navigate('/', { replace: true });
  };

  const isAdmin     = profile?.role === 'admin';
  const initials    = profile?.full_name ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) : user?.email?.[0]?.toUpperCase() ?? 'A';
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Member';

  if (loading) return (
    <div className="min-h-screen bg-[#F5F2EC] flex items-center justify-center">
      <Loader2 size={24} className="animate-spin text-[#B89F7A]" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F2EC]">
      {/* by Lyle Pelayo */}
      <div className="fixed bottom-3 right-4 z-50 text-[10px] italic font-display text-[#B89F7A]/50 pointer-events-none select-none">
        by Lyle Pelayo
      </div>

      {/* Header banner */}
      <div className="bg-[#2C2C2C] py-10 text-center relative">
        <a href="/" className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-[#B89F7A] hover:text-white text-xs font-semibold tracking-widest uppercase transition-colors">
          <ChevronLeft size={16} /> Back
        </a>
        <span className="text-[10px] tracking-[0.4em] uppercase text-[#B89F7A] font-black">Member Portal</span>
        <h1 className="text-3xl font-black text-white mt-1 uppercase tracking-wide">My Account</h1>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-[#B89F7A]/15 sticky top-24">
              <SidebarContent
                initials={initials}
                displayName={displayName}
                email={user?.email}
                isAdmin={isAdmin}
                onLinkClick={() => setOpen(false)}
                onLogout={handleLogout}
                loggingOut={loggingOut}
              />
            </div>
          </aside>

          {/* Mobile toggle */}
          <div className="lg:hidden mb-4">
            <button onClick={() => setOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#B89F7A]/20 rounded-xl text-sm font-black text-[#2C2C2C] shadow-sm uppercase tracking-wide">
              <Menu size={16} /> Account Menu
            </button>
          </div>

          {/* Mobile drawer */}
          <AnimatePresence>
            {open && (
              <>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
                <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'tween', duration: 0.25 }}
                  className="fixed left-0 top-0 bottom-0 z-50 w-72 bg-white shadow-2xl lg:hidden">
                  <button onClick={() => setOpen(false)} className="absolute top-4 right-4 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center z-10">
                    <X size={18} className="text-white" />
                  </button>
                  <SidebarContent
                    initials={initials}
                    displayName={displayName}
                    email={user?.email}
                    isAdmin={isAdmin}
                    onLinkClick={() => setOpen(false)}
                    onLogout={handleLogout}
                    loggingOut={loggingOut}
                  />
                </motion.div>
              </>
            )}
          </AnimatePresence>

          <main className="min-w-0">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </main>
        </div>
      </div>
    </div>
  );
}
