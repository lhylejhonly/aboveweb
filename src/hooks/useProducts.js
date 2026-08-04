import { useEffect, useMemo, useState } from 'react';
import { products as fallbackProducts } from '../data/products';
import { getProducts } from '../services/productsService';

export function useProducts() {
  const [products, setProducts] = useState(fallbackProducts);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      setLoading(true);
      const { data, error: loadError } = await getProducts();

      if (!mounted) return;

      if (loadError) {
        setError(loadError.message);
        setProducts(fallbackProducts);
      } else {
        setError('');
        setProducts(data ?? []);
      }

      setLoading(false);
    }

    loadProducts();

    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(products.map(product => product.category).filter(Boolean))];
    return ['All', ...uniqueCategories];
  }, [products]);

  return { products, categories, loading, error };
}
