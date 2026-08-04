import { useState } from 'react';
import { Bell, ShoppingCart, Package, AlertTriangle, Star, UserPlus, CheckCheck } from 'lucide-react';
import { formatCurrency } from '../../lib/currency';

const ALL_NOTIFS = [
  { id: 1, type: 'order', icon: ShoppingCart, color: 'bg-[#6B5B4B]', title: 'New Order Received', message: `Order #A1B2C3 placed by Marcus T. — ${formatCurrency(148)}`, time: '2 min ago', read: false },
  { id: 2, type: 'stock', icon: AlertTriangle, color: 'bg-[#C45A5A]', title: 'Low Stock Alert', message: 'Heavyweight Oversized Tee (Black) — only 3 units left', time: '18 min ago', read: false },
  { id: 3, type: 'order', icon: ShoppingCart, color: 'bg-[#6B5B4B]', title: 'Order Delivered', message: 'Order #D4E5F6 has been delivered to Jordan L.', time: '1 hr ago', read: false },
  { id: 4, type: 'review', icon: Star, color: 'bg-[#B89F7A]', title: 'New Review Posted', message: 'Alex R. left a 5-star review on Cargo Track Pants', time: '3 hrs ago', read: true },
  { id: 5, type: 'customer', icon: UserPlus, color: 'bg-[#4D7C5A]', title: 'New Customer Registered', message: 'Riley P. created an account', time: '5 hrs ago', read: true },
  { id: 6, type: 'stock', icon: Package, color: 'bg-[#B89F7A]', title: 'Restock Reminder', message: 'Core Hoodie (Grey) is at 5 units — consider restocking', time: '1 day ago', read: true },
  { id: 7, type: 'order', icon: ShoppingCart, color: 'bg-[#6B5B4B]', title: 'New Order Received', message: `Order #G7H8I9 placed by Sam K. — ${formatCurrency(65)}`, time: '1 day ago', read: true },
];

export default function AdminNotifications() {
  const [notifs, setNotifs] = useState(ALL_NOTIFS);
  const [filter, setFilter] = useState('all');

  const unread = notifs.filter((n) => !n.read).length;
  const markAllRead = () => setNotifs((p) => p.map((n) => ({ ...n, read: true })));
  const markRead = (id) => setNotifs((p) => p.map((n) => n.id === id ? { ...n, read: true } : n));

  const displayed = filter === 'unread' ? notifs.filter((n) => !n.read) : notifs;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Activity</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Notifications</h1>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="inline-flex items-center gap-2 rounded-xl border border-[#B89F7A]/30 px-4 py-2 text-sm font-semibold text-[#6B5B4B] hover:border-[#6B5B4B]">
            <CheckCheck size={15} /> Mark all as read
          </button>
        )}
      </div>

      <div className="flex gap-3 items-center">
        {[['all', 'All'], ['unread', `Unread (${unread})`]].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${filter === k ? 'bg-[#6B5B4B] text-white' : 'bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/30 text-[#6B5B4B]'}`}>
            {l}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {displayed.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 py-16 text-center">
            <Bell size={36} className="mx-auto mb-3 text-[#B89F7A]/40" />
            <p className="text-[#B89F7A]">No notifications.</p>
          </div>
        ) : displayed.map((n) => {
          const Icon = n.icon;
          return (
            <div key={n.id} onClick={() => markRead(n.id)}
              className={`flex items-start gap-4 rounded-2xl border p-4 cursor-pointer transition-colors ${n.read ? 'bg-white dark:bg-[#1e1c18] border-[#B89F7A]/20' : 'bg-[#6B5B4B]/5 dark:bg-[#6B5B4B]/10 border-[#6B5B4B]/20'}`}>
              <div className={`h-10 w-10 rounded-xl ${n.color} flex items-center justify-center shrink-0`}>
                <Icon size={18} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className={`font-semibold text-sm ${n.read ? 'text-[#6B5B4B] dark:text-[#B89F7A]' : 'text-[#2C2C2C] dark:text-white'}`}>{n.title}</p>
                  {!n.read && <div className="h-2 w-2 rounded-full bg-[#6B5B4B] shrink-0" />}
                </div>
                <p className="text-sm text-[#B89F7A] mt-0.5">{n.message}</p>
                <p className="text-xs text-[#B89F7A]/60 mt-1">{n.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
