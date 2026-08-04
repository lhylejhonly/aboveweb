import { motion } from 'framer-motion';
import { lookbook } from '../data/products';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const seasons = [
  { name: 'Earth & Stone', desc: 'Grounded in nature, elevated in craft. Earthy palettes meet premium construction.', img: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80' },
  { name: 'Urban Nomad', desc: 'For the soul that moves between worlds. Versatile pieces for the modern wanderer.', img: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&q=80' },
];

export default function Lookbook() {
  return (
    <div className="min-h-screen">
      <div className="bg-[#2C2C2C] py-16 text-center sm:py-20">
        <span className="text-xs tracking-[0.45em] uppercase text-[#D4B483]">Season 2025</span>
        <h1 className="font-luxury-display mt-4 text-4xl leading-none text-white sm:text-5xl lg:text-6xl">Lookbook</h1>
        <p className="mt-5 text-sm tracking-[0.04em] text-[#F5F1EA]/60">Curated stories in fabric and form</p>
      </div>

      {/* Featured Seasons */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="space-y-16">
          {seasons.map((season, i) => (
            <motion.div key={season.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className={`grid grid-cols-1 lg:grid-cols-2 gap-8 items-center ${i % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}>
              <div className={i % 2 !== 0 ? 'lg:order-2' : ''}>
                <img src={season.img} alt={season.name} className="w-full h-[500px] object-cover rounded-2xl shadow-xl" />
              </div>
              <div className={`${i % 2 !== 0 ? 'lg:order-1' : ''} space-y-4`}>
                <span className="text-xs tracking-[0.4em] uppercase text-[#8B7355]">Collection 0{i + 1}</span>
                <h2 className="font-display text-4xl font-bold text-[#2C2C2C]">{season.name}</h2>
                <p className="text-[#8B7355] leading-relaxed text-lg">{season.desc}</p>
                <Link to="/shop" className="inline-flex items-center gap-2 text-[#5C4B3C] font-semibold hover:gap-4 transition-all">
                  Shop This Look <ArrowRight size={16} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Grid Gallery */}
      <section className="bg-[#2C2C2C] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl font-bold text-white">The Gallery</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {lookbook.map((item, i) => (
              <motion.div key={item.id} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="relative group overflow-hidden rounded-xl" style={{ height: '300px' }}>
                <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C2C2C]/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                  <p className="font-display text-white text-xl font-bold">{item.title}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 text-center bg-[#C2A878]">
        <h2 className="font-display text-3xl font-bold text-white mb-4">Wear the Story</h2>
        <Link to="/shop" className="inline-flex items-center gap-2 px-8 py-4 bg-[#5C4B3C] text-white font-semibold tracking-widest uppercase text-sm rounded-full hover:bg-[#2C2C2C] transition-all">
          Shop Now <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
