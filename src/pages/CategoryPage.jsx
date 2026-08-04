import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

// /category/:slug → redirects to /shop?category=<name>
// The slug is matched against Supabase categories to get the display name.
import { fetchActiveCategoriesWithProductCounts } from '../services/categoriesService';

export default function CategoryPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchActiveCategoriesWithProductCounts().then(({ data }) => {
      const match = (data ?? []).find(c => c.slug === slug);
      if (match) {
        navigate(`/shop?category=${encodeURIComponent(match.name)}`, { replace: true });
      } else {
        navigate('/shop', { replace: true });
      }
    });
  }, [slug, navigate]);

  return null;
}
