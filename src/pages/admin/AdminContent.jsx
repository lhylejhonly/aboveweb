import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Eye, Image, FileText, Megaphone, BookOpen } from 'lucide-react';
import { formatCurrency } from '../../lib/currency';

const SECTIONS = [
  { key: 'banners', label: 'Banners', icon: Image },
  { key: 'announcements', label: 'Announcements', icon: Megaphone },
  { key: 'blog', label: 'Blog Posts', icon: BookOpen },
];

const MOCK_CONTENT = {
  banners: [
    { id: 1, title: 'Summer Collection 2025', subtitle: 'New Arrivals', status: 'active', image: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=400&q=80' },
    { id: 2, title: 'Core Collection Drop', subtitle: 'Shop Now', status: 'draft', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80' },
  ],
  announcements: [
    { id: 1, title: `Free shipping on orders over ${formatCurrency(100, { minimumFractionDigits: 0 })}`, subtitle: 'Offer valid until June 30', status: 'active', image: null },
    { id: 2, title: 'New lookbook dropping Friday', subtitle: 'Stay tuned on Instagram', status: 'scheduled', image: null },
  ],
  blog: [
    { id: 1, title: 'The Art of Streetwear Layering', subtitle: 'Style Guide', status: 'published', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&q=80' },
    { id: 2, title: 'Above Apparel SS25 Preview', subtitle: 'Brand Story', status: 'draft', image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80' },
  ],
};

const statusColor = {
  active: 'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  published: 'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  draft: 'bg-amber-50 text-amber-700 border-amber-200',
  scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
};

export default function AdminContent() {
  const [activeSection, setActiveSection] = useState('banners');
  const items = MOCK_CONTENT[activeSection];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">CMS</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Content Management</h1>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2C2C2C]">
          <Plus size={16} /> Add Content
        </button>
      </div>

      <div className="flex gap-2">
        {SECTIONS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setActiveSection(key)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${activeSection === key ? 'bg-[#6B5B4B] text-white' : 'bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/30 text-[#6B5B4B]'}`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20">
            {item.image && (
              <img src={item.image} alt={item.title} className="h-40 w-full object-cover" />
            )}
            {!item.image && (
              <div className="h-40 bg-gradient-to-br from-[#F5F2EC] to-[#E8E0D5] flex items-center justify-center">
                <FileText size={32} className="text-[#B89F7A]" />
              </div>
            )}
            <div className="p-4">
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="font-bold text-[#2C2C2C] dark:text-white">{item.title}</p>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold capitalize ${statusColor[item.status]}`}>
                  {item.status}
                </span>
              </div>
              <p className="text-sm text-[#B89F7A]">{item.subtitle}</p>
              <div className="mt-4 flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[#B89F7A]/30 py-2 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B]">
                  <Edit size={12} /> Edit
                </button>
                <button className="flex items-center justify-center gap-1.5 rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B]">
                  <Eye size={12} />
                </button>
                <button className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-[#C45A5A] hover:bg-red-50">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
