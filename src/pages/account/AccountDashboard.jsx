import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart, MapPin, User, ArrowRight, Package, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { formatCurrency } from '../../lib/currency';

export default function AccountDashboard() {
  const { user, profile } = useAuth();
  const [orders, setOrders] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    if (!isSupabaseConfigured || !user) return;
    supabase.from('orders').select('id,status,total,created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3)
      .then(({ data }) => setOrders(data ?? []));
    supabase.from('wishlist_items').select('id', { count: 'exact', head: true }).eq('user_id', user.id)
      .then(({ count }) => setWishlistCount(count ?? 0));
  }, [user]);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Member';
  const memberSince = user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—';

  const stats = [
    { label: 'Total Orders', value: orders.length, icon: ShoppingBag, to: '/account/orders' },
    { label: 'Wishlist Items', value: wishlistCount, icon: Heart, to: '/account/wishlist' },
    { label: 'Member Since', value: memberSince, icon: Clock, to: '/account/profile' },
  ];

  const quickLinks = [
    { label: 'Order History',    desc: 'Track and manage your orders',      icon: Package,    to: '/account/orders' },
    { label: 'Saved Addresses',  desc: 'Manage your delivery addresses',     icon: MapPin,     to: '/account/addresses' },
    { label: 'Profile Settings', desc: 'Update your personal information',   icon: User,       to: '/account/profile' },
    { label: 'Wishlist',         desc: 'View your saved items',              icon: Heart,      to: '/account/wishlist' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-[#5C4B3C] to-[#2C2C2C] rounded-2xl p-6 text-white">
        <p className="text-[#C2A878] text-xs tracking-widest uppercase mb-1">Welcome back</p>
        <h2 className="font-display text-2xl font-bold">{displayName}</h2>
        <p className="text-white/60 text-sm mt-1">{user?.email}</p>
        {!user?.email_confirmed_at && (
          <div className="mt-3 bg-yellow-500/20 border border-yellow-500/30 rounded-lg px-3 py-2 text-yellow-200 text-xs">
            ⚠ Please verify your email address to unlock all features.
          </div>
        )}
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, to }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Link to={to} className="flex items-center gap-4 bg-white rounded-2xl p-5 border border-[#C2A878]/20 shadow-sm hover:shadow-md hover:border-[#C2A878]/50 transition-all group">
              <div className="w-11 h-11 bg-[#5C4B3C]/10 rounded-full flex items-center justify-center group-hover:bg-[#5C4B3C] transition-colors">
                <Icon size={18} className="text-[#5C4B3C] group-hover:text-white transition-colors" />
              </div>
              <div>
                <p className="font-bold text-[#2C2C2C] text-lg leading-none">{value}</p>
                <p className="text-xs text-[#8B7355] mt-0.5">{label}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#C2A878]/10">
          <h3 className="font-semibold text-[#2C2C2C]">Recent Orders</h3>
          <Link to="/account/orders" className="text-xs text-[#C2A878] hover:text-[#5C4B3C] flex items-center gap-1 transition-colors">
            View all <ArrowRight size={12} />
          </Link>
        </div>
        {orders.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <ShoppingBag size={32} className="text-[#C2A878] mx-auto mb-3" />
            <p className="text-[#8B7355] text-sm">No orders yet</p>
            <Link to="/shop" className="mt-3 inline-block text-xs text-[#5C4B3C] font-semibold hover:underline">Start shopping →</Link>
          </div>
        ) : (
          <div className="divide-y divide-[#C2A878]/10">
            {orders.map(order => (
              <div key={order.id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="text-sm font-semibold text-[#2C2C2C]">#{order.id.slice(0,8).toUpperCase()}</p>
                  <p className="text-xs text-[#8B7355]">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#5C4B3C]">{formatCurrency(order.total)}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide ${
                    order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                    order.status === 'shipped'   ? 'bg-blue-100 text-blue-700' :
                    order.status === 'processing'? 'bg-yellow-100 text-yellow-700' :
                    'bg-[#C2A878]/20 text-[#8B7355]'}`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick links grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {quickLinks.map(({ label, desc, icon: Icon, to }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.07 }}>
            <Link to={to}
              className="flex items-center gap-4 bg-white rounded-2xl p-5 border border-[#C2A878]/20 shadow-sm hover:shadow-md hover:border-[#C2A878]/50 transition-all group">
              <div className="w-10 h-10 bg-[#F5F1EA] rounded-xl flex items-center justify-center group-hover:bg-[#5C4B3C] transition-colors">
                <Icon size={18} className="text-[#5C4B3C] group-hover:text-white transition-colors" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#2C2C2C]">{label}</p>
                <p className="text-xs text-[#8B7355] truncate">{desc}</p>
              </div>
              <ArrowRight size={14} className="text-[#C2A878] group-hover:text-[#5C4B3C] transition-colors" />
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
