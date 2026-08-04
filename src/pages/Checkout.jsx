import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowLeft, ShoppingBag, CheckCircle, Truck } from 'lucide-react';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../lib/currency';
import { supabase } from '../lib/supabaseClient';

const FIELD = ({ label, children, className = '' }) => (
  <div className={className}>
    <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">{label}</label>
    {children}
  </div>
);

const INPUT = (props) => (
  <input {...props} className="w-full bg-[#F5F1EA] border border-[#C2A878]/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#8B7355] transition-colors" />
);

export default function Checkout() {
  const { cart, cartTotal, removeFromCart, dispatch } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: profile?.full_name?.split(' ')[0] ?? '',
    last_name:  profile?.full_name?.split(' ').slice(1).join(' ') ?? '',
    email:      user?.email ?? '',
    phone:      profile?.phone ?? '',
    address:    '',
    city:       '',
    province:   '',
    zip:        '',
    notes:      '',
  });
const [coupon, setCoupon]             = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  const discount = couponApplied ? cartTotal * 0.15 : 0;
  const shipping = cartTotal > 75 ? 0 : 9.99;
  const total    = cartTotal - discount + shipping;

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const req = ['first_name', 'last_name', 'email', 'phone', 'address', 'city', 'province', 'zip'];
    for (const k of req) {
      if (!form[k].trim()) return `Please fill in ${k.replace(/_/g, ' ')}`;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Invalid email address';
    return null;
  };

  const placeOrder = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    if (cart.length === 0) { setError('Your cart is empty'); return; }
    setError('');
    setSubmitting(true);

    try {
      // Build the order payload — only include columns that exist in your schema.
      // Run supabase/orders-realtime.sql to unlock notes, phone, payment_method, etc.
      const basePayload = {
        user_id:   user?.id ?? null,
        email:     form.email,
        full_name: `${form.first_name} ${form.last_name}`.trim(),
        shipping_address: {
          address:  form.address,
          city:     form.city,
          province: form.province,
          zip:      form.zip,
        },
        total,
        status: 'pending',
      };

      // Safely add new columns only if they exist (won't break if migration not run yet)
      const extraCols = {};
      try {
        const probe = await supabase.from('orders').select('notes').limit(0);
        if (!probe.error) {
          extraCols.notes          = form.notes || null;
          extraCols.phone          = form.phone || null;
          extraCols.payment_method = 'cod';
        }
      } catch {
        // ignore: optional columns may not exist yet
      }

      const { data: order, error: oErr } = await supabase.from('orders').insert({
        ...basePayload,
        ...extraCols,
      }).select().single();

      if (oErr) throw oErr;

      const items = cart.map(i => ({
        order_id:     order.id,
        product_id:   i.id,
        product_name: i.name,
        size:         i.size,
        quantity:     i.qty,
        unit_price:   i.price,
      }));

      const { error: iErr } = await supabase.from('order_items').insert(items);
      if (iErr) throw iErr;

      // Deduct stock for each product ordered
      await Promise.all(
        cart.map(async (item) => {
          // fetch current stock first
          const { data: prod } = await supabase
            .from('products')
            .select('stock')
            .eq('id', item.id)
            .single();
          if (prod?.stock == null) return; // no stock tracking
          const newStock = Math.max(0, prod.stock - item.qty);
          await supabase
            .from('products')
            .update({ stock: newStock, updated_at: new Date().toISOString() })
            .eq('id', item.id);
        })
      );

      dispatch({ type: 'CLEAR' });
      navigate(`/account/orders?success=${order.id.slice(0, 8).toUpperCase()}`);
    } catch (e) {
      setError(e.message ?? 'Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-[#8B7355] hover:text-[#5C4B3C] mb-8 transition-colors">
        <ArrowLeft size={16} /> Continue Shopping
      </Link>
      <h1 className="font-display text-3xl font-bold text-[#2C2C2C] mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact */}
          <div className="bg-white rounded-2xl p-6 border border-[#C2A878]/20 shadow-sm">
            <h2 className="font-semibold text-[#2C2C2C] mb-5">Contact Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <FIELD label="First Name"><INPUT value={form.first_name} onChange={set('first_name')} /></FIELD>
              <FIELD label="Last Name"><INPUT value={form.last_name} onChange={set('last_name')} /></FIELD>
              <FIELD label="Email"><INPUT type="email" value={form.email} onChange={set('email')} /></FIELD>
              <FIELD label="Phone"><INPUT type="tel" value={form.phone} onChange={set('phone')} /></FIELD>
            </div>
          </div>

          {/* Shipping */}
          <div className="bg-white rounded-2xl p-6 border border-[#C2A878]/20 shadow-sm">
            <h2 className="font-semibold text-[#2C2C2C] mb-5">Shipping Address</h2>
            <div className="grid grid-cols-2 gap-4">
              <FIELD label="Street Address" className="col-span-2"><INPUT value={form.address} onChange={set('address')} /></FIELD>
              <FIELD label="City"><INPUT value={form.city} onChange={set('city')} /></FIELD>
              <FIELD label="Province / State"><INPUT value={form.province} onChange={set('province')} /></FIELD>
              <FIELD label="ZIP / Postal Code"><INPUT value={form.zip} onChange={set('zip')} /></FIELD>
              <FIELD label="Order Notes (optional)" className="col-span-2">
                <textarea value={form.notes} onChange={set('notes')} rows={2}
                  className="w-full bg-[#F5F1EA] border border-[#C2A878]/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#8B7355] transition-colors resize-none" />
              </FIELD>
            </div>
          </div>

          {/* Payment — COD only */}
          <div className="bg-white rounded-2xl p-6 border border-[#C2A878]/20 shadow-sm">
            <h2 className="font-semibold text-[#2C2C2C] mb-4">Payment Method</h2>
            <div className="flex items-center gap-4 p-4 rounded-xl border-2 border-[#8B7355] bg-[#F5F1EA]">
              <Truck size={22} className="text-[#8B7355] flex-shrink-0" />
              <div>
                <p className="font-semibold text-[#2C2C2C] text-sm">Cash on Delivery (COD)</p>
                <p className="text-xs text-[#8B7355] mt-0.5">Pay in cash when your order is delivered to your door.</p>
              </div>
              <CheckCircle size={20} className="text-[#8B7355] ml-auto flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <div className="bg-white rounded-2xl p-6 border border-[#C2A878]/20 shadow-sm sticky top-24">
            <h2 className="font-semibold text-[#2C2C2C] mb-5">Order Summary</h2>
            {cart.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingBag size={32} className="text-[#C2A878] mx-auto mb-2" />
                <p className="text-sm text-[#8B7355]">Your cart is empty</p>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-5">
                  {cart.map(item => (
                    <div key={`${item.id}-${item.size}`} className="flex gap-3 items-center">
                      <img src={item.image} alt={item.name} className="w-14 h-16 object-cover rounded-lg" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#2C2C2C] truncate">{item.name}</p>
                        <p className="text-xs text-[#8B7355]">Size: {item.size} · Qty: {item.qty}</p>
                        <p className="text-sm font-bold text-[#5C4B3C]">{formatCurrency(item.price * item.qty)}</p>
                      </div>
                      <button onClick={() => removeFromCart(item.id, item.size)} className="text-red-400 hover:text-red-600">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>


                <div className="flex gap-2 mb-4">
                  <INPUT value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Coupon code" />
<button onClick={() => coupon === 'ABOVE15' && setCouponApplied(true)}
                    className="px-3 py-2 bg-[#C2A878] text-white text-sm rounded-xl hover:bg-[#8B7355] transition-colors whitespace-nowrap">
                    Apply
                  </button>
                </div>
                {couponApplied && <p className="text-green-600 text-xs mb-3">✓ 15% discount applied!</p>}

                <div className="space-y-2 border-t border-[#C2A878]/20 pt-4 mb-4">
                  <div className="flex justify-between text-sm"><span className="text-[#8B7355]">Subtotal</span><span>{formatCurrency(cartTotal)}</span></div>
                  {couponApplied && <div className="flex justify-between text-sm text-green-600"><span>Discount (15%)</span><span>-{formatCurrency(discount)}</span></div>}
                  <div className="flex justify-between text-sm"><span className="text-[#8B7355]">Shipping</span><span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span></div>
                  <div className="flex justify-between font-bold text-[#5C4B3C] text-lg border-t border-[#C2A878]/20 pt-2"><span>Total</span><span>{formatCurrency(total)}</span></div>
                </div>

                {error && <p className="text-red-500 text-xs mb-3 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

                <button onClick={placeOrder} disabled={submitting}
                  className="w-full py-4 bg-[#5C4B3C] text-white font-semibold tracking-widest uppercase text-sm rounded-full hover:bg-[#2C2C2C] transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {submitting ? (
                    <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Placing Order…</>
                  ) : 'Place Order — COD'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
