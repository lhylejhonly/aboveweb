import { useState, useEffect } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '../components/PageTransition';
import { 
  LayoutDashboard, ShoppingBag, Package, ShoppingCart, Users, Star,
  Tag, BarChart2, FileText, Grid, Truck, CreditCard, Settings,
  UserCog, Bell, LogOut, Menu, X, Sun, Moon, Search, Plus,
  ChevronRight, MessageSquare, Layers, Palette,
} from 'lucide-react';

import { supabase } from '../lib/supabaseClient';
import { useAdminStore } from '../store/adminStore';

const NAV = [
  { label: 'Dashboard',        icon: LayoutDashboard, to: '/admin' },
  { label: 'Products',         icon: ShoppingBag,     to: '/admin/products' },
  { label: 'Inventory',        icon: Package,         to: '/admin/inventory' },
  { label: 'Orders',           icon: ShoppingCart,    to: '/admin/orders' },
  { label: 'Messages',         icon: MessageSquare,   to: '/admin/messages' },
  { label: 'Customers',        icon: Users,           to: '/admin/customers' },
  { label: 'Reviews',          icon: Star,            to: '/admin/reviews' },
  { label: 'Discounts',        icon: Tag,             to: '/admin/discounts' },
  { label: 'Analytics',        icon: BarChart2,       to: '/admin/analytics' },
  { label: 'Content',          icon: FileText,        to: '/admin/content' },
  { label: 'Collections',      icon: Layers,          to: '/admin/collections' },
  { label: 'Categories',       icon: Grid,            to: '/admin/categories' },
  { label: 'Brand Assets',     icon: Palette,         to: '/admin/brand-assets' },
  { label: 'Shipping',         icon: Truck,           to: '/admin/shipping' },
  { label: 'Payments',         icon: CreditCard,      to: '/admin/payments' },
  { label: 'Settings',         icon: Settings,        to: '/admin/settings' },
  { label: 'Admin Accounts',   icon: UserCog,         to: '/admin/accounts' },
  { label: 'Notifications',    icon: Bell,            to: '/admin/notifications' },
];

