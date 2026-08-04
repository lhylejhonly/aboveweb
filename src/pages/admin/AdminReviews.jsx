import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Star, Search, X, MessageSquare, RefreshCw, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import {
  Toast, TableShell, THead, TBody, Th, Td,
  SkeletonRow, EmptyRow, StatusBadge, Pagination,
  useToast, usePagination, ConfirmModal,
} from './AdminUtils';

const PER_PAGE = 15;

function StarRating({ rating }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={13} className={i < rating ? 'fill-[#B89F7A] text-[#B89F7A]' : 'text-[#B89F7A]/30'} />
      ))}
    </div>
  );
}

export default function AdminReviews() {
  const [reviews, setReviews]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('all');
  const [search, setSearch]       = useState('');
  const [acting, setActing]       = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { toast, show }           = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('reviews')
      .select('*, profiles(full_name, email)')
      .order('created_at', { ascending: false });
    if (!error && data) setReviews(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const ch = supabase?.channel('admin-reviews-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, load)
      .subscribe();
    return () => ch?.unsubscribe();
  }, [load]);

  const updateStatus = async (id, status) => {
    setActing(id);
    const { error } = await supabase.from('reviews').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) show(`Error: ${error.message}`, 'error');
    else {
      setReviews(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      show(status === 'published' ? '✅ Review approved' : '🚫 Review rejected');
    }
    setActing(null);
  };

  const deleteReview = async () => {
    const id = deleteTarget;
    setDeleteTarget(null);
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) show(`Error: ${error.message}`, 'error');
    else {
      setReviews(prev => prev.filter(r => r.id !== id));
      show('🗑 Review deleted');
    }
  };

  const filtered = reviews.filter(r => {
    const matchFilter = filter === 'all' || r.status === filter;
    const q = search.toLowerCase();
    const name = r.profiles?.full_name ?? r.reviewer_name ?? '';
    const matchSearch = !q || name.toLowerCase().includes(q) || r.product_name?.toLowerCase().includes(q) || r.comment?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const { page, setPage, slice: pageItems, total, reset } = usePagination(filtered, PER_PAGE);

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + (r.rating ?? 0), 0) / reviews.length).toFixed(1)
    : '—';

  const counts = {
    all:      reviews.length,
    published: reviews.filter(r => r.status === 'published').length,
    pending:  reviews.filter(r => r.status === 'pending').length,
    rejected: reviews.filter(r => r.status === 'rejected').length,
  };

  return (
    <div className="space-y-6">
      <Toast toast={toast} />
      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Review"
        message="This action cannot be undone."
        onConfirm={deleteReview}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="Delete"
      />

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Social Proof</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Reviews</h1>
        </div>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors disabled:opacity-50">
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Reviews', value: counts.all },
          { label: 'Avg Rating',    value: `${avg} / 5` },
          { label: 'Published',     value: counts.published },
          { label: 'Pending',       value: counts.pending },
        ].map(s => (
          <div key={s.label} className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-5 text-center">
            <p className="text-2xl font-bold text-[#2C2C2C] dark:text-white">{s.value}</p>
            <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 flex-wrap">
          {['all', 'published', 'pending', 'rejected'].map(s => (
            <button key={s} onClick={() => { setFilter(s); reset(); }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filter === s
                  ? 'bg-[#6B5B4B] text-white'
                  : 'border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]'
              }`}>
              {s} ({counts[s] ?? 0})
            </button>
          ))}
        </div>
        <div className="relative max-w-xs w-full">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
          <input value={search} onChange={e => { setSearch(e.target.value); reset(); }}
            placeholder="Search reviewer, product…"
            className="w-full rounded-xl border border-[#B89F7A]/30 bg-white dark:bg-[#1e1c18] dark:text-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#6B5B4B]" />
          {search && (
            <button onClick={() => { setSearch(''); reset(); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B89F7A]">
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <TableShell minWidth="750px">
        <THead>
          <Th>Reviewer</Th><Th>Product</Th><Th>Rating</Th><Th>Comment</Th><Th>Status</Th><Th>Date</Th><Th right>Actions</Th>
        </THead>
        <TBody>
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} cols={7} />)
            : filtered.length === 0
            ? <EmptyRow cols={7} icon={MessageSquare} message="No reviews found." />
            : pageItems.map(r => {
                const name = r.profiles?.full_name ?? r.reviewer_name ?? 'Anonymous';
                const email = r.profiles?.email ?? r.reviewer_email ?? '';
                return (
                  <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="hover:bg-[#F5F2EC]/40 dark:hover:bg-white/5 transition-colors">
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-[#6B5B4B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {name[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-[#2C2C2C] dark:text-white text-sm">{name}</p>
                          {email && <p className="text-xs text-[#B89F7A]">{email}</p>}
                        </div>
                      </div>
                    </Td>
                    <Td><span className="text-sm text-[#6B5B4B]">{r.product_name ?? '—'}</span></Td>
                    <Td>
                      <div className="flex items-center gap-1.5">
                        <StarRating rating={r.rating ?? 0} />
                        <span className="text-xs font-semibold text-[#6B5B4B]">{r.rating}</span>
                      </div>
                    </Td>
                    <Td>
                      <p className="text-sm text-[#6B5B4B] dark:text-[#B89F7A] max-w-[260px] truncate" title={r.comment}>
                        "{r.comment}"
                      </p>
                    </Td>
                    <Td>
                      <motion.div key={r.status} initial={{ scale: 0.85 }} animate={{ scale: 1 }}>
                        <StatusBadge status={r.status ?? 'pending'} />
                      </motion.div>
                    </Td>
                    <Td><span className="text-xs text-[#B89F7A]">{new Date(r.created_at).toLocaleDateString()}</span></Td>
                    <Td className="text-right">
                      <div className="flex justify-end gap-1.5">
                        {r.status !== 'published' && (
                          <button onClick={() => updateStatus(r.id, 'published')} disabled={acting === r.id}
                            title="Approve"
                            className="h-8 w-8 grid place-items-center rounded-xl border border-[#4D7C5A]/30 text-[#4D7C5A] hover:bg-[#4D7C5A]/10 transition-colors disabled:opacity-50">
                            <CheckCircle size={14} />
                          </button>
                        )}
                        {r.status !== 'rejected' && (
                          <button onClick={() => updateStatus(r.id, 'rejected')} disabled={acting === r.id}
                            title="Reject"
                            className="h-8 w-8 grid place-items-center rounded-xl border border-amber-200 text-amber-600 hover:bg-amber-50 transition-colors disabled:opacity-50">
                            <XCircle size={14} />
                          </button>
                        )}
                        <button onClick={() => setDeleteTarget(r.id)}
                          title="Delete"
                          className="h-8 w-8 grid place-items-center rounded-xl border border-red-200 text-[#C45A5A] hover:bg-red-50 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </Td>
                  </motion.tr>
                );
              })
          }
        </TBody>
      </TableShell>

      <Pagination page={page} total={total} perPage={PER_PAGE} onChange={setPage} />
    </div>
  );
}
