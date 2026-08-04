import { Heart } from 'lucide-react';
import { useCart } from '../context/useCart';
import ProductCard from '../components/ProductCard';
import { Link } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';

export default function Wishlist() {
  const { wishlist } = useCart();
  const { products, loading } = useProducts();
  const items = products.filter(p => wishlist.includes(p.id));

  return (
    <div className="min-h-screen">
      <div className="bg-[#2C2C2C] py-16 text-center">
        <h1 className="font-display text-4xl font-bold text-white">Wishlist</h1>
        <p className="text-[#F5F1EA]/60 mt-2">{items.length} saved items</p>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="text-center py-20">
            <p className="text-sm uppercase tracking-widest text-[#8B7355]">Loading wishlist...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <Heart size={48} className="text-[#C2A878] mx-auto mb-4" />
            <p className="font-display text-2xl text-[#8B7355]">Your wishlist is empty</p>
            <Link to="/shop" className="mt-6 inline-block px-6 py-3 bg-[#5C4B3C] text-white text-sm rounded-full hover:bg-[#2C2C2C] transition-colors">
              Discover Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
