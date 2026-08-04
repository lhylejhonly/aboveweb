import { supabase } from '../lib/supabaseClient';

function safeNumber(n) {
  const v = Number(n ?? 0);
  return Number.isFinite(v) ? v : 0;
}

function normalizeImageUrl(imageUrl) {
  if (!imageUrl) return null;
  if (typeof imageUrl !== 'string') return null;

  const v = imageUrl.trim();
  if (!v) return null;

  // If already absolute (http/https), keep.
  if (/^https?:\/\//i.test(v)) return v;

  // Allow data URLs.
  if (/^data:/i.test(v)) return v;

  // If this is a storage URL already, keep.
  if (v.includes('/storage/v1/object/public/')) return v;

  // If admin stored only the object path for Supabase public bucket,
  // convert it into a full public URL.
  // Example stored values:
  //   "banner_image" = "categories/foo.png"  (bucket/object path)
  //   "banner_image" = "/categories/foo.png" (same)
  //
  // This requires the bucket name to be known. In your system, it’s
  // usually "categories" or "category-images".
  // Since we can't infer the bucket from the DB value alone, we do a safe
  // heuristic: if the path already includes the bucket, keep as-is.

  const trimmed = v.replace(/^\//, '');
  const normalizedExt = trimmed.replace(/\.[a-z]+$/i, (m) => m.toLowerCase());

  const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
  const looksLikeBucketPrefixed = /^[^/]+\/(.+)$/.test(normalizedExt) && normalizedExt.split('/').length >= 2;

  return looksLikeBucketPrefixed && SUPABASE_URL
    ? `${SUPABASE_URL}/storage/v1/object/public/${normalizedExt}`
    : normalizedExt;
}





export async function fetchActiveCategoriesWithProductCounts() {
  if (!supabase) {
    return { data: [], error: new Error('Supabase is not configured') };
  }

  // Fetch categories without pinning to one schema version. Some project SQL
  // uses is_active/display_order/image_url while admin-schema.sql uses
  // status/sort_order/banner_image.
  const { data: categories, error: catErr } = await supabase
    .from('categories')
    .select('*');

  if (catErr) return { data: [], error: catErr };

  const activeCategories = (categories ?? [])
    .filter((c) => (Object.hasOwn(c, 'is_active') ? c.is_active !== false : c.status !== 'archived'))
    .sort((a, b) => safeNumber(a.display_order ?? a.sort_order) - safeNumber(b.display_order ?? b.sort_order));

  if (activeCategories.length === 0) {
    return {
      data: [],
      error: null,
    };
  }

  const { data: products, error: countsErr } = await supabase
    .from('products')
    .select('category')
    .eq('is_active', true);

  if (countsErr) {


    // Fall back: still show categories but without counts.
    return { data: activeCategories.map((c) => mapCategory(c, 0)), error: countsErr };
  }

  const countsMap = new Map();
  for (const product of products ?? []) {
    const key = String(product.category ?? '');
    if (key) countsMap.set(key, safeNumber(countsMap.get(key)) + 1);
  }

  const mapped = activeCategories.map((c) => {
    const key = String(c.name ?? '').toLowerCase();
    const count = safeNumber(countsMap.get(key));
    return mapCategory(c, count);
  });

  return { data: mapped, error: null };
}

function mapCategory(c, productCount) {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description ?? null,
    // Admin UI stores `image_url`, admin-schema seeds `banner_image`.
    // Also support common naming variants so categories render reliably.
    image: normalizeImageUrl(
      c.image_url ||
        c.banner_image ||
        c.image ||
        c.imageUrl ||
        c.banner_image_url ||
        c.bannerImageUrl ||
        null
    ) ?? null,

    display_order: c.display_order ?? c.sort_order ?? 0,
    productCount: safeNumber(productCount),
  };
}

