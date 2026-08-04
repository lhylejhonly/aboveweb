import { useState } from 'react';
import { X, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { formatCurrency } from '../lib/currency';
import { isOutOfStock } from '../lib/stock';
import { Link } from 'react-router-dom';

export default function QuickView({ product, onClose }) {
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const { isLoggedIn } = useAuth();
  const { openAuthGate } = useAuthModal();

  const [size, setSize]   = useState(product?.sizes?.[0] ?? null);
  const [qty, setQty]     = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded]   = useState(false);

  if (!product) return null;

  const isWished   = wishlist.includes(product.id);
  const outOfStock = isOutOfStock(product);
  const isSale     = product.originalPrice && product.originalPrice > product.price;

  const handleAdd = async () => {
    if (outOfStock) return;
    if (!isLoggedIn) { openAuthGate('/checkout'); return; }
    setAdding(true);
    addToCart({ ...product, size: size ?? 'One Size', qty });
    await new Promise(r => setTimeout(r, 600));
    setAdding(false);
    setAdded(true);
    setTimeout(() => { setAdded(false); onClose(); }, 1200);
  };

  const handleWishlist = () => {
    if (!isLoggedIn) { openAuthGate('/account/wishlist'); return; }
    toggleWishlist(product.id);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative bg-white w-full sm:max-w-3xl sm:rounded-none max-h-[92vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center text-[#1F1F1F] hover:bg-[#F5F5F5] transition-colors"
            aria-label="Close"
          >
            <X size={18} strokeWidth={1.5} />
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2">
            {/* Image */}
            <div className="relative bg-[#F8F8F8] aspect-[4/5] sm:aspect-auto sm:min-h-[520px]">
              <img
                src={product.image}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              {isSale && (
                <span className="absolute top-4 left-4 bg-[#C2A878] text-white text-[9px] font-black uppercase tracking-[0.18em] px-2.5 py-1">
                  Sale
                </span>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-col p-7 sm:p-10">
              <p className="text-[9px] uppercase tracking-[0.25em] text-[#9E9E9E] font-medium mb-2">
                {product.category}
              </p>
              <h2 className="text-xl font-medium text-[#1F1F1F] leading-snug mb-3">
                {product.name}
              </h2>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className={`text-lg font-semibold ${isSale ? 'text-[#C0392B]' : 'text-[#1F1F1F]'}`}>
                  {formatCurrency(product.price, { minimumFractionDigits: 0 })}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-[#9E9E9E] line-through">
                    {formatCurrency(product.originalPrice, { minimumFractionDigits: 0 })}
                  </span>
                )}
              </div>

              {/* Sizes */}
              {product.sizes?.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#1F1F1F] font-semibold">Size</p>
                    <button className="text-[10px] uppercase tracking-[0.15em] text-[#9E9E9E] underline underline-offset-2 hover:text-[#1F1F1F] transition-colors">
                      Size Guide
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map(s => (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={`min-w-[44px] h-10 px-3 text-[11px] font-semibold uppercase tracking-wider border transition-all duration-150 ${
                          size === s
                            ? 'bg-[#1F1F1F] text-white border-[#1F1F1F]'
                            : 'bg-white text-[#1F1F1F] border-[#D8D8D8] hover:border-[#1F1F1F]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Qty */}
              <div className="mb-6">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#1F1F1F] font-semibold mb-3">Quantity</p>
                <div className="inline-flex items-center border border-[#D8D8D8]">
                  <button
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-[#1F1F1F] hover:bg-[#F5F5F5] transition-colors"
                  >
                    <Minus size={13} strokeWidth={1.5} />
                  </button>
                  <span className="w-10 text-center text-sm font-medium text-[#1F1F1F]">{qty}</span>
                  <button
                    onClick={() => setQty(q => q + 1)}
                    className="w-10 h-10 flex items-center justify-center text-[#1F1F1F] hover:bg-[#F5F5F5] transition-colors"
                  >
                    <Plus size={13} strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-auto">
                <button
                  onClick={handleAdd}
                  disabled={outOfStock || adding}
                  className={`flex-1 h-12 flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-200 ${
                    added
                      ? 'bg-[#4D7C5A] text-white'
                      : outOfStock
                      ? 'bg-[#D0D0D0] text-white cursor-not-allowed'
                      : 'bg-[#1F1F1F] text-white hover:bg-[#3a3a3a]'
                  }`}
                >
                  {added ? '✓ Added to Cart' : adding ? 'Adding…' : outOfStock ? 'Sold Out' : (
                    <><ShoppingBag size={14} strokeWidth={1.5} /> Add to Cart</>
                  )}
                </button>
                <button
                  onClick={handleWishlist}
                  className={`w-12 h-12 flex items-center justify-center border transition-all duration-150 ${
                    isWished
                      ? 'bg-[#1F1F1F] border-[#1F1F1F] text-white'
                      : 'border-[#D8D8D8] text-[#1F1F1F] hover:border-[#1F1F1F]'
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart size={15} strokeWidth={1.5} fill={isWished ? 'currentColor' : 'none'} />
                </button>
              </div>

              {/* View full details */}
              <Link
                to={`/product/${product.id}`}
                onClick={onClose}
                className="mt-4 text-center text-[10px] uppercase tracking-[0.2em] text-[#9E9E9E] hover:text-[#1F1F1F] transition-colors underline underline-offset-4"
              >
                View Full Details
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
