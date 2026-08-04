insert into public.products
  (id, name, category, price, original_price, image, badge, rating, reviews, colors, sizes)
values
  (1, 'Desert Sand Tee', 'T-Shirts', 45, 60, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80', 'New', 4.8, 124, array['#C2A878','#5C4B3C','#2C2C2C'], array['XS','S','M','L','XL','XXL']),
  (2, 'Oversized Earth Hoodie', 'Hoodies', 95, 120, 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600&q=80', 'Best Seller', 4.9, 238, array['#8B7355','#F5F1EA','#2C2C2C'], array['S','M','L','XL','XXL']),
  (3, 'Taupe Cargo Jacket', 'Jackets', 145, 180, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80', 'Sale', 4.7, 89, array['#8B7355','#5C4B3C'], array['S','M','L','XL']),
  (4, 'Above Classic Cap', 'Accessories', 35, null, 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600&q=80', null, 4.6, 67, array['#5C4B3C','#C2A878','#2C2C2C'], array['One Size']),
  (5, 'Cream Oversized Tee', 'Oversized Tees', 55, null, 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&q=80', 'New', 4.8, 156, array['#F5F1EA','#C2A878','#5C4B3C'], array['XS','S','M','L','XL','XXL']),
  (6, 'Brown Cargo Pants', 'Pants', 110, 135, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80', 'Sale', 4.5, 72, array['#5C4B3C','#8B7355'], array['28','30','32','34','36']),
  (7, 'Sand Knit Sweater', 'Hoodies', 85, null, 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80', null, 4.7, 93, array['#C2A878','#F5F1EA'], array['XS','S','M','L','XL']),
  (8, 'Minimalist Tote Bag', 'Accessories', 40, null, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80', 'New', 4.9, 201, array['#C2A878','#5C4B3C','#2C2C2C'], array['One Size'])
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  price = excluded.price,
  original_price = excluded.original_price,
  image = excluded.image,
  badge = excluded.badge,
  rating = excluded.rating,
  reviews = excluded.reviews,
  colors = excluded.colors,
  sizes = excluded.sizes,
  updated_at = now();
