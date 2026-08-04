import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Layers } from 'lucide-react';

const INITIAL = [
  { id: 1, name: 'Core Collection', description: 'Everyday essentials built for longevity.', products: 12, status: 'active', season: 'Evergreen', image: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=400&q=80' },
  { id: 2, name: 'Summer Drop 2025', description: 'Lightweight pieces for warm seasons.', products: 8, status: 'active', season: 'SS25', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80' },
  { id: 3, name: 'Winter Essentials', description: 'Heavyweight fabrics for cold-weather layering.', products: 10, status: 'draft', season: 'FW25', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=80' },
  { id: 4, name: 'Limited Drop Vol.4', description: 'Exclusive run, limited quantities.', products: 5, status: 'archived', season: 'Limited', image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80' },
];

const statusColor = {
  active: 'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  draft: 'bg-amber-50 text-amber-700 border-amber-200',
  archived: 'bg-gray-100 text-gray-500 border-gray-200',
};

export default function AdminCollections() {
  const [collections, setCollections] = useState(INITIAL);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Catalog</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Collections</h1>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2C2C2C]">
          <Plus size={16} /> New Collection
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((c) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3, boxShadow: '0 12px 32px rgba(107,91,75,0.12)' }}
            className="overflow-hidden rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 transition-all duration-200">
            <div className="relative h-44 overflow-hidden">
              <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-3 left-4">
                <span className="rounded-full bg-white/20 backdrop-blur-sm border border-white/30 px-2.5 py-0.5 text-xs font-semibold text-white">{c.season}</span>
              </div>
              <div className="absolute right-3 top-3">
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusColor[c.status]}`}>{c.status}</span>
              </div>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-[#2C2C2C] dark:text-white">{c.name}</h3>
              <p className="mt-1 text-sm text-[#B89F7A]">{c.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-sm text-[#6B5B4B]">
                  <Layers size={14} />
                  <span className="font-semibold">{c.products}</span>
                  <span className="text-[#B89F7A]">products</span>
                </div>
                <div className="flex gap-1.5">
                  <button className="h-8 w-8 grid place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]"><Edit size={13} /></button>
                  <button onClick={() => setCollections((p) => p.filter((x) => x.id !== c.id))}
                    className="h-8 w-8 grid place-items-center rounded-xl border border-red-200 text-[#C45A5A] hover:bg-red-50"><Trash2 size={13} /></button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
