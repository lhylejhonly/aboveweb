import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Minus, Plus, Truck, RotateCcw, ShieldCheck, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/useCart';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { getProductById, getProductsPaginated } from '../services/productsService';
import ProductCard from '../components/ProductCard';
import { formatCurrency } from '../lib/currency';
import { isOutOfStock, getStockCount } from '../lib/stock';

const RECENTLY_VIEWED_KEY = 'rv_products';
const MAX_RECENTLY_VIEWED = 6;

function saveRecentlyViewed(product) {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const filtered = list.filter(p => String(p.id) !== String(product.id));
    const updated = [{ id: product.id, name: product.name, price: product.price, image: product.image, category: product.category }, ...filtered].slice(0, MAX_RECENTLY_VIEWED);
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
  } catch {
    // Ignore unavailable browser storage or malformed saved history.
  }
}

function getRecentlyViewed(excludeId) {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return list.filter(p => String(p.id) !== String(excludeId));
  } catch { return []; }
}

// ── Accordion (one open at a time via controlled openKey) ──
function Accordion({ items }) {
  const [openKey, setOpenKey] = useState(null);
  return (
    <div>
      {items.map(({ key, title, content }) => (
        <div key={key} className="border-t border-[#E8E8E8]">
          <button
            onClick={() => setOpenKey(openKey === key ? null : key)}
            className="w-full flex items-center justify-between py-4 text-left"
          >
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#1F1F1F]">{title}</span>
            <motion.div animate={{ rotate: openKey === key ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown size={14} strokeWidth={1.5} className="text-[#9E9E9E]" />
            </motion.div>
          </button>
          <AnimatePresence initial={false}>
            {openKey === key && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="pb-5 text-sm text-[#6B6B6B] leading-relaxed">{content}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

// ── Swipeable gallery (mobile touch) ──
function SwipeableGallery({ images, activeImg, setActiveImg }) {
  const startX = useRef(null);

  const onTouchStart = e => { startX.current = e.touches[0].clientX; };
  const onTouchEnd = e => {
    if (startX.current === null) return;
    const dx = e.changedTouches[0].clientX - startX.current;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) setActiveImg(i => Math.min(images.length - 1, i + 1));
    else setActiveImg(i => Math.max(0, i - 1));
    startX.current = null;
  };

  return (
    <div
      className="relative overflow-hidden bg-[#F8F8F8] aspect-[4/5]"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <AnimatePresence mode="wait">
        <motion.img
          key={activeImg}
          src={images[activeImg]}
          alt=""
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      </AnimatePresence>
      {/* Dot indicators (mobile) */}
      {images.length > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 sm:hidden">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveImg(i)}
              className={`w-1.5 h-1.5 rounded-full transition-all ${i === activeImg ? 'bg-[#1F1F1F] w-4' : 'bg-[#1F1F1F]/30'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const { isLoggedIn } = useAuth();
  const { openAuthGate } = useAuthModal();

  const [product, setProduct]         = useState(null);
  const [related, setRelated]         = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [activeImg, setActiveImg]     = useState(0);
  const [size, setSize]               = useState(null);
  const [qty, setQty]                 = useState(1);
  const [adding, setAdding]           = useState(false);
  const [added, setAdded]             = useState(false);
  const [sizeError, setSizeError]     = useState(false);
  const [activeColor, setActiveColor] = useState(null);

  // Sticky CTA visibility
  const ctaRef = useRef(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting),
      { threshold: 0 }
    );
    if (ctaRef.current) observer.observe(ctaRef.current);
    return () => observer.disconnect();
  }, [product]);

  useEffect(() => {
    setLoading(true);
    setActiveImg(0);
    setSize(null);
    setQty(1);
    getProductById(id).then(({ data }) => {
      setProduct(data);
      setActiveColor(data?.colors?.[0] ?? null);
      if (data) {
        saveRecentlyViewed(data);
        setRecentlyViewed(getRecentlyViewed(id));
        if (data.category) {
          getProductsPaginated({ category: data.category, page: 1 }).then(({ data: rel }) => {
            setRelated((rel ?? []).filter(p => String(p.id) !== String(id)).slice(0, 5));
          });
        }
      }
      setLoading(false);
    });
  }, [id]);

  const isWished   = wishlist.includes(product?.id);
  const outOfStock = product ? isOutOfStock(product) : false;
  const stock      = product ? getStockCount(product) : null;
  const isLowStock = stock != null && stock > 0 && stock <= 5;
  const isSale     = product?.originalPrice && product.originalPrice > product.price;
  const discount   = isSale ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  const images     = product ? [product.image, product.image2].filter(Boolean) : [];

  const handleAdd = useCallback(async () => {
    if (product?.sizes?.length > 0 && !size) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 2000);
      return;
    }
    if (!isLoggedIn) { openAuthGate('/checkout'); return; }
    if (outOfStock) return;
    setAdding(true);
    addToCart({ ...product, size: size ?? 'One Size', qty });
    await new Promise(r => setTimeout(r, 700));
    setAdding(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }, [product, size, isLoggedIn, outOfStock, addToCart, openAuthGate, qty]);

  const handleWishlist = () => {
    if (!isLoggedIn) { openAuthGate('/account/wishlist'); return; }
    toggleWishlist(product.id);
  };

  const accordionItems = product ? [
    {
      key: 'description',
      title: 'Description',
      content: product.description || 'Premium quality piece crafted for those who move with purpose. Clean silhouette, refined texture, and everyday confidence.',
    },
    {
      key: 'fit',
      title: 'Size & Fit',
      content: 'Model is 6\'1" and wears size M. This style fits true to size. We recommend ordering your usual size.',
    },
    {
      key: 'materials',
      title: 'Materials & Care',
      content: '100% Premium Cotton. Machine wash cold, tumble dry low. Do not bleach. Iron on low heat.',
    },
    {
      key: 'shipping',
      title: 'Shipping & Returns',
      content: 'Free standard shipping on orders over ₱2,000. Express shipping available at checkout. Free returns within 30 days of delivery.',
    },
  ] : [];

  // ── Loading skeleton ──
  if (loading) return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-10 lg:gap-20">
          <div className="space-y-3">
            <div className="aspect-[4/5] bg-[#F0F0F0] animate-pulse" />
            <div className="flex gap-2">{[0,1,2].map(i => <div key={i} className="w-16 h-20 bg-[#F0F0F0] animate-pulse" />)}</div>
          </div>
          <div className="space-y-4 pt-4">
            <div className="h-3 w-20 bg-[#F0F0F0] animate-pulse" />
            <div className="h-8 w-3/4 bg-[#F0F0F0] animate-pulse" />
            <div className="h-6 w-1/4 bg-[#F0F0F0] animate-pulse" />
            <div className="h-px w-8 bg-[#F0F0F0] animate-pulse mt-4" />
            <div className="flex gap-2 mt-4">{[0,1,2,3].map(i => <div key={i} className="h-11 w-14 bg-[#F0F0F0] animate-pulse" />)}</div>
            <div className="h-13 bg-[#F0F0F0] animate-pulse mt-6" />
          </div>
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-[#9E9E9E] mb-6">Product not found</p>
        <Link to="/shop" className="text-[11px] font-black uppercase tracking-[0.2em] text-[#1F1F1F] underline underline-offset-4">
          Back to Shop
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="border-b border-[#F0F0F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#9E9E9E]">
          <Link to="/" className="hover:text-[#1F1F1F] transition-colors">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-[#1F1F1F] transition-colors">Shop</Link>
          {product.category && (
            <>
              <span>/</span>
              <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-[#1F1F1F] transition-colors">
                {product.category}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#1F1F1F] truncate max-w-[160px]">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-10 lg:gap-20">

          {/* ── Left: Image Gallery ── */}
          <div className="flex flex-col-reverse sm:flex-row gap-3">
            {/* Thumbnails (desktop) */}
            {images.length > 1 && (
              <div className="hidden sm:flex sm:flex-col gap-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`shrink-0 w-[72px] h-[90px] overflow-hidden transition-all duration-200 ${
                      activeImg === i ? 'ring-1 ring-[#1F1F1F]' : 'opacity-50 hover:opacity-80'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover object-center" />
                  </button>
                ))}
              </div>
            )}

            {/* Main image — swipeable on mobile */}
            <div className="flex-1 relative">
              <SwipeableGallery images={images} activeImg={activeImg} setActiveImg={setActiveImg} />

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-none">
                {isSale && (
                  <span className="bg-[#C2A878] text-white text-[9px] font-black uppercase tracking-[0.18em] px-2.5 py-1">
                    -{discount}%
                  </span>
                )}
                {outOfStock && (
                  <span className="bg-[#9E9E9E] text-white text-[9px] font-black uppercase tracking-[0.18em] px-2.5 py-1">
                    Sold Out
                  </span>
                )}
                {isLowStock && !outOfStock && (
                  <span className="bg-[#E8A87C] text-white text-[9px] font-black uppercase tracking-[0.18em] px-2.5 py-1">
                    Only {stock} left
                  </span>
                )}
              </div>

              {/* Wishlist */}
              <button
                onClick={handleWishlist}
                className={`absolute top-4 right-4 w-9 h-9 flex items-center justify-center transition-all duration-200 ${
                  isWished ? 'bg-[#1F1F1F] text-white' : 'bg-white/80 text-[#1F1F1F] hover:bg-white'
                }`}
                aria-label="Wishlist"
              >
                <Heart size={15} strokeWidth={1.5} fill={isWished ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          {/* ── Right: Product Info ── */}
          <div className="flex flex-col">
            <p className="text-[9px] uppercase tracking-[0.25em] text-[#9E9E9E] font-medium mb-2">
              {product.category}
            </p>
            <h1 className="text-2xl sm:text-3xl font-medium text-[#1F1F1F] leading-snug mb-4">
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className={`text-2xl font-semibold ${isSale ? 'text-[#C0392B]' : 'text-[#1F1F1F]'}`}>
                {formatCurrency(product.price, { minimumFractionDigits: 0 })}
              </span>
              {isSale && (
                <>
                  <span className="text-base text-[#9E9E9E] line-through">
                    {formatCurrency(product.originalPrice, { minimumFractionDigits: 0 })}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-[0.15em] text-[#C0392B]">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <div className="w-8 h-px bg-[#E0E0E0] mb-6" />

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mb-6">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#1F1F1F] font-semibold mb-3">Color</p>
                <div className="flex gap-2">
                  {product.colors.map((c, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveColor(c)}
                      className={`w-7 h-7 rounded-full transition-all duration-150 ${
                        activeColor === c ? 'ring-2 ring-offset-2 ring-[#1F1F1F]' : 'hover:ring-1 hover:ring-offset-1 hover:ring-[#9E9E9E]'
                      }`}
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes?.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <p className={`text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors ${sizeError ? 'text-[#C0392B]' : 'text-[#1F1F1F]'}`}>
                    {sizeError ? 'Please select a size' : 'Size'}
                  </p>
                  <button className="text-[10px] uppercase tracking-[0.15em] text-[#9E9E9E] underline underline-offset-2 hover:text-[#1F1F1F] transition-colors">
                    Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(s => (
                    <button
                      key={s}
                      onClick={() => { setSize(s); setSizeError(false); }}
                      className={`min-w-[48px] h-11 px-3 text-[11px] font-semibold uppercase tracking-wider border transition-all duration-150 ${
                        size === s
                          ? 'bg-[#1F1F1F] text-white border-[#1F1F1F]'
                          : sizeError
                          ? 'border-[#C0392B] text-[#C0392B] hover:border-[#1F1F1F] hover:text-[#1F1F1F]'
                          : 'bg-white text-[#1F1F1F] border-[#D8D8D8] hover:border-[#1F1F1F]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-8">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#1F1F1F] font-semibold mb-3">Quantity</p>
              <div className="inline-flex items-center border border-[#D8D8D8]">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-11 h-11 flex items-center justify-center text-[#1F1F1F] hover:bg-[#F5F5F5] transition-colors"
                >
                  <Minus size={13} strokeWidth={1.5} />
                </button>
                <span className="w-11 text-center text-sm font-medium text-[#1F1F1F]">{qty}</span>
                <button
                  onClick={() => setQty(q => stock != null ? Math.min(stock, q + 1) : q + 1)}
                  className="w-11 h-11 flex items-center justify-center text-[#1F1F1F] hover:bg-[#F5F5F5] transition-colors"
                >
                  <Plus size={13} strokeWidth={1.5} />
                </button>
              </div>
              {stock != null && !outOfStock && (
                <p className="mt-2 text-[10px] text-[#9E9E9E] uppercase tracking-[0.15em]">
                  {isLowStock ? `Only ${stock} left` : `${stock} in stock`}
                </p>
              )}
            </div>

            {/* CTA Buttons — observed for sticky bar */}
            <div ref={ctaRef} className="flex gap-3 mb-4">
              <button
                onClick={handleAdd}
                disabled={outOfStock || adding}
                className={`flex-1 py-4 flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
                  added
                    ? 'bg-[#4D7C5A] text-white'
                    : outOfStock
                    ? 'bg-[#E0E0E0] text-[#9E9E9E] cursor-not-allowed'
                    : 'bg-[#1F1F1F] text-white hover:bg-[#3a3a3a]'
                }`}
              >
                {added ? '✓ Added to Cart' : adding ? 'Adding…' : outOfStock ? 'Sold Out' : 'Add to Cart'}
              </button>
              <button
                onClick={handleWishlist}
                className={`px-4 py-4 flex items-center justify-center border transition-all duration-150 ${
                  isWished ? 'bg-[#1F1F1F] border-[#1F1F1F] text-white' : 'border-[#D8D8D8] text-[#1F1F1F] hover:border-[#1F1F1F]'
                }`}
                aria-label="Wishlist"
              >
                <Heart size={16} strokeWidth={1.5} fill={isWished ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Buy Now */}
            {!outOfStock && (
              <button
                onClick={handleAdd}
                className="w-full py-4 border border-[#1F1F1F] text-[11px] font-black uppercase tracking-[0.2em] text-[#1F1F1F] hover:bg-[#1F1F1F] hover:text-white transition-all duration-200 mb-8"
              >
                Buy Now
              </button>
            )}

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-4 py-6 border-t border-b border-[#F0F0F0] mb-6">
              {[
                [Truck, 'Free Shipping', 'Orders over ₱2,000'],
                [RotateCcw, 'Free Returns', '30-day policy'],
                [ShieldCheck, 'Authenticity', 'Guaranteed'],
              ].map(([Icon, title, sub]) => (
                <div key={title} className="text-center">
                  <Icon size={16} strokeWidth={1.5} className="text-[#C2A878] mx-auto mb-2" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1F1F1F]">{title}</p>
                  <p className="text-[9px] text-[#9E9E9E] mt-0.5">{sub}</p>
                </div>
              ))}
            </div>

            {/* Accordion */}
            <Accordion items={accordionItems} />
          </div>
        </div>

        {/* ── You May Also Like ── */}
        {related.length > 0 && (
          <section className="mt-24 border-t border-[#F0F0F0] pt-16">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[9px] uppercase tracking-[0.25em] text-[#9E9E9E] mb-1">You May Also Like</p>
                <h2 className="text-xl font-medium text-[#1F1F1F]">Complete the Look</h2>
              </div>
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="text-[10px] uppercase tracking-[0.2em] text-[#9E9E9E] hover:text-[#1F1F1F] transition-colors underline underline-offset-4"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {/* ── Recently Viewed ── */}
        {recentlyViewed.length > 0 && (
          <section className="mt-20 border-t border-[#F0F0F0] pt-16">
            <div className="mb-10">
              <p className="text-[9px] uppercase tracking-[0.25em] text-[#9E9E9E] mb-1">Your History</p>
              <h2 className="text-xl font-medium text-[#1F1F1F]">Recently Viewed</h2>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
              {recentlyViewed.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>

      {/* ── Sticky Mobile CTA ── */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-[#E8E8E8] px-4 py-3 flex gap-3 lg:hidden"
          >
            <div className="flex-1 min-w-0">
              <p className="text-[10px] uppercase tracking-[0.15em] text-[#9E9E9E] truncate">{product.name}</p>
              <p className="text-sm font-semibold text-[#1F1F1F]">
                {formatCurrency(product.price, { minimumFractionDigits: 0 })}
              </p>
            </div>
            <button
              onClick={handleAdd}
              disabled={outOfStock || adding}
              className={`shrink-0 px-6 py-3 text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
                added
                  ? 'bg-[#4D7C5A] text-white'
                  : outOfStock
                  ? 'bg-[#E0E0E0] text-[#9E9E9E] cursor-not-allowed'
                  : 'bg-[#1F1F1F] text-white'
              }`}
            >
              {added ? '✓ Added' : adding ? '…' : outOfStock ? 'Sold Out' : 'Add to Cart'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
