import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { fetchActiveCategoriesWithProductCounts } from '../services/categoriesService';

const PLACEHOLDER_SKELETON = [0, 1, 2, 3];

export function useCategoriesRealtime() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const mountedRef = useRef(false);
  const debounceRef = useRef(null);

  async function load() {
    setLoading(true);
    const { data, error: loadError } = await fetchActiveCategoriesWithProductCounts();
    if (!mountedRef.current) return;

    if (loadError) {
      setError(loadError.message || 'Failed to load categories');
      setCategories(data ?? []);
    } else {
      setError('');
      setCategories(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    mountedRef.current = true;
    load();
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);


  useEffect(() => {
    if (!supabase) return;

    const scheduleReload = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        load();
      }, 300);
    };

    const categoriesChannel = supabase
      .channel('categories-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories' },
        () => scheduleReload()
      )
      .subscribe();

    const productsChannel = supabase
      .channel('products-realtime-counters')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          // If product changes affect category counts, reload.
          // We keep it simple + safe: reload on any product write.
          scheduleReload();
        }
      )

      .subscribe();

    return () => {
      supabase.removeChannel(categoriesChannel);
      supabase.removeChannel(productsChannel);
    };
  }, []);


  const skeleton = useMemo(() => PLACEHOLDER_SKELETON.map((i) => i), []);

  return { categories, loading, error, skeleton };
}