function SidebarLink({ item, collapsed, onClick, badge }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === '/admin'}
      onClick={onClick}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200
        ${isActive
          ? 'bg-[#6B5B4B] text-white shadow-sm'
          : 'text-[#6B5B4B] hover:bg-[#6B5B4B]/10 hover:text-[#2C2C2C] dark:text-[#B89F7A] dark:hover:bg-white/10 dark:hover:text-white'
        }`
      }
    >
      <span className="relative shrink-0">
        <Icon size={18} />
        {badge > 0 && collapsed && (
          <span className="absolute -right-1.5 -top-1.5 h-4 w-4 rounded-full bg-[#C45A5A] text-white text-[10px] font-bold flex items-center justify-center">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </span>
      {!collapsed && <span className="truncate flex-1">{item.label}</span>}
      {!collapsed && badge > 0 && (
        <span className="ml-auto shrink-0 rounded-full bg-[#C45A5A] px-1.5 py-0.5 text-[10px] font-bold text-white leading-none">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
      {collapsed && (
        <span className="pointer-events-none absolute left-16 z-50 hidden whitespace-nowrap rounded-lg bg-[#2C2C2C] px-3 py-1.5 text-xs text-white shadow-lg group-hover:block">
          {item.label}
        </span>
      )}
    </NavLink>
  );
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const { sidebarOpen, darkMode, toggleSidebar, toggleDarkMode, setSidebarOpen } = useAdminStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      const { count } = await supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending');
      setPendingCount(count ?? 0);
    };
    fetch();
    const ch = supabase?.channel('layout-orders-badge')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, fetch)
      .subscribe();
    return () => ch?.unsubscribe();
  }, []);

  useEffect(() => {
    const fetch = async () => {
      const { count } = await supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'new');
      setUnreadMessages(count ?? 0);
    };
    fetch();
    const ch = supabase?.channel('layout-messages-badge')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contact_messages' }, fetch)
      .subscribe();
    return () => ch?.unsubscribe();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    darkMode ? root.classList.add('dark') : root.classList.remove('dark');
  }, [darkMode]);

  useEffect(() => {
    const handle = () => { if (window.innerWidth < 1024) setSidebarOpen(false); else setSidebarOpen(true); };
    handle();
    window.addEventListener('resize', handle);
    return () => window.removeEventListener('resize', handle);
  }, [setSidebarOpen]);

  const signOut = async () => {
    await supabase?.auth.signOut();
    navigate('/admin/login');
  };

  const onLinkClick = () => {
    if (window.innerWidth < 1024) setMobileOpen(false);
  };

  const SidebarContentEl = ({ onLinkClick: onNavClick }) => (
    <>
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 ${sidebarOpen ? '' : 'justify-center'}`}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#6B5B4B] text-white font-bold text-sm">AA</div>
        {sidebarOpen && (
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2C2C2C] dark:text-white leading-tight">Above Apparel</p>
            <p className="text-[10px] uppercase tracking-widest text-[#B89F7A]">Admin Panel</p>
          </div>
        )}
      </div>

      <div className="mx-3 mb-3 h-px bg-[#B89F7A]/20" />

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4 relative">
        {NAV.map((item) => (
          <SidebarLink
            key={item.to}
            item={item}
            collapsed={!sidebarOpen}
            onClick={onNavClick}
            badge={
              item.to === '/admin/orders' ? pendingCount :
              item.to === '/admin/messages' ? unreadMessages : 0
            }
          />
        ))}
      </nav>

      <div className="mx-3 h-px bg-[#B89F7A]/20" />

      {/* Bottom actions */}
      <div className="p-3 space-y-0.5">
        <Link
          to="/"
          onClick={onNavClick}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#6B5B4B] hover:bg-[#6B5B4B]/10 dark:text-[#B89F7A] dark:hover:bg-white/10"
        >
          <ShoppingBag size={18} className="shrink-0" />
          {sidebarOpen && <span>View Store</span>}
        </Link>
        <button
          onClick={signOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#C45A5A] hover:bg-red-50 dark:hover:bg-red-900/20"
        >
          <LogOut size={18} className="shrink-0" />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#F5F2EC] dark:bg-[#1a1814]">
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 240 : 64 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col shrink-0 bg-white dark:bg-[#1e1c18] border-r border-[#B89F7A]/20 overflow-hidden"
      >
        <SidebarContentEl onLinkClick={onLinkClick} />

      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed left-0 top-0 z-50 flex h-full w-64 flex-col bg-white dark:bg-[#1e1c18] shadow-2xl lg:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 rounded-full p-1.5 text-[#6B5B4B] hover:bg-[#F5F2EC]"
              >
                <X size={18} />
              </button>
              <SidebarContentEl onLinkClick={() => setMobileOpen(false)} />
            </motion.aside>

          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-[#B89F7A]/20 bg-white/80 dark:bg-[#1e1c18]/80 backdrop-blur-md px-4 sm:px-6">
          {/* Toggle sidebar / mobile menu */}
          <button
            onClick={() => { if (window.innerWidth >= 1024) toggleSidebar(); else setMobileOpen(true); }}
            className="rounded-xl p-2 text-[#6B5B4B] hover:bg-[#F5F2EC] dark:hover:bg-white/10"
          >
            <Menu size={20} />
          </button>

          {/* Search */}
          <div className="hidden sm:flex flex-1 max-w-sm">
            <div className="relative w-full">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
              <input
                placeholder="Search products, orders…"
                className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] dark:bg-[#2a2720] py-2 pl-9 pr-4 text-sm outline-none focus:border-[#6B5B4B] dark:text-white dark:placeholder-[#B89F7A]"
              />
            </div>
          </div>

          <div className="flex-1" />

          {/* Mobile search toggle */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="sm:hidden rounded-xl p-2 text-[#6B5B4B] hover:bg-[#F5F2EC]"
          >
            <Search size={20} />
          </button>

          {/* Quick Add */}
          <Link
            to="/admin/products"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#2C2C2C] transition-colors"
          >
            <Plus size={14} /> Add Product
          </Link>

          {/* Notifications */}
          <NavLink
            to="/admin/notifications"
            className="relative rounded-xl p-2 text-[#6B5B4B] hover:bg-[#F5F2EC] dark:hover:bg-white/10"
          >
            <Bell size={20} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#C45A5A]" />
          </NavLink>

          {/* Messages */}
          <NavLink
            to="/admin/messages"
            className="relative rounded-xl p-2 text-[#6B5B4B] hover:bg-[#F5F2EC] dark:hover:bg-white/10"
          >
            <MessageSquare size={20} />
            {unreadMessages > 0 && (
              <span className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full bg-[#C45A5A] text-white text-[9px] font-bold flex items-center justify-center">
                {unreadMessages > 9 ? '9+' : unreadMessages}
              </span>
            )}
          </NavLink>

          {/* Dark mode */}
          <button
            onClick={toggleDarkMode}
            className="rounded-xl p-2 text-[#6B5B4B] hover:bg-[#F5F2EC] dark:text-[#B89F7A] dark:hover:bg-white/10"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Profile */}
          <div className="flex items-center gap-2 cursor-pointer group relative">
            <div className="h-8 w-8 rounded-full bg-[#6B5B4B] text-white text-xs font-bold flex items-center justify-center">AA</div>
            <ChevronRight size={14} className="text-[#B89F7A] rotate-90 hidden sm:block" />
          </div>
        </header>

        {/* Mobile search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: 56, opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="sm:hidden border-b border-[#B89F7A]/20 bg-white dark:bg-[#1e1c18] overflow-hidden"
            >
              <div className="relative mx-4 my-3">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
                <input
                  autoFocus
                  placeholder="Search…"
                  className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] py-2 pl-9 pr-4 text-sm outline-none focus:border-[#6B5B4B]"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <PageTransition>
            <Outlet />
          </PageTransition>
          <p className="mt-8 text-center text-[10px] italic font-display text-[#B89F7A]/40 select-none">by Lyle Pelayo</p>
        </main>
      </div>
    </div>
  );
}
