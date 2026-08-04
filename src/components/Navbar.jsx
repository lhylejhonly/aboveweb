import { useState, useEffect, useRef } from 'react';

import logo from '../assets/4K HD Image Enhancement (1)-Photoroom.png';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, Menu, X, Search, LogOut, LayoutDashboard, ChevronDown, Loader2, UserRound } from 'lucide-react';


import { useCart } from '../context/useCart';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { label: 'Home',     path: '/' },
  { label: 'Shop',     path: '/shop' },
];

export default function Navbar() {
  const [scrolled, setScrolled]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { cartCount, setCartOpen } = useCart();
  const { isLoggedIn, user, profile, signOut, loading: authLoading } = useAuth();
  const { openAuthGate } = useAuthModal();
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    // On route change, close any open UI panels.
    // Note: scheduling via microtask avoids setState-in-effect cascade lint rule.
    queueMicrotask(() => {
      setMobileOpen(false);
      setUserMenuOpen(false);
    });
  }, [location]);



  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);


  const handleCartClick = () => {
    if (!isLoggedIn) { openAuthGate('/checkout'); return; }
    setCartOpen(true);
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() ?? 'A';

  return (
    <nav className={`sticky top-0 z-50 border-b border-[#e7e1da] bg-[#fcfbf9] transition-all duration-500 ${scrolled ? 'shadow-[0_4px_18px_rgba(32,29,27,0.05)]' : ''}`}>
      <div className="relative mx-auto max-w-none px-4 sm:px-6 lg:px-8">
        <div className="relative flex min-h-[72px] items-center text-[#201d1b]">

          {/* Left spacer (hamburger on mobile, empty on desktop) */}
          <div className="flex items-center justify-start md:hidden">
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-[#111] md:hidden">
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          {/* Center: Logo */}
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            whileHover={{ scale: 1.05 }}
            className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center"
          >
            <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center justify-center">
              <img src={logo} alt="Above Apparel" className="h-[72px] w-auto bg-transparent object-contain mix-blend-multiply sm:h-[80px] md:h-24" />
            </Link>
          </motion.div>

          {/* Right side: nav links + icons */}
          <div className="absolute right-0 top-1/2 flex -translate-y-1/2 items-center justify-end md:right-4 md:top-5 md:translate-y-0">
            <div className="mr-4 hidden items-center gap-5 border-r border-[#ddd6cd] pr-5 md:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-[11px] font-medium uppercase tracking-[0.2em] transition-colors hover:text-[#8d6545] ${location.pathname === link.path ? 'text-[#201d1b]' : 'text-[#746b63]'}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            {/* Icons */}
            <div className="flex items-center gap-1 sm:gap-2">
            {/* Cart */}
            <button onClick={handleCartClick} className="relative p-2 text-[#201d1b] transition-colors hover:text-[#8d6545]">
              <ShoppingBag size={18} strokeWidth={1.5} />
              {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#5C4B3C] text-white text-[10px] rounded-full flex items-center justify-center">{cartCount}</span>}
            </button>

            {/* Auth */}
            {authLoading ? (
              <div className="p-2"><Loader2 size={16} className="animate-spin text-[#8B7355]" /></div>
            ) : isLoggedIn ? (
              <div className="relative" ref={dropdownRef}>
                <button onClick={() => setUserMenuOpen(s => !s)}
                  className="flex items-center gap-1.5 p-1.5 rounded-full hover:bg-[#F5F1EA] transition-colors">
                  <div className="w-7 h-7 rounded-full bg-[#5C4B3C] flex items-center justify-center text-white text-[11px] font-bold">
                    {initials}
                  </div>
                  <ChevronDown size={12} className={`text-[#8B7355] transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-[#C2A878]/20 overflow-hidden">
                      <div className="px-4 py-3 border-b border-[#C2A878]/10 bg-[#F5F1EA]/50">
                        <p className="text-xs font-semibold text-[#2C2C2C] truncate">{profile?.full_name || user?.email?.split('@')[0]}</p>
                        <p className="text-[11px] text-[#8B7355] truncate">{user?.email}</p>
                      </div>
                      <div className="py-1">
                        <Link to="/account" className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#2C2C2C] hover:bg-[#F5F1EA] transition-colors">
                          <LayoutDashboard size={14} className="text-[#8B7355]" /> My Account
                        </Link>
                        <Link to="/account/orders" className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#2C2C2C] hover:bg-[#F5F1EA] transition-colors">
                          <ShoppingBag size={14} className="text-[#8B7355]" /> Orders
                        </Link>
                        <Link to="/account/wishlist" className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#2C2C2C] hover:bg-[#F5F1EA] transition-colors">
                          <Heart size={14} className="text-[#8B7355]" /> Wishlist
                        </Link>
                        {profile?.role === 'admin' && (
                          <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-[#5C4B3C] font-semibold hover:bg-[#F5F1EA] transition-colors border-t border-[#C2A878]/10">
                            <LayoutDashboard size={14} /> Admin Panel
                          </Link>
                        )}
                        <button onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors border-t border-[#C2A878]/10">
                          <LogOut size={14} /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" aria-label="Sign in or register"
                className="p-2 text-[#201d1b] transition-colors hover:text-[#8d6545]">
                <UserRound size={20} strokeWidth={1.6} />
              </Link>
            )}

              <Link to="/shop" aria-label="Search products" className="hidden p-2 text-[#201d1b] transition-colors hover:text-[#8d6545] md:block">
                <Search size={23} strokeWidth={1.5} />
              </Link>

            </div>
          </div>
        </div>

      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#f8f6f1] border-t border-[#dfd8cf] overflow-hidden">
            <div className="px-6 py-4 flex flex-col gap-1">
              {navLinks.map(l => (
                <Link key={l.path} to={l.path}
                  className={`py-2.5 border-b border-[#ECE8DF] text-sm font-semibold uppercase tracking-widest ${location.pathname === l.path ? 'text-[#111]' : 'text-[#575757]'}`}>
                  {l.label}
                </Link>
              ))}
              {!isLoggedIn ? (
                <div className="pt-3">
                  <Link to="/login" className="block w-full text-center py-2.5 bg-[#5C4B3C] text-white text-sm font-semibold rounded-full">Sign in with email</Link>
                </div>
              ) : (
                <div className="flex gap-3 pt-3">
                  <Link to="/account" className="flex-1 text-center py-2.5 border border-[#5C4B3C] text-[#5C4B3C] text-sm font-semibold rounded-full">My Account</Link>
                  <button onClick={handleLogout} className="flex-1 text-center py-2.5 bg-red-500 text-white text-sm font-semibold rounded-full">Sign Out</button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
