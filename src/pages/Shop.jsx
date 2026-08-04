import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, ChevronDown, PackageSearch, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard';
import QuickView from '../components/QuickView';
import { getProductsPaginated, PAGE_SIZE } from '../services/productsService';
import { fetchActiveCategoriesWithProductCounts } from '../services/categoriesService';
import { formatCurrency } from '../lib/currency';
import { supabase } from '../lib/supabaseClient';

const sortOptions = ['Newest', 'Popular', 'Price: Low to High', 'Price: High to Low'];

// Builds a compact page list with ellipses, e.g. [1, '…', 4, 5, 6, '…', 12]
function paginationRange(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);
  const withGaps = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) withGaps.push('…');
    withGaps.push(p);
  });
  return withGaps;
}

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const gridRef = useRef(null);

  // Read state from URL
  const categoryParam = searchParams.get('category') || 'All';
  const pageParam     = parseInt(searchParams.get('page') || '1', 10);
  const sortParam     = searchParams.get('sort') || 'Newest';
  const searchParam   = searchParams.get('q') || '';
  const minParam      = parseInt(searchParams.get('min') || '0', 10);
  const maxParam      = parseInt(searchParams.get('max') || '10000', 10);

  const [categories, setCategories]       = useState([{ name: 'All', slug: 'all' }]);
  const [products, setProducts]           = useState([]);
  const [totalCount, setTotalCount]       = useState(0);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState('');
  const [filtersOpen, setFiltersOpen]     = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // local price inputs (only committed to URL on apply)
  const [priceMin, setPriceMin] = useState(minParam);
  const [priceMax, setPriceMax] = useState(maxParam);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const activeFilterCount = [categoryParam !== 'All', !!searchParam, minParam > 0 || maxParam < 10000].filter(Boolean).length;

  // Update URL helper — resets page when filters change
  const updateParams = useCallback((updates, resetPage = true) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) => {
        if (v === null || v === '' || v === 'All' || (k === 'page' && v === 1) || (k === 'min' && v === 0) || (k === 'max' && v === 10000)) {
          next.delete(k);
        } else {
          next.set(k, String(v));
        }
      });
      if (resetPage) next.delete('page');
      return next;
    });
  }, [setSearchParams]);

  // Fetch categories from Supabase (realtime)
  useEffect(() => {
    fetchActiveCategoriesWithProductCounts().then(({ data }) => {
      setCategories([{ name: 'All', slug: 'all' }, ...(data ?? [])]);
    });

    if (!supabase) return;
    const ch = supabase.channel('shop-categories')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, () => {
        fetchActiveCategoriesWithProductCounts().then(({ data }) => {
          setCategories([{ name: 'All', slug: 'all' }, ...(data ?? [])]);
        });
      })
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  // Fetch products whenever URL params change
  useEffect(() => {
    let active = true;
    setLoading(true);
    getProductsPaginated({
      category: categoryParam === 'All' ? null : categoryParam,
      sort: sortParam,
      minPrice: minParam,
      maxPrice: maxParam,
      search: searchParam,
      page: pageParam,
    }).then(({ data, count, error: err }) => {
      if (!active) return;
      setProducts(data);
      setTotalCount(count);
      setError(err?.message || '');
      setLoading(false);
    });
    return () => { active = false; };
  }, [categoryParam, sortParam, minParam, maxParam, searchParam, pageParam]);

  // Smoothly bring the grid into view on page change (not on first load)
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) { isFirstRender.current = false; return; }
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [pageParam]);

  const pages = useMemo(() => paginationRange(pageParam, totalPages), [pageParam, totalPages]);

  const clearAll = () => {
    setPriceMin(0);
    setPriceMax(10000);
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4]">
      {/* Header */}
      <div className="relative overflow-hidden bg-[#2C2C2C] py-20 text-center">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{
          backgroundImage: 'radial-gradient(circle at 20% 30%, #C2A878 0%, transparent 45%), radial-gradient(circle at 80% 70%, #C2A878 0%, transparent 45%)'
        }} />
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="flex items-center justify-center gap-2 text-[11px] tracking-[0.4em] uppercase text-[#C2A878]">
            <Link to="/" className="hover:text-[#F5F1EA] transition-colors">Home</Link>
            <span className="opacity-50">/</span>
            <span>Shop</span>
          </div>
          <h1 className="font-luxury-display mt-4 text-4xl leading-none text-white sm:text-5xl lg:text-6xl">
            {categoryParam === 'All' ? 'Shop All' : categoryParam}
          </h1>
          <div className="mx-auto mt-5 h-px w-16 bg-[#C2A878]/50" />
          <p className="text-[#F5F1EA]/60 mt-5 text-sm tracking-wide">
            {totalCount} premium {totalCount === 1 ? 'piece' : 'pieces'} curated for you
          </p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search + Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B7355]" />
            <input
              value={searchParam}
              onChange={e => updateParams({ q: e.target.value })}
              placeholder="Search products..."
              className="w-full pl-11 pr-10 py-3.5 bg-white rounded-full border border-[#C2A878]/25 outline-none shadow-sm transition-all focus:border-[#8B7355] focus:shadow-md focus:ring-4 focus:ring-[#C2A878]/10 text-sm placeholder:text-[#B5A48C]"
            />
            {searchParam && (
              <button
                onClick={() => updateParams({ q: '' })}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8B7355] hover:text-[#2C2C2C] transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="relative">
            <select
              value={sortParam}
              onChange={e => updateParams({ sort: e.target.value })}
              className="appearance-none w-full sm:w-auto pl-5 pr-10 py-3.5 bg-white border border-[#C2A878]/25 rounded-full text-sm text-[#5C4B3C] outline-none shadow-sm cursor-pointer transition-all focus:border-[#8B7355] focus:ring-4 focus:ring-[#C2A878]/10"
            >
              {sortOptions.map(o => <option key={o}>{o}</option>)}
            </select>
            <ChevronDown size={14} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#8B7355]" />
          </div>

          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`relative flex items-center justify-center gap-2 px-6 py-3.5 text-sm rounded-full transition-all shadow-sm ${
              filtersOpen ? 'bg-[#2C2C2C] text-white' : 'bg-[#5C4B3C] text-white hover:bg-[#2C2C2C]'
            }`}
          >
            <SlidersHorizontal size={14} /> Filters
            {activeFilterCount > 0 && (
              <span className="flex items-center justify-center w-4 h-4 rounded-full bg-[#C2A878] text-[10px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Active filter chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {categoryParam !== 'All' && (
              <FilterChip label={categoryParam} onRemove={() => updateParams({ category: 'All' })} />
            )}
            {searchParam && (
              <FilterChip label={`"${searchParam}"`} onRemove={() => updateParams({ q: '' })} />
            )}
            {(minParam > 0 || maxParam < 10000) && (
              <FilterChip
                label={`${formatCurrency(minParam, { minimumFractionDigits: 0 })} – ${formatCurrency(maxParam, { minimumFractionDigits: 0 })}`}
                onRemove={() => { setPriceMin(0); setPriceMax(10000); updateParams({ min: 0, max: 10000 }); }}
              />
            )}
            <button onClick={clearAll} className="text-xs font-semibold text-[#8B7355] hover:text-[#2C2C2C] underline underline-offset-2 transition-colors ml-1">
              Clear all
            </button>
          </div>
        )}

        {/* Filter Panel */}
        <AnimatePresence>
          {filtersOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden mb-8">
              <div className="bg-white rounded-2xl p-6 border border-[#C2A878]/20 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Tag size={14} className="text-[#8B7355]" />
                  <p className="text-xs font-semibold tracking-widest uppercase text-[#8B7355]">
                    Price Range
                  </p>
                </div>
                <p className="text-lg font-display text-[#2C2C2C] mb-4">
                  {formatCurrency(priceMin, { minimumFractionDigits: 0 })} — {formatCurrency(priceMax, { minimumFractionDigits: 0 })}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                  <input type="range" min="0" max="10000" value={priceMax}
                    onChange={e => setPriceMax(+e.target.value)}
                    className="w-full accent-[#5C4B3C]" />
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => { setPriceMin(0); setPriceMax(10000); updateParams({ min: 0, max: 10000 }); }}
                      className="px-4 py-2 border border-[#C2A878]/30 text-[#8B7355] text-xs rounded-full hover:border-[#5C4B3C] hover:text-[#2C2C2C] transition-colors whitespace-nowrap"
                    >
                      Reset
                    </button>
                    <button
                      onClick={() => updateParams({ min: priceMin, max: priceMax })}
                      className="px-5 py-2 bg-[#5C4B3C] text-white text-xs rounded-full hover:bg-[#2C2C2C] transition-colors whitespace-nowrap"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category Tabs — driven by Supabase */}
        <div className="flex gap-2 flex-wrap mb-8">
          {categories.map(c => (
            <button
              key={c.slug ?? c.name}
              onClick={() => updateParams({ category: c.name })}
              className={`px-5 py-2 text-xs tracking-widest uppercase rounded-full transition-all duration-200 ${
                categoryParam === c.name
                  ? 'bg-[#5C4B3C] text-white shadow-sm shadow-[#5C4B3C]/20'
                  : 'bg-white text-[#8B7355] border border-[#C2A878]/30 hover:border-[#5C4B3C] hover:text-[#2C2C2C]'
              }`}
            >
              {c.name}
              {typeof c.productCount === 'number' && (
                <span className={`ml-1.5 ${categoryParam === c.name ? 'text-white/60' : 'text-[#B5A48C]'}`}>
                  {c.productCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Results count */}
        <div ref={gridRef} className="flex items-center justify-between mb-6 scroll-mt-24">
          <p className="text-sm text-[#8B7355]">
            {loading ? 'Loading products...' : `${totalCount} ${totalCount === 1 ? 'product' : 'products'} found`}
          </p>
          {!loading && totalPages > 1 && (
            <p className="hidden sm:block text-xs text-[#B5A48C]">Page {pageParam} of {totalPages}</p>
          )}
        </div>
        {error && <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

        {/* Grid */}
        {!loading && products.length > 0 ? (
          <motion.div
            key={`${categoryParam}-${sortParam}-${searchParam}-${minParam}-${maxParam}-${pageParam}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
          >
            {products.map(p => <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />)}
          </motion.div>
        ) : !loading ? (
          <div className="text-center py-24 px-4">
            <div className="w-16 h-16 rounded-full bg-[#F5F1EA] flex items-center justify-center mx-auto mb-5">
              <PackageSearch size={26} className="text-[#C2A878]" strokeWidth={1.5} />
            </div>
            <p className="font-display text-2xl text-[#2C2C2C]">No products found</p>
            <p className="text-sm text-[#8B7355] mt-2 max-w-sm mx-auto">
              Try adjusting your search or filters — or browse our full collection instead.
            </p>
            <button
              onClick={clearAll}
              className="mt-6 px-6 py-2.5 bg-[#5C4B3C] text-white text-sm rounded-full hover:bg-[#2C2C2C] transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-14">
            <button
              disabled={pageParam <= 1}
              onClick={() => updateParams({ page: pageParam - 1 }, false)}
              aria-label="Previous page"
              className="w-9 h-9 rounded-full border border-[#C2A878]/30 flex items-center justify-center text-[#8B7355] hover:border-[#5C4B3C] hover:text-[#2C2C2C] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            {pages.map((p, i) =>
              p === '…' ? (
                <span key={`gap-${i}`} className="w-9 h-9 flex items-center justify-center text-xs text-[#B5A48C]">…</span>
              ) : (
                <button
                  key={p}
                  onClick={() => updateParams({ page: p }, false)}
                  aria-current={p === pageParam ? 'page' : undefined}
                  className={`w-9 h-9 rounded-full text-xs font-bold transition-all ${
                    p === pageParam
                      ? 'bg-[#5C4B3C] text-white shadow-sm shadow-[#5C4B3C]/30'
                      : 'border border-[#C2A878]/30 text-[#8B7355] hover:border-[#5C4B3C] hover:text-[#2C2C2C]'
                  }`}
                >
                  {p}
                </button>
              )
            )}
            <button
              disabled={pageParam >= totalPages}
              onClick={() => updateParams({ page: pageParam + 1 }, false)}
              aria-label="Next page"
              className="w-9 h-9 rounded-full border border-[#C2A878]/30 flex items-center justify-center text-[#8B7355] hover:border-[#5C4B3C] hover:text-[#2C2C2C] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {quickViewProduct && <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />}
    </div>
  );
}

function FilterChip({ label, onRemove }) {
  return (
    <span className="flex items-center gap-1.5 pl-3.5 pr-2 py-1.5 bg-white border border-[#C2A878]/30 rounded-full text-xs text-[#2C2C2C]">
      {label}
      <button onClick={onRemove} aria-label={`Remove ${label} filter`} className="p-0.5 text-[#8B7355] hover:text-[#2C2C2C] transition-colors">
        <X size={12} />
      </button>
    </span>
  );
}
