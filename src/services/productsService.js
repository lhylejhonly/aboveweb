import { supabase } from '../lib/supabaseClient';

export function normalizeProduct(product) {
  return {
    ...product,
    price: Number(product.price ?? 0),
    originalPrice: product.original_price == null ? null : Number(product.original_price),
    rating: Number(product.rating ?? 0),
    reviews: Number(product.reviews ?? 0),
    stock: Number(product.stock ?? 0),
    low_stock_alert: Number(product.low_stock_alert ?? 5),
    colors: Array.isArray(product.colors) ? product.colors : [],
    sizes: Array.isArray(product.sizes) ? product.sizes : [],
  };
}

export async function getProducts() {
  if (!supabase) return { data: null, error: new Error('Supabase is not configured') };
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });
  return { data: data?.map(normalizeProduct) ?? null, error };
}

export async function getProductById(id) {
  if (!supabase) return { data: null, error: new Error('Supabase is not configured') };
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();
  return { data: data ? normalizeProduct(data) : null, error };
}

// PAGE_SIZE used across paginated queries
export const PAGE_SIZE = 12;

/**
 * Fetch products with optional category filter, sorting, price range and pagination.
 * Returns { data, count, error }
 */
export async function getProductsPaginated({
  category = null,   // category name string or null for all
  sort = 'Newest',
  minPrice = 0,
  maxPrice = 10000,
  search = '',
  page = 1,
} = {}) {
  if (!supabase) return { data: [], count: 0, error: new Error('Supabase is not configured') };

  let query = supabase
    .from('products')
    .select('*', { count: 'exact' })
    .eq('is_active', true)
    .gte('price', minPrice)
    .lte('price', maxPrice);

  if (category && category !== 'All') query = query.eq('category', category);
  if (search) query = query.ilike('name', `%${search}%`);

  if (sort === 'Price: Low to High') query = query.order('price', { ascending: true });
  else if (sort === 'Price: High to Low') query = query.order('price', { ascending: false });
  else if (sort === 'Popular') query = query.order('reviews', { ascending: false });
  else query = query.order('created_at', { ascending: false });

  const from = (page - 1) * PAGE_SIZE;
  query = query.range(from, from + PAGE_SIZE - 1);

  const { data, count, error } = await query;
  return { data: data?.map(normalizeProduct) ?? [], count: count ?? 0, error };
}
