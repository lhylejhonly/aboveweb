import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { formatCurrency } from '../lib/currency';
import { isOutOfStock, getStockCount } from '../lib/stock';

export default function ProductCard({ product, onQuickView: _onQuickView }) {
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const { isLoggedIn } = useAuth();
  const { openAuthGate } = useAuthModal();

  const [hovered, setHovered]       = useState(false);
  const [sizeOpen, setSizeOpen]     = useState(false);
  const [selectedSize, setSelectedSize] = useState(null);
  const [adding, setAdding]         = useState(false);
  const [added, setAdded]           = useState(false);

  const isWished   = wishlist.includes(product.id);
  const outOfStock = isOutOfStock(product);
  const stock      = getStockCount(product);
  const isLowStock = stock != null && stock > 0 && stock <= 5;
  const hasSizes   = product.sizes?.length > 0;
  const isNew      = product.badge === 'New' || product.badge === 'NEW';
  const isSale     = product.badge === 'Sale' || product.badge === 'SALE' || product.originalPrice;
  const isSoldOut  = outOfStock;

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn) { openAuthGate('/account/wishlist'); return; }
    toggleWishlist(product.id);
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    if (!isLoggedIn) { openAuthGate('/checkout'); return; }
    if (hasSizes) { setSizeOpen(true); return; }
    commitAdd(null);
  };

  const commitAdd = async (size) => {
    setSizeOpen(false);
    setAdding(true);
    addToCart({ ...product, size: size ?? product.sizes?.[0] ?? 'One Size', qty: 1 });
    await new Promise(r => setTimeout(r, 600));
    setAdding(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex w-full cursor-pointer flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setSizeOpen(false); }}
    >
      {/* Image container */}
      <Link to={`/product/${product.id}`} className="relative block aspect-[1/1.25] overflow-hidden bg-transparent sm:aspect-[1/1.22] lg:aspect-[1/1.35]">

        {/* Primary image */}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className={`absolute inset-x-[9%] inset-y-[3%] h-[94%] w-[82%] object-contain object-center transition-all duration-500 sm:inset-x-[8%] sm:h-[94%] sm:w-[84%] lg:inset-x-[4%] lg:h-[92%] lg:w-[92%] ${
            hovered && product.image2 ? 'opacity-0' : 'opacity-100'
          } group-hover:scale-[1.04]`}
          style={{ transitionProperty: 'opacity, transform' }}
        />

        {/* Secondary image on hover */}
        {product.image2 && (
          <img
            src={product.image2}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className={`absolute inset-x-[9%] inset-y-[3%] h-[94%] w-[82%] object-contain object-center transition-all duration-500 sm:inset-x-[8%] sm:h-[94%] sm:w-[84%] lg:inset-x-[4%] lg:h-[92%] lg:w-[92%] ${
              hovered ? 'opacity-100 scale-[1.04]' : 'opacity-0 scale-100'
            }`}
          />
        )}

        {/* Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {isNew && (
            <span className="bg-[#1F1F1F] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.16em] text-white sm:px-2.5 sm:py-1 sm:text-[9px]">
              New
            </span>
          )}
          {isSale && !isNew && (
            <span className="bg-[#C2A878] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.16em] text-white sm:px-2.5 sm:py-1 sm:text-[9px]">
              Sale
            </span>
          )}
          {isSoldOut && (
            <span className="bg-[#9E9E9E] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.16em] text-white sm:px-2.5 sm:py-1 sm:text-[9px]">
              Sold Out
            </span>
          )}
          {isLowStock && !isSoldOut && (
            <span className="bg-[#E8A87C] px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.16em] text-white sm:px-2.5 sm:py-1 sm:text-[9px]">
              {stock} left
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={handleWishlist}
          className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200 sm:right-3 sm:top-3 sm:h-8 sm:w-8 ${
            isWished
              ? 'bg-[#1F1F1F] text-white opacity-100'
              : 'bg-white/80 text-[#1F1F1F] opacity-0 group-hover:opacity-100'
          }`}
          aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={13} fill={isWished ? 'currentColor' : 'none'} strokeWidth={1.5} />
        </button>

        {/* Quick Add overlay */}
        <AnimatePresence>
          {hovered && !isSoldOut && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-0 left-0 right-0"
            >
              {/* Size selector */}
              <AnimatePresence>
                {sizeOpen && hasSizes && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="bg-white/95 backdrop-blur-sm px-3 py-2.5 flex gap-1.5 flex-wrap justify-center border-t border-[#E8E8E8]"
                    onClick={e => e.stopPropagation()}
                  >
                    {product.sizes.map(s => (
                      <button
                        key={s}
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSelectedSize(s); commitAdd(s); }}
                        className={`min-w-[32px] h-8 px-2 text-[10px] font-bold uppercase tracking-wider border transition-all ${
                          selectedSize === s
                            ? 'bg-[#1F1F1F] text-white border-[#1F1F1F]'
                            : 'bg-white text-[#1F1F1F] border-[#D0D0D0] hover:border-[#1F1F1F]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Quick Add button */}
              <button
                onClick={handleQuickAdd}
                className={`w-full py-3 text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-200 ${
                  added
                    ? 'bg-[#4D7C5A] text-white'
                    : adding
                    ? 'bg-[#1F1F1F]/80 text-white'
                    : 'bg-[#1F1F1F] text-white hover:bg-[#3a3a3a]'
                }`}
              >
                {added ? '✓ Added' : adding ? 'Adding…' : 'Quick Add'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </Link>

      {/* Info */}
      <div className="flex flex-col gap-1 pb-1 pt-2.5 sm:pt-3 lg:pt-5">
        <p className="text-[8px] font-medium uppercase tracking-[0.18em] text-[#9E9E9E] sm:text-[9px] sm:tracking-[0.2em] lg:hidden">{product.category}</p>
        <Link to={`/product/${product.id}`}>
          <h3 className="line-clamp-2 text-[12px] font-medium leading-snug text-[#1F1F1F] transition-colors hover:text-[#5C4B3C] sm:text-[13px] lg:text-[14px]">
            {product.name}
          </h3>
        </Link>
        <div className="mt-0.5 flex items-baseline gap-2">
          <span className={`text-[12px] font-semibold sm:text-[13px] lg:text-[14px] ${isSale ? 'text-[#C0392B]' : 'text-[#1F1F1F]'}`}>
            {formatCurrency(product.price, { minimumFractionDigits: 0 })}
          </span>
          {product.originalPrice && (
            <span className="text-[11px] text-[#9E9E9E] line-through">
              {formatCurrency(product.originalPrice, { minimumFractionDigits: 0 })}
            </span>
          )}
        </div>

        {/* Color swatches */}
        {product.colors?.length > 0 && (
          <div className="flex gap-1 mt-1.5">
            {product.colors.slice(0, 5).map((c, i) => (
              <div
                key={i}
                className="w-3 h-3 rounded-full border border-[#E0E0E0]"
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
            {product.colors.length > 5 && (
              <span className="text-[9px] text-[#9E9E9E] self-center">+{product.colors.length - 5}</span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Skeleton loader for product cards
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col animate-pulse">
      <div className="aspect-[4/5] bg-[#F0F0F0]" />
      <div className="pt-3 space-y-2">
        <div className="h-2 w-12 bg-[#EBEBEB] rounded" />
        <div className="h-3 w-3/4 bg-[#EBEBEB] rounded" />
        <div className="h-3 w-1/3 bg-[#EBEBEB] rounded" />
      </div>
    </div>
  );
}
