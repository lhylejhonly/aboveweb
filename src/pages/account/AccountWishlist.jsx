import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/useCart';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import ProductCard from '../../components/ProductCard';

export default function AccountWishlist() {
  const { user } = useAuth();
  useCart();
  const [dbItems, setDbItems]   = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured || !user) { setLoading(false); return; }
    supabase.from('wishlist_items').select('product_id, products(*)').eq('user_id', user.id)
      .then(({ data }) => { setDbItems(data?.map(d => d.products).filter(Boolean) ?? []); setLoading(false); });
  }, [user]);

  // Fall back to local wishlist if no DB items
  const items = dbItems.length > 0 ? dbItems : [];

  if (loading) return <div className="py-20 text-center"><div className="w-6 h-6 border-2 border-[#8B7355] border-t-transparent rounded-full animate-spin mx-auto" /></div>;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm px-6 py-5">
        <h2 className="font-semibold text-[#2C2C2C]">Wishlist <span className="text-[#8B7355] font-normal text-sm">({items.length} items)</span></h2>
      </div>
      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm py-20 text-center">
          <Heart size={40} className="text-[#C2A878] mx-auto mb-4" />
          <p className="font-display text-xl text-[#8B7355] mb-2">Your wishlist is empty</p>
          <p className="text-sm text-[#8B7355] mb-5">Save products you love and find them here.</p>
          <Link to="/shop" className="inline-block px-6 py-2.5 bg-[#5C4B3C] text-white text-sm rounded-full hover:bg-[#2C2C2C] transition-colors">
            Discover Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
