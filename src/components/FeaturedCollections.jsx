import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useCategoriesRealtime } from '../hooks/useCategoriesRealtime';

const FALLBACKS = [
  {
    slug: 'men',
    name: 'Men',
    description: 'Engineered essentials built for movement and quiet confidence.',
    image: null,
  },
  {
    slug: 'women',
    name: 'Women',
    description: 'Refined silhouettes that balance structure with softness.',
    image: null,
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    description: 'The final layer — considered details that complete the look.',
    image: null,
  },
];

function CategoryCard({ category, index }) {
  const imageSrc = category?.image;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        to={`/category/${encodeURIComponent(category.slug)}`}
        className="group relative block aspect-[4/5] sm:aspect-[3/4] overflow-hidden rounded-3xl border border-[#C2A878]/25 bg-[#ECE8DF]"
        aria-label={`Shop ${category.name}`}
      >
        {/* Image with hover zoom */}
        <div className="absolute inset-0">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={category.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1F1F1F] to-[#2C2C2C]">
              <span className="font-display text-5xl text-white/10">{category.name}</span>
            </div>
          )}
        </div>

        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/85 via-[#111111]/30 to-transparent" />

        {/* Content */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-4 sm:p-5">
          <div>
            <p className="font-display text-lg text-white sm:text-xl lg:text-2xl">{category.name}</p>
            {category.description ? (
              <p className="mt-1 line-clamp-2 max-w-[220px] text-[11px] leading-5 text-white/75 sm:text-xs sm:leading-5">
                {category.description}
              </p>
            ) : null}
          </div>

          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#D4B483] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.18em] text-[#111111] transition-all duration-300 group-hover:bg-white group-hover:gap-2 sm:text-[10px] sm:px-4 sm:py-2">
            Shop Now
            <ChevronRight size={12} />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export default function FeaturedCollections() {
  const { categories, loading } = useCategoriesRealtime();

  const cards = loading || categories.length === 0
    ? FALLBACKS
    : categories.slice(0, 3);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.26em] text-[#8B7355]">Featured Collections</p>
          <h2 className="mt-0.5 font-display text-2xl text-[#111111] sm:text-3xl">Shop by Category</h2>
        </div>
        <Link
          to="/categories"
          className="inline-flex w-fit items-center rounded-full border border-[#C2A878]/35 bg-white/70 px-4 py-2 text-[10px] font-black uppercase tracking-[0.16em] text-[#8B7355] transition-all hover:border-[#D4B483] hover:text-[#111111]"
        >
          Browse All
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => (
          <CategoryCard key={c.slug ?? c.name ?? i} category={c} index={i} />
        ))}
      </div>
    </section>
  );
}
