import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Edit, Trash2, Copy, X, Save,
  ImageUp, Tag, Package, PhilippinePeso, Globe, CheckCircle,
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { formatCurrency } from '../../lib/currency';

const CATEGORIES = ['T-Shirts', 'Oversized Tees', 'Hoodies', 'Pants', 'Jackets', 'Accessories'];
const COLLECTIONS = ['Summer 2025', 'Winter Essentials', 'Core Collection', 'Limited Drop'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const STATUSES = ['published', 'draft', 'archived'];
const BADGES = ['', 'New', 'Best Seller', 'Sale', 'Limited'];
const IMAGE_BUCKET = 'product-images';

const emptyForm = {
  name: '', description: '', category: 'T-Shirts', collection: '', tags: '',
  sku: '', barcode: '', price: '', sale_price: '', cost_price: '',
  stock: '0', low_stock_alert: '5', sizes: [], colors: '#2C2C2C',
  warehouse_location: '', images: [], featured_image: 0,
  meta_title: '', meta_description: '', slug: '',
  status: 'published', badge: '', is_featured: false, is_active: true,
};

const TABS = [
  { id: 'basic',     label: 'Basic Info',  icon: Tag },
  { id: 'pricing',   label: 'Pricing',     icon: PhilippinePeso },
  { id: 'inventory', label: 'Inventory',   icon: Package },
  { id: 'images',    label: 'Images',      icon: ImageUp },
  { id: 'seo',       label: 'SEO',         icon: Globe },
];

const statusColor = {
  published: 'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  draft:     'bg-amber-50 text-amber-700 border-amber-200',
  archived:  'bg-gray-100 text-gray-500 border-gray-200',
};

function getProductImages(product) {
  const images = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
  if (images.length) return images;
  return product.image ? [product.image] : [];
}

function getSaveErrorMessage(error) {
  const message = error?.message || 'Error saving product.';

  if (message.includes("Could not find") && message.includes("schema cache")) {
    return `${message} Run supabase/migrate-admin.sql in the Supabase SQL Editor, then refresh this page.`;
  }

  if (message.toLowerCase().includes('row-level security')) {
    return `${message} Make sure your account role is admin and run supabase/fix-products-rls.sql if updates are blocked.`;
  }

  return message;
}

function Input({ label, ...props }) {
  return (
    <div>
      {label && <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">{label}</label>}
      <input
        {...props}
        className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] dark:bg-[#2a2720] dark:text-white px-4 py-2.5 text-sm outline-none focus:border-[#6B5B4B] focus:bg-white dark:focus:bg-[#1e1c18] transition-colors"
      />
    </div>
  );
}

function Textarea({ label, ...props }) {
  return (
    <div>
      {label && <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">{label}</label>}
      <textarea
        {...props}
        rows={3}
        className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] dark:bg-[#2a2720] dark:text-white px-4 py-2.5 text-sm outline-none focus:border-[#6B5B4B] focus:bg-white transition-colors resize-none"
      />
    </div>
  );
}

function Select({ label, children, ...props }) {
  return (
    <div>
      {label && <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">{label}</label>}
      <select
        {...props}
        className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] dark:bg-[#2a2720] dark:text-white px-4 py-2.5 text-sm outline-none focus:border-[#6B5B4B] appearance-none cursor-pointer"
      >
        {children}
      </select>
    </div>
  );
}

function StockBadge({ stock, threshold = 5 }) {
  const count = Number(stock ?? 0);

  if (count === 0)
    return (
      <div className="flex flex-col gap-0.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2 py-0.5 text-[11px] font-semibold text-[#C45A5A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C45A5A]" /> Out of Stock
        </span>
        <span className="text-xs font-bold text-[#C45A5A] pl-1">0 units</span>
      </div>
    );
  if (count <= threshold)
    return (
      <div className="flex flex-col gap-0.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Low Stock
        </span>
        <span className="text-xs font-bold text-amber-600 pl-1">{count} units</span>
      </div>
    );
  return (
    <div className="flex flex-col gap-0.5">
      <span className="inline-flex items-center gap-1 rounded-full bg-[#4D7C5A]/10 border border-[#4D7C5A]/20 px-2 py-0.5 text-[11px] font-semibold text-[#4D7C5A]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4D7C5A]" /> In Stock
      </span>
      <span className="text-xs font-bold text-[#2C2C2C] dark:text-white pl-1">{count} units</span>
    </div>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [activeTab, setActiveTab] = useState('basic');
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selected, setSelected] = useState([]);
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const [{ data }, { data: categoryRows }] = await Promise.all([
      supabase?.from('products').select('*').order('created_at', { ascending: false }) ?? { data: [] },
      supabase?.from('categories').select('*') ?? { data: [] },
    ]);
    setProducts(data ?? []);
    const activeCategories = (categoryRows ?? [])
      .filter((category) => (
        Object.hasOwn(category, 'is_active')
          ? category.is_active !== false
          : category.status !== 'archived'
      ))
      .sort((a, b) => Number(a.display_order ?? a.sort_order ?? 0) - Number(b.display_order ?? b.sort_order ?? 0))
      .map((category) => category.name)
      .filter(Boolean);
    setCategories(activeCategories.length ? activeCategories : CATEGORIES);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setForm(emptyForm); setImageFiles([]); setImagePreviews([]);
    setEditingId(null); setActiveTab('basic'); setModalOpen(true);
  };

  const openEdit = (p) => {
    const productImages = getProductImages(p);
    setForm({
      name: p.name ?? '', description: p.description ?? '',
      category: p.category ?? 'T-Shirts', collection: p.collection ?? '',
      tags: Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags ?? ''),
      sku: p.sku ?? '', barcode: p.barcode ?? '',
      price: p.price ?? '', sale_price: p.sale_price ?? '',
      cost_price: p.cost_price ?? '', stock: p.stock ?? '0',
      low_stock_alert: p.low_stock_alert ?? '5',
      sizes: Array.isArray(p.sizes) ? p.sizes : [],
      colors: Array.isArray(p.colors) ? p.colors.join(',') : (p.colors ?? ''),
      warehouse_location: p.warehouse_location ?? '',
      images: productImages, featured_image: Math.min(Number(p.featured_image ?? 0), Math.max(productImages.length - 1, 0)),
      meta_title: p.meta_title ?? '', meta_description: p.meta_description ?? '',
      slug: p.slug ?? '', status: p.status ?? 'published', badge: p.badge ?? '',
      is_featured: p.is_featured ?? false, is_active: p.is_active ?? true,
    });
    setImageFiles([]); setImagePreviews(productImages);
    setEditingId(p.id); setActiveTab('basic'); setModalOpen(true);
  };

  const f = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const toggleSize = (s) => f('sizes', form.sizes.includes(s) ? form.sizes.filter((x) => x !== s) : [...form.sizes, s]);

  const handleImageDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer?.files ?? e.target.files ?? []).filter((f) => f.type.startsWith('image/'));
    setImageFiles((prev) => [...prev, ...files]);
    setImagePreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const removePreview = (i) => {
    setImagePreviews((prev) => prev.filter((_, idx) => idx !== i));
    setImageFiles((prev) => {
      const removedBlobCount = imagePreviews.slice(0, i + 1).filter((src) => src?.startsWith('blob:')).length;
      if (!imagePreviews[i]?.startsWith('blob:')) return prev;
      const fileIndex = removedBlobCount - 1;
      return prev.filter((_, idx) => idx !== fileIndex);
    });
    setForm((prev) => {
      if (prev.featured_image === i) return { ...prev, featured_image: 0 };
      if (prev.featured_image > i) return { ...prev, featured_image: prev.featured_image - 1 };
      return prev;
    });
  };

  const uploadImages = async (files) => {
    const urls = [];
    for (const file of files) {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, file, { cacheControl: '3600', upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    return urls;
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return showToast('Product name is required.', 'error');
    if (!form.price)        return showToast('Price is required.', 'error');
    setSaving(true);
    try {
      const uploadedUrls = imageFiles.length ? await uploadImages(imageFiles) : [];
      const existingUrls = imagePreviews.filter((p) => p.startsWith('http'));
      const allImages = [...existingUrls, ...uploadedUrls];
      const featuredImageIndex = Math.min(Number(form.featured_image || 0), Math.max(allImages.length - 1, 0));
      const payload = {
        name:               form.name.trim(),
        description:        form.description || null,
        category:           form.category,
        collection:         form.collection || null,
        tags:               form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        sku:                form.sku || null,
        barcode:            form.barcode || null,
        price:              Number(form.price),
        original_price:     form.sale_price ? Number(form.price) : null,
        sale_price:         form.sale_price ? Number(form.sale_price) : null,
        cost_price:         form.cost_price ? Number(form.cost_price) : null,
        stock:              Number(form.stock || 0),
        low_stock_alert:    Number(form.low_stock_alert || 5),
        sizes:              form.sizes,
        colors:             form.colors.split(',').map((c) => c.trim()).filter(Boolean),
        warehouse_location: form.warehouse_location || null,
        image:              allImages[featuredImageIndex] || allImages[0] || '',
        images:             allImages,
        featured_image:     featuredImageIndex,
        meta_title:         form.meta_title || null,
        meta_description:   form.meta_description || null,
        slug:               form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        badge:              form.badge || null,
        status:             form.status,
        is_featured:        form.is_featured,
        is_active:          form.status === 'published',
        updated_at:         new Date().toISOString(),
      };

      if (editingId) {
        const { data, error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingId)
          .select()
          .single();
        if (error) throw error;
        // update local state immediately — no full reload needed
        setProducts(prev => prev.map(p => p.id === editingId ? { ...p, ...data } : p));
      } else {
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
        load();
      }

      showToast(editingId ? '✅ Product updated.' : '✅ Product created.');
      setModalOpen(false);
    } catch (err) {
      showToast(getSaveErrorMessage(err), 'error');
    }
    setSaving(false);
  };

    const duplicate = async (p) => {
    const { id: _id, created_at: _created_at, updated_at: _updated_at, ...rest } = p;
    await supabase?.from('products').insert({ ...rest, name: `${p.name} (Copy)`, sku: null });
    showToast('Product duplicated.');
    load();
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    await supabase?.from('products').delete().eq('id', deleteConfirm.id);
    showToast('Product deleted.');
    setDeleteConfirm(null);
    load();
  };

  const bulkDelete = async () => {
    if (!selected.length) return;
    await supabase?.from('products').delete().in('id', selected);
    setSelected([]);
    showToast(`${selected.length} products deleted.`);
    load();
  };

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || (p.sku ?? '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || p.status === filterStatus || (filterStatus === 'active' && p.is_active);
    return matchSearch && matchStatus;
  });

  const profitMargin = form.price && form.cost_price
    ? (((Number(form.price) - Number(form.cost_price)) / Number(form.price)) * 100).toFixed(1)
    : null;

  return (
    <div className="space-y-6">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed right-6 top-20 z-50 rounded-xl px-5 py-3 text-sm font-semibold shadow-lg ${toast.type === 'error' ? 'bg-[#C45A5A] text-white' : 'bg-[#4D7C5A] text-white'}`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Catalog</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Products</h1>
        </div>
        <div className="flex items-center gap-2">
          {selected.length > 0 && (
            <button onClick={bulkDelete} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-[#C45A5A] hover:bg-red-50">
              Delete ({selected.length})
            </button>
          )}
          <button onClick={openAdd} className="inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2C2C2C] transition-colors">
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or SKU…"
            className="w-full rounded-xl border border-[#B89F7A]/30 bg-white dark:bg-[#1e1c18] dark:text-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#6B5B4B]"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'published', 'draft', 'archived'].map((s) => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition-colors ${filterStatus === s ? 'bg-[#6B5B4B] text-white' : 'bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/30 text-[#6B5B4B]'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#B89F7A]/20 bg-white dark:bg-[#1e1c18]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-[#F5F2EC] dark:bg-[#2a2720]">
              <tr className="text-left text-xs uppercase tracking-widest text-[#B89F7A]">
                <th className="px-5 py-4 w-10">
                  <input type="checkbox" className="accent-[#6B5B4B]"
                    checked={selected.length === filtered.length && filtered.length > 0}
                    onChange={(e) => setSelected(e.target.checked ? filtered.map((p) => p.id) : [])} />
                </th>
                <th className="px-4 py-4 font-medium">Product</th>
                <th className="px-4 py-4 font-medium">SKU</th>
                <th className="px-4 py-4 font-medium">Category</th>
                <th className="px-4 py-4 font-medium">Price</th>
                <th className="px-4 py-4 font-medium">Stock</th>
                <th className="px-4 py-4 font-medium">Status</th>
                <th className="px-4 py-4 font-medium">Created</th>
                <th className="px-4 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B89F7A]/10">
              {loading ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  {Array.from({ length: 9 }).map((_, j) => (
                    <td key={j} className="px-4 py-4"><div className="h-3 rounded bg-[#B89F7A]/20" /></td>
                  ))}
                </tr>
              )) : filtered.length === 0 ? (
                <tr><td colSpan={9} className="py-16 text-center">
                  <Package size={40} className="mx-auto mb-3 text-[#B89F7A]/40" />
                  <p className="text-[#B89F7A]">No products found.</p>
                </td></tr>
              ) : filtered.map((p) => (
                <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="hover:bg-[#F5F2EC]/40 dark:hover:bg-white/5 transition-colors">
                  <td className="px-5 py-4">
                    <input type="checkbox" className="accent-[#6B5B4B]"
                      checked={selected.includes(p.id)}
                      onChange={(e) => setSelected(e.target.checked ? [...selected, p.id] : selected.filter((id) => id !== p.id))} />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="h-11 w-11 rounded-xl object-cover shrink-0 border border-[#B89F7A]/20" />
                      <div>
                        <p className="font-semibold text-[#2C2C2C] dark:text-white">{p.name}</p>
                        {p.is_featured && <span className="text-[10px] text-[#B89F7A] font-semibold uppercase tracking-wider">Featured</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-mono text-xs text-[#B89F7A]">{p.sku || '—'}</td>
                  <td className="px-4 py-4 text-[#6B5B4B] dark:text-[#B89F7A]">{p.category}</td>
                  <td className="px-4 py-4 font-semibold text-[#2C2C2C] dark:text-white">
                    {formatCurrency(p.sale_price || p.price)}
                    {p.sale_price && <span className="ml-1.5 text-xs line-through text-[#B89F7A]">{formatCurrency(p.price)}</span>}
                  </td>
                  <td className="px-4 py-4">
                    <StockBadge stock={p.stock} threshold={p.low_stock_alert ?? 5} />
                  </td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusColor[p.status] || statusColor.published}`}>
                      {p.status || 'published'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-xs text-[#B89F7A]">{new Date(p.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => openEdit(p)} className="h-8 w-8 grid place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B] hover:bg-[#F5F2EC] transition-colors">
                        <Edit size={13} />
                      </button>
                      <button onClick={() => duplicate(p)} className="h-8 w-8 grid place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B] hover:bg-[#F5F2EC] transition-colors">
                        <Copy size={13} />
                      </button>
                      <button onClick={() => setDeleteConfirm(p)} className="h-8 w-8 grid place-items-center rounded-xl border border-red-200 text-[#C45A5A] hover:bg-red-50 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 backdrop-blur-sm p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }} transition={{ type: 'spring', damping: 30, stiffness: 350 }}
              className="relative w-full max-w-2xl rounded-2xl bg-white dark:bg-[#1e1c18] shadow-2xl my-4"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-[#B89F7A]/20 px-6 py-5">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#B89F7A]">{editingId ? 'Edit' : 'Add New'}</p>
                  <h2 className="text-xl font-bold text-[#2C2C2C] dark:text-white">Product</h2>
                </div>
                <button onClick={() => setModalOpen(false)} className="rounded-xl p-2 text-[#B89F7A] hover:bg-[#F5F2EC] dark:hover:bg-white/10">
                  <X size={20} />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 overflow-x-auto px-6 pt-4 pb-0">
                {TABS.map((t) => {
                  const Icon = t.icon;
                  return (
                    <button key={t.id} onClick={() => setActiveTab(t.id)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${activeTab === t.id ? 'bg-[#6B5B4B] text-white' : 'text-[#6B5B4B] hover:bg-[#F5F2EC]'}`}>
                      <Icon size={13} /> {t.label}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={save}>
                <div className="px-6 py-5 space-y-4">
                  {/* Basic Info */}
                  {activeTab === 'basic' && (
                    <>
                      <Input label="Product Name" value={form.name} onChange={(e) => f('name', e.target.value)} placeholder="e.g. Heavyweight Oversized Tee" />
                      <Textarea label="Description" value={form.description} onChange={(e) => f('description', e.target.value)} placeholder="Describe the product…" />
                      <div className="grid grid-cols-2 gap-4">
                        <Select label="Category" value={form.category} onChange={(e) => f('category', e.target.value)}>
                          {categories.map((c) => <option key={c}>{c}</option>)}
                        </Select>
                        <Select label="Collection" value={form.collection} onChange={(e) => f('collection', e.target.value)}>
                          <option value="">None</option>
                          {COLLECTIONS.map((c) => <option key={c}>{c}</option>)}
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="SKU" value={form.sku} onChange={(e) => f('sku', e.target.value)} placeholder="AA-TEE-001" />
                        <Input label="Barcode" value={form.barcode} onChange={(e) => f('barcode', e.target.value)} placeholder="123456789" />
                      </div>
                      <Input label="Tags (comma separated)" value={form.tags} onChange={(e) => f('tags', e.target.value)} placeholder="streetwear, oversized, cotton" />
                      <div className="grid grid-cols-2 gap-4">
                        <Select label="Badge" value={form.badge} onChange={(e) => f('badge', e.target.value)}>
                          {BADGES.map((b) => <option key={b} value={b}>{b || 'None'}</option>)}
                        </Select>
                        <Select label="Status" value={form.status} onChange={(e) => f('status', e.target.value)}>
                          {STATUSES.map((s) => <option key={s} className="capitalize">{s}</option>)}
                        </Select>
                      </div>
                      <label className="flex items-center gap-2 text-sm text-[#6B5B4B] cursor-pointer">
                        <input type="checkbox" checked={form.is_featured} onChange={(e) => f('is_featured', e.target.checked)} className="accent-[#6B5B4B]" />
                        Mark as Featured Product
                      </label>
                    </>
                  )}

                  {/* Pricing */}
                  {activeTab === 'pricing' && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="Regular Price (PHP)" type="number" min="0" step="0.01" value={form.price} onChange={(e) => f('price', e.target.value)} placeholder="0.00" />
                        <Input label="Sale Price (PHP)" type="number" min="0" step="0.01" value={form.sale_price} onChange={(e) => f('sale_price', e.target.value)} placeholder="0.00" />
                      </div>
                      <Input label="Cost Price (PHP)" type="number" min="0" step="0.01" value={form.cost_price} onChange={(e) => f('cost_price', e.target.value)} placeholder="0.00" />
                      {profitMargin !== null && (
                        <div className="rounded-xl bg-[#4D7C5A]/10 px-4 py-3 text-sm font-semibold text-[#4D7C5A]">
                          Profit Margin: {profitMargin}%
                        </div>
                      )}
                    </>
                  )}

                  {/* Inventory */}
                  {activeTab === 'inventory' && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="Stock Quantity" type="number" min="0" value={form.stock} onChange={(e) => f('stock', e.target.value)} placeholder="0" />
                        <Input label="Low Stock Alert" type="number" min="0" value={form.low_stock_alert} onChange={(e) => f('low_stock_alert', e.target.value)} placeholder="5" />
                      </div>
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">Sizes</p>
                        <div className="flex flex-wrap gap-2">
                          {SIZES.map((s) => (
                            <button key={s} type="button" onClick={() => toggleSize(s)}
                              className={`rounded-xl border px-4 py-1.5 text-sm font-semibold transition-colors ${form.sizes.includes(s) ? 'bg-[#6B5B4B] text-white border-[#6B5B4B]' : 'border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]'}`}>
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                      <Input label="Colors (hex, comma separated)" value={form.colors} onChange={(e) => f('colors', e.target.value)} placeholder="#2C2C2C, #F5F2EC" />
                      <Input label="Warehouse Location" value={form.warehouse_location} onChange={(e) => f('warehouse_location', e.target.value)} placeholder="Shelf A-12" />
                    </>
                  )}

                  {/* Images */}
                  {activeTab === 'images' && (
                    <>
                      <label
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleImageDrop}
                        className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#B89F7A]/40 bg-[#F5F2EC] text-center transition-colors hover:border-[#6B5B4B] hover:bg-white"
                      >
                        <ImageUp size={28} className="mb-2 text-[#B89F7A]" />
                        <p className="text-sm font-semibold text-[#6B5B4B]">Drag & drop or click to upload</p>
                        <p className="text-xs text-[#B89F7A] mt-1">JPG, PNG, WebP — Multiple files supported</p>
                        <input type="file" accept="image/*" multiple className="sr-only" onChange={handleImageDrop} />
                      </label>
                      {imagePreviews.length > 0 && (
                        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                          {imagePreviews.map((src, i) => (
                            <div key={i} className="relative group">
                              <img src={src} alt="" className={`h-24 w-full rounded-xl object-cover border-2 transition-colors ${form.featured_image === i ? 'border-[#6B5B4B]' : 'border-transparent'}`} />
                              <div className="absolute inset-0 flex items-center justify-center gap-1 rounded-xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button type="button" onClick={() => f('featured_image', i)} className="rounded-lg bg-white/90 p-1.5 text-[#6B5B4B]" title="Set as featured">
                                  <CheckCircle size={14} />
                                </button>
                                <button type="button" onClick={() => removePreview(i)} className="rounded-lg bg-white/90 p-1.5 text-[#C45A5A]">
                                  <X size={14} />
                                </button>
                              </div>
                              {form.featured_image === i && (
                                <span className="absolute bottom-1 left-1 rounded-md bg-[#6B5B4B] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">Featured</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}

                  {/* SEO */}
                  {activeTab === 'seo' && (
                    <>
                      <Input label="Meta Title" value={form.meta_title} onChange={(e) => f('meta_title', e.target.value)} placeholder="Above Apparel – Product Name" />
                      <Textarea label="Meta Description" value={form.meta_description} onChange={(e) => f('meta_description', e.target.value)} placeholder="Short description for search engines…" />
                      <Input label="URL Slug" value={form.slug} onChange={(e) => f('slug', e.target.value)} placeholder="product-name" />
                    </>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-between border-t border-[#B89F7A]/20 px-6 py-4">
                  <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#B89F7A]/30 px-5 py-2.5 text-sm font-semibold text-[#6B5B4B] hover:bg-[#F5F2EC]">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2C2C2C] disabled:opacity-60 transition-colors">
                    <Save size={15} /> {saving ? 'Saving…' : editingId ? 'Update Product' : 'Create Product'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1e1c18] p-6 shadow-2xl"
            >
              <Trash2 size={32} className="mx-auto mb-3 text-[#C45A5A]" />
              <h3 className="text-center text-lg font-bold text-[#2C2C2C] dark:text-white">Delete Product?</h3>
              <p className="mt-2 text-center text-sm text-[#B89F7A]">
                "{deleteConfirm.name}" will be permanently removed.
              </p>
              <div className="mt-5 flex gap-3">
                <button onClick={() => setDeleteConfirm(null)} className="flex-1 rounded-xl border border-[#B89F7A]/30 py-2.5 text-sm font-semibold text-[#6B5B4B] hover:bg-[#F5F2EC]">Cancel</button>
                <button onClick={confirmDelete} className="flex-1 rounded-xl bg-[#C45A5A] py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
