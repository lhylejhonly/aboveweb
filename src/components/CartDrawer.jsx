import { X, Plus, Minus, ShoppingBag, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/useCart';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import { useAuthModal } from '../context/AuthModalContext';
import { formatCurrency } from '../lib/currency';

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, removeFromCart, updateQty, cartTotal } = useCart();
  const { isLoggedIn } = useAuth();
  const { openAuthGate } = useAuthModal();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setCartOpen(false);
    if (!isLoggedIn) { openAuthGate('/checkout'); return; }
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.3 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-[#F5F1EA] z-50 flex flex-col shadow-2xl">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#C2A878]/30">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-[#5C4B3C]" />
                <h2 className="font-display text-lg font-semibold text-[#5C4B3C]">Your Cart ({cart.length})</h2>
              </div>
              <button onClick={() => setCartOpen(false)} className="p-2 hover:bg-[#C2A878]/20 rounded-full transition-colors">
                <X size={20} className="text-[#5C4B3C]" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBag size={48} className="text-[#C2A878] mb-4" />
                  <p className="text-[#8B7355] font-display text-lg">Your cart is empty</p>
                  <p className="text-sm text-[#8B7355] mt-1">Start adding some items</p>
                  <button onClick={() => setCartOpen(false)} className="mt-6 px-6 py-2.5 bg-[#5C4B3C] text-white text-sm rounded-full hover:bg-[#8B7355] transition-colors">
                    Shop Now
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map(item => (
                    <div key={`${item.id}-${item.size}`} className="flex gap-4 bg-white rounded-xl p-3 shadow-sm">
                      <img src={item.image} alt={item.name} className="w-20 h-24 object-cover rounded-lg" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm text-[#2C2C2C] truncate">{item.name}</h4>
                        <p className="text-xs text-[#8B7355] mb-2">Size: {item.size}</p>
                        <p className="font-bold text-[#5C4B3C]">{formatCurrency(item.price * item.qty)}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1 bg-[#F5F1EA] rounded-full">
                            <button onClick={() => updateQty(item.id, item.size, item.qty - 1)} className="p-1.5 hover:text-[#5C4B3C] transition-colors">
                              <Minus size={12} />
                            </button>
                            <span className="w-6 text-center text-sm font-semibold">{item.qty}</span>
                            <button onClick={() => updateQty(item.id, item.size, item.qty + 1)} className="p-1.5 hover:text-[#5C4B3C] transition-colors">
                              <Plus size={12} />
                            </button>
                          </div>
                          <button onClick={() => removeFromCart(item.id, item.size)} className="p-1.5 text-red-400 hover:text-red-600 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="px-6 py-5 border-t border-[#C2A878]/30 space-y-4">
                {/* Coupon */}
                <div className="flex gap-2">
                  <input type="text" placeholder="Coupon code" className="flex-1 bg-white border border-[#C2A878]/40 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#8B7355]" />
                  <button className="px-4 py-2 bg-[#C2A878] text-white text-sm rounded-lg hover:bg-[#8B7355] transition-colors">Apply</button>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#8B7355] text-sm">Subtotal</span>
                  <span className="font-bold text-[#5C4B3C] text-lg">{formatCurrency(cartTotal)}</span>
                </div>
                <button onClick={handleCheckout}
                  className="block w-full text-center py-3.5 bg-[#5C4B3C] text-white font-semibold tracking-widest uppercase text-sm rounded-full hover:bg-[#2C2C2C] transition-colors">
                  Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
