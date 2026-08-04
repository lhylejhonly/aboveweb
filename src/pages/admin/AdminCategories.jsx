import { useEffect, useMemo, useState } from 'react';
import { Plus, Edit, Trash2, Grid, Save, X, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const emptyForm = {
  name: '',
  slug: '',
  description: '',
  image_url: '',
  display_order: '0',
  is_active: true,
};

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeCategory(category) {
  return {
    ...category,
    image_url: category.image_url ?? category.banner_image ?? '',
    display_order: category.display_order ?? category.sort_order ?? 0,
    is_active: Object.hasOwn(category, 'is_active')
      ? category.is_active !== false
      : category.status !== 'archived',
  };
}

function buildPreferredPayload(form) {
  return {
    name: form.name.trim(),
    slug: slugify(form.slug || form.name),
    description: form.description.trim() || null,
    image_url: form.image_url.trim() || null,
    display_order: Number(form.display_order || 0),
    is_active: form.is_active,
    updated_at: new Date().toISOString(),
  };
}

function buildLegacyPayload(form) {
  return {
    name: form.name.trim(),
    slug: slugify(form.slug || form.name),
    description: form.description.trim() || null,
    banner_image: form.image_url.trim() || null,
    sort_order: Number(form.display_order || 0),
    status: form.is_active ? 'active' : 'archived',
    updated_at: new Date().toISOString(),
  };
}

function isMissingColumnError(error) {
  return /column .* does not exist|Could not find .* column|schema cache/i.test(error?.message ?? '');
}

async function saveCategory(form, editingId) {
  const preferredPayload = buildPreferredPayload(form);
  const query = editingId
    ? supabase.from('categories').update(preferredPayload).eq('id', editingId)
    : supabase.from('categories').insert(preferredPayload);

  let { error } = await query.select().single();
  if (!error) return { error: null };
  if (!isMissingColumnError(error)) return { error };

  const legacyPayload = buildLegacyPayload(form);
  const legacyQuery = editingId
    ? supabase.from('categories').update(legacyPayload).eq('id', editingId)
    : supabase.from('categories').insert(legacyPayload);

  return legacyQuery.select().single();
}

function Input({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">{label}</span>
      <input
        {...props}
        className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] px-4 py-2.5 text-sm outline-none transition-colors focus:border-[#6B5B4B] focus:bg-white dark:bg-[#2a2720] dark:text-white dark:focus:bg-[#1e1c18]"
      />
    </label>
  );
}

function Textarea({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]">{label}</span>
      <textarea
        {...props}
        rows={3}
        className="w-full resize-none rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] px-4 py-2.5 text-sm outline-none transition-colors focus:border-[#6B5B4B] focus:bg-white dark:bg-[#2a2720] dark:text-white dark:focus:bg-[#1e1c18]"
      />
    </label>
  );
}

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0)),
    [categories]
  );

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2500);
  };

  const load = async () => {
    setLoading(true);
    setError('');
    const { data, error: loadError } = await supabase?.from('categories').select('*') ?? {
      data: [],
      error: new Error('Supabase is not configured'),
    };

    if (loadError) {
      setError(loadError.message);
      setCategories([]);
    } else {
      setCategories((data ?? []).map(normalizeCategory));
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateForm = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'name' && !editingId ? { slug: slugify(value) } : null),
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const openEdit = (category) => {
    const normalized = normalizeCategory(category);
    setEditingId(normalized.id);
    setForm({
      name: normalized.name ?? '',
      slug: normalized.slug ?? '',
      description: normalized.description ?? '',
      image_url: normalized.image_url ?? '',
      display_order: String(normalized.display_order ?? 0),
      is_active: normalized.is_active,
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!supabase) {
      setError('Supabase is not configured');
      return;
    }
    if (!form.name.trim()) {
      setError('Category name is required.');
      return;
    }

    setSaving(true);
    setError('');
    const { error: saveError } = await saveCategory(form, editingId);
    setSaving(false);

    if (saveError) {
      setError(saveError.message || 'Error saving category.');
      return;
    }

    showToast(editingId ? 'Category updated.' : 'Category created.');
    resetForm();
    load();
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    const { error: deleteError } = await supabase.from('categories').delete().eq('id', category.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    showToast('Category deleted.');
    load();
  };

  return (
    <div className="space-y-6">
      {toast ? (
        <div className="fixed right-6 top-20 z-50 rounded-xl bg-[#4D7C5A] px-5 py-3 text-sm font-semibold text-white shadow-lg">
          {toast}
        </div>
      ) : null}

      <div>
        <p className="text-xs font-medium uppercase tracking-[0.35em] text-[#B89F7A]">Catalog</p>
        <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Categories</h1>
      </div>

      <form onSubmit={submit} className="rounded-2xl border border-[#B89F7A]/20 bg-white p-5 dark:bg-[#1e1c18]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#2C2C2C] dark:text-white">
              {editingId ? 'Edit Category' : 'Add Shop Category'}
            </p>
            <p className="mt-1 text-xs text-[#8B7355]">Active categories appear in Shop by Category.</p>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-2 rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] hover:bg-[#F5F2EC]"
            >
              <X size={14} /> Cancel Edit
            </button>
          ) : null}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Input label="Name" value={form.name} onChange={(e) => updateForm('name', e.target.value)} placeholder="Hoodies" />
          <Input label="Slug" value={form.slug} onChange={(e) => updateForm('slug', e.target.value)} placeholder="hoodies" />
          <Input label="Image URL" value={form.image_url} onChange={(e) => updateForm('image_url', e.target.value)} placeholder="https://..." />
          <Input label="Display Order" type="number" value={form.display_order} onChange={(e) => updateForm('display_order', e.target.value)} />
          <div className="lg:col-span-2">
            <Textarea label="Description" value={form.description} onChange={(e) => updateForm('description', e.target.value)} placeholder="Short category description" />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#6B5B4B]">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => updateForm('is_active', e.target.checked)}
              className="accent-[#6B5B4B]"
            />
            Show on shop
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6B5B4B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2C2C2C] disabled:opacity-60"
          >
            {editingId ? <Save size={16} /> : <Plus size={16} />}
            {saving ? 'Saving...' : editingId ? 'Update Category' : 'Add Category'}
          </button>
        </div>
      </form>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-[#C45A5A]">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-[#B89F7A]/20 bg-white dark:bg-[#1e1c18]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-[#F5F2EC] text-left text-xs uppercase tracking-widest text-[#B89F7A] dark:bg-[#2a2720]">
              <tr>
                <th className="px-5 py-4 font-medium">Category</th>
                <th className="px-4 py-4 font-medium">Slug</th>
                <th className="px-4 py-4 font-medium">Order</th>
                <th className="px-4 py-4 font-medium">Shop</th>
                <th className="px-4 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B89F7A]/10">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-4 py-4"><div className="h-3 rounded bg-[#B89F7A]/20" /></td>
                    ))}
                  </tr>
                ))
              ) : sortedCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-[#B89F7A]">
                    No categories yet.
                  </td>
                </tr>
              ) : (
                sortedCategories.map((category) => (
                  <tr key={category.id} className="hover:bg-[#F5F2EC]/40 dark:hover:bg-white/5">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-11 w-11 place-items-center overflow-hidden rounded-xl border border-[#B89F7A]/20 bg-[#6B5B4B]/10">
                          {category.image_url ? (
                            <img src={category.image_url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <Grid size={16} className="text-[#6B5B4B]" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-[#2C2C2C] dark:text-white">{category.name}</p>
                          {category.description ? (
                            <p className="mt-0.5 line-clamp-1 text-xs text-[#8B7355]">{category.description}</p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 font-mono text-xs text-[#B89F7A]">/{category.slug}</td>
                    <td className="px-4 py-4 font-semibold text-[#6B5B4B]">{category.display_order ?? 0}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        category.is_active
                          ? 'border-[#4D7C5A]/20 bg-[#4D7C5A]/10 text-[#4D7C5A]'
                          : 'border-gray-200 bg-gray-100 text-gray-500'
                      }`}>
                        {category.is_active ? 'Visible' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          className="grid h-8 w-8 place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]"
                          title="Edit category"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateForm('image_url', category.image_url || '')}
                          className="grid h-8 w-8 place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]"
                          title="Use image URL"
                        >
                          <ImageIcon size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(category)}
                          className="grid h-8 w-8 place-items-center rounded-xl border border-red-200 text-[#C45A5A] hover:bg-red-50"
                          title="Delete category"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
