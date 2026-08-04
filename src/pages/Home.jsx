import { Link } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard';
import QuickView from '../components/QuickView';
import TextMorph from '../components/TextMorph';
import GlitterWrap from '../components/GlitterWrap';
import { useProducts } from '../hooks/useProducts';

import enhanceLogo from '../assets/the enhance logo.png';

export default function Home() {
  const { products, categories, loading } = useProducts();
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const visibleProducts = useMemo(
    () =>
      activeCategory === 'All'
        ? products
        : products.filter((product) => product.category === activeCategory),
    [activeCategory, products]
  );

  return (
    <div className="min-h-screen bg-[#FAFAF8]">

      {/* HERO */}
      <section className="relative min-h-screen overflow-hidden bg-[#0A0A0A]">

        {/* Full-bleed background model image */}
        <motion.div
          initial={{ scale: 1.14, opacity: 0 }}
          animate={{ scale: 1.08, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <img
            src={enhanceLogo}
            alt="The Enhance logo"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center md:object-center"
          />
          <div className="absolute inset-0 bg-[#0A0A0A]/50 md:bg-[#0A0A0A]/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/30 to-[#0A0A0A]/20 md:via-[#0A0A0A]/20" />
        </motion.div>

        {/* Gold radial glow behind text */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_55%,rgba(212,180,131,0.1)_0%,transparent_70%)]" />

        {/* Glitter particle effect */}
        <GlitterWrap />

        {/* Centered Content */}
        <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 text-center">

          {/* Season tag */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8 inline-flex items-center gap-3 sm:mb-10"
          >
            <span className="h-px w-8 bg-[#D4B483]/60" />
            <span className="text-[10px] font-black uppercase tracking-[0.35em] text-[#D4B483]/80">New Season · SS25</span>
            <span className="h-px w-8 bg-[#D4B483]/60" />
          </motion.div>

          {/* Brand name */}
          <motion.h1
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
            className="hero-brand-font relative mb-4 select-none text-[clamp(2.5rem,7vw,7rem)] leading-none tracking-tight w-full sm:mb-6 lg:mb-8"
          >
            <TextMorph words="ABOVE,APPRL" color="#FFFFFF" transition={{ duration: 1.5, delay: 0.25, ease: 'easeInOut' }} />
          </motion.h1>

          {/* By line */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="-mt-1 font-display text-[0.55rem] italic tracking-[0.22em] text-[#D4B483]/60 sm:text-[0.65rem]"
          >
            by Lyle Pelayo
          </motion.p>

          {/* Gold underline */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.55 }}
            style={{ originX: 0.5 }}
            className="mt-1 h-px w-24 bg-gradient-to-r from-transparent via-[#D4B483] to-transparent sm:mt-1.5 sm:w-32"
          />

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="mt-1 max-w-[280px] text-xs leading-5 tracking-wide text-white/50 sm:mt-2 sm:max-w-xs sm:text-sm sm:leading-6"
          >
            Premium streetwear crafted for those who move with purpose.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:mt-3 sm:gap-3"
          >
            <Link
              to="/shop"
              className="inline-flex items-center justify-center rounded-full bg-[#D4B483] px-9 py-3.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#111111] transition-all duration-300 hover:bg-white hover:scale-105"
            >
              Shop Now
            </Link>
            <Link
              to="/lookbook"
              className="inline-flex items-center justify-center rounded-full border border-white/20 px-9 py-3.5 text-[11px] font-black uppercase tracking-[0.2em] text-white/70 transition-all duration-300 hover:border-white/50 hover:text-white"
            >
              View Lookbook
            </Link>
          </motion.div>

          {/* Scroll hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.2 }}
            className="mt-20 flex flex-col items-center gap-2"
          >
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
              className="h-6 w-px bg-gradient-to-b from-[#D4B483]/60 to-transparent"
            />
            <span className="text-[9px] uppercase tracking-[0.3em] text-white/30">Scroll</span>
          </motion.div>
        </div>

        {/* Floating editorial tag — bottom right */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.1 }}
          className="absolute bottom-10 right-8 hidden flex-col items-end gap-1 md:flex"
        >
          <span className="text-[9px] uppercase tracking-[0.3em] text-white/30">SS25 Collection</span>
          <span className="text-[9px] uppercase tracking-[0.3em] text-[#D4B483]/50">Above Apparel</span>
        </motion.div>
      </section>

      {/* SHOP GRID */}
      <section className="bg-[#FAFAF8] px-3 py-8 sm:px-5 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-[1800px]">
          <div className="mb-12 flex flex-wrap items-center justify-center gap-y-4 text-center sm:mb-16 lg:mb-24">
            {categories.map((category, index) => (
              <div key={category} className="flex items-center">
                <button
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3 text-[9px] font-black uppercase tracking-[0.28em] transition-colors sm:px-6 sm:text-[10px] lg:px-9 ${
                    activeCategory === category
                      ? 'text-[#111111] underline decoration-[#111111] decoration-2 underline-offset-8'
                      : 'text-[#9E958A] hover:text-[#5C4B3C]'
                  }`}
                >
                  {category}
                </button>
                {index < categories.length - 1 && <span className="h-4 w-px bg-[#D8D0C6]" />}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 sm:gap-x-8 sm:gap-y-14 lg:grid-cols-5 lg:gap-x-8 xl:gap-x-10">
            {loading
              ? Array.from({ length: 10 }).map((_, index) => <ProductCardSkeleton key={index} />)
              : visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
                ))}
          </div>

          {!loading && visibleProducts.length === 0 && (
            <p className="py-16 text-center text-sm uppercase tracking-[0.2em] text-[#8B7355]">
              No items in this category yet.
            </p>
          )}
        </div>
      </section>

      {quickViewProduct && <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />}
    </div>
  );
}
