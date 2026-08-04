import { useEffect, useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mail, Search, X, RefreshCw, Trash2, Send, Archive, MailOpen } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import {
  Toast, TableShell, THead, TBody, Th, Td,
  SkeletonRow, EmptyRow, StatusBadge, DrawerShell, Pagination,
  ExportButton, useToast, usePagination, ConfirmModal,
} from './AdminUtils';

const STATUSES = ['new', 'read', 'replied', 'archived'];
const PER_PAGE = 15;

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');
  const [search, setSearch]     = useState('');
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [saving, setSaving]     = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { toast, show } = useToast();
  const messagesRef = useRef([]);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setMessages(data);
      messagesRef.current = data;
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const ch = supabase?.channel('admin-messages-feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'contact_messages' },
        async () => { await load(); show('📩 New customer message received!'); }
      )
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'contact_messages' },
        (payload) => {
          const updated = payload.new;
          setMessages(prev => {
            const next = prev.map(m => m.id === updated.id ? { ...m, ...updated } : m);
            messagesRef.current = next;
            return next;
          });
          setSelected(prev => prev?.id === updated.id ? { ...prev, ...updated } : prev);
        }
      )
      .subscribe();
    return () => { ch?.unsubscribe(); };
  }, [load, show]);

  const updateStatus = async (id, status, extra = {}) => {
    const { data, error } = await supabase
      .from('contact_messages')
      .update({ status, ...extra })
      .eq('id', id)
      .select()
      .single();

    if (error) { show(`Error: ${error.message}`, 'error'); return; }

    setMessages(prev => {
      const next = prev.map(m => m.id === id ? { ...m, ...data } : m);
      messagesRef.current = next;
      return next;
    });
    setSelected(prev => prev?.id === id ? { ...prev, ...data } : prev);
  };

  const openMessage = (m) => {
    setSelected(m);
    setReplyText(m.admin_reply ?? '');
    if (m.status === 'new') updateStatus(m.id, 'read');
  };

  const sendReply = async () => {
    if (!selected || !replyText.trim()) return;
    setSaving(true);
    await updateStatus(selected.id, 'replied', { admin_reply: replyText.trim(), replied_at: new Date().toISOString() });
    setSaving(false);
    show('✅ Reply saved — status marked as Replied');
  };

  const filtered = messages.filter(m => {
    const matchFilter = filter === 'all' || m.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q
      || m.name?.toLowerCase().includes(q)
      || m.email?.toLowerCase().includes(q)
      || m.subject?.toLowerCase().includes(q)
      || m.message?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const { page, setPage, slice: pageItems, total, reset } = usePagination(filtered, PER_PAGE);
  const handleSearch = (v) => { setSearch(v); reset(); };
  const handleFilter = (v) => { setFilter(v); reset(); };

  const counts = {
    all:      messages.length,
    new:      messages.filter(m => m.status === 'new').length,
    read:     messages.filter(m => m.status === 'read').length,
    replied:  messages.filter(m => m.status === 'replied').length,
    archived: messages.filter(m => m.status === 'archived').length,
  };

  const exportData = messages.map(m => ({
    name: m.name, email: m.email, subject: m.subject, message: m.message,
    status: m.status, date: new Date(m.created_at).toLocaleString(),
  }));

  return (
    <div className="space-y-6">
      <Toast toast={toast} />

      {confirmDelete && (
        <ConfirmModal
          open={!!confirmDelete}
          title="Delete message?"
          message="This cannot be undone."
          danger
          confirmLabel={deleting ? 'Deleting…' : 'Delete'}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={async () => {
            setDeleting(true);
            const id = confirmDelete.id;
            const { error } = await supabase.from('contact_messages').delete().eq('id', id);
            if (error) { show(`Error: ${error.message}`, 'error'); setDeleting(false); return; }
            setMessages(prev => {
              const next = prev.filter(m => m.id !== id);
              messagesRef.current = next;
              return next;
            });
            setSelected(prev => (prev?.id === id ? null : prev));
            setConfirmDelete(null);
            setDeleting(false);
            show('🗑 Message deleted');
          }}
        />
      )}

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Support</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Customer Messages</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors disabled:opacity-50">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <ExportButton data={exportData} filename="customer-messages" />
        </div>
      </div>

      {/* Status filter cards */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {['all', ...STATUSES].map(s => (
          <button key={s} onClick={() => handleFilter(s)}
            className={`rounded-xl border p-3 text-center transition-colors ${
              filter === s
                ? 'bg-[#6B5B4B] text-white border-[#6B5B4B]'
                : 'bg-white dark:bg-[#1e1c18] border-[#B89F7A]/20 hover:border-[#6B5B4B]'
            }`}>
            <p className={`text-xl font-bold ${filter === s ? 'text-white' : 'text-[#2C2C2C] dark:text-white'}`}>{counts[s] ?? 0}</p>
            <p className={`text-[10px] uppercase font-semibold tracking-wider mt-0.5 capitalize ${filter === s ? 'text-white/80' : 'text-[#B89F7A]'}`}>{s}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B89F7A]" />
        <input value={search} onChange={e => handleSearch(e.target.value)}
          placeholder="Search by name, email, subject…"
          className="w-full rounded-xl border border-[#B89F7A]/30 bg-white dark:bg-[#1e1c18] dark:text-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#6B5B4B]" />
        {search && (
          <button onClick={() => handleSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B89F7A]">
            <X size={13} />
          </button>
        )}
      </div>

      {/* Table */}
      <TableShell minWidth="760px">
        <THead>
          <Th>Customer</Th><Th>Subject</Th><Th>Message</Th><Th>Status</Th><Th>Date</Th><Th right>Actions</Th>
        </THead>
        <TBody>
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} cols={6} />)
            : filtered.length === 0
            ? <EmptyRow cols={6} icon={Mail} message="No messages found." />
            : pageItems.map(m => (
              <motion.tr key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                onClick={() => openMessage(m)}
                className="cursor-pointer hover:bg-[#F5F2EC]/40 dark:hover:bg-white/5 transition-colors">
                <Td>
                  <p className={`text-sm ${m.status === 'new' ? 'font-bold' : 'font-semibold'} text-[#2C2C2C] dark:text-white`}>{m.name}</p>
                  <p className="text-xs text-[#B89F7A]">{m.email}</p>
                </Td>
                <Td><span className="text-sm text-[#6B5B4B] max-w-[180px] truncate block" title={m.subject}>{m.subject}</span></Td>
                <Td><span className="text-sm text-[#B89F7A] max-w-[260px] truncate block" title={m.message}>{m.message}</span></Td>
                <Td>
                  <motion.div key={m.status} initial={{ scale: 0.85 }} animate={{ scale: 1 }}>
                    <StatusBadge status={m.status} />
                  </motion.div>
                </Td>
                <Td><span className="text-xs text-[#B89F7A]">{new Date(m.created_at).toLocaleDateString()}</span></Td>
                <Td className="text-right">
                  <div className="flex justify-end gap-1.5" onClick={e => e.stopPropagation()}>
                    {m.status !== 'archived' && (
                      <button onClick={() => updateStatus(m.id, 'archived')}
                        title="Archive"
                        className="h-8 w-8 grid place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors">
                        <Archive size={13} />
                      </button>
                    )}
                    <button onClick={() => setConfirmDelete(m)}
                      title="Delete"
                      className="h-8 w-8 grid place-items-center rounded-xl border border-red-200/60 text-[#C45A5A] hover:border-red-300 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </Td>
              </motion.tr>
            ))
          }
        </TBody>
      </TableShell>

      <Pagination page={page} total={total} perPage={PER_PAGE} onChange={setPage} />

      {/* Message Detail Drawer */}
      <DrawerShell
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.subject}
        subtitle="Customer Message"
      >
        {selected && (
          <div className="space-y-5">
            {/* Status */}
            <div>
              <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-semibold mb-2">Status</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map(s => (
                  <button key={s} onClick={() => updateStatus(selected.id, s)}
                    className={`rounded-xl border px-3 py-2 text-[10px] font-semibold capitalize transition-colors ${
                      selected.status === s
                        ? 'bg-[#6B5B4B] text-white border-[#6B5B4B]'
                        : 'border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]'
                    }`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Sender info */}
            <div className="rounded-xl border border-[#B89F7A]/20 p-4 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B89F7A] mb-2">From</p>
              <p className="font-semibold text-[#2C2C2C] dark:text-white">{selected.name}</p>
              <a href={`mailto:${selected.email}`} className="text-sm text-[#6B5B4B] hover:underline">{selected.email}</a>
              <p className="text-xs text-[#B89F7A] pt-1">{new Date(selected.created_at).toLocaleString()}</p>
            </div>

            {/* Message */}
            <div className="rounded-xl border border-[#B89F7A]/20 p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B89F7A] mb-2">Message</p>
              <p className="text-sm text-[#2C2C2C] dark:text-white whitespace-pre-wrap">{selected.message}</p>
            </div>

            {/* Reply */}
            <div className="rounded-xl border border-[#B89F7A]/20 p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B89F7A] mb-2 flex items-center gap-1.5">
                <MailOpen size={12} /> Internal Reply Notes
              </p>
              <textarea
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                rows={4}
                placeholder="Write what you told the customer, or notes for the team…"
                className="w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] dark:bg-[#2a2720] dark:text-white px-3 py-2.5 text-sm outline-none focus:border-[#6B5B4B] resize-none"
              />
              {selected.replied_at && (
                <p className="text-[11px] text-[#B89F7A] mt-1.5">Last replied {new Date(selected.replied_at).toLocaleString()}</p>
              )}
              <div className="flex gap-2 mt-3">
                <a href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-[#B89F7A]/30 py-2.5 text-sm font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] transition-colors">
                  <Mail size={14} /> Open Email Client
                </a>
                <button onClick={sendReply} disabled={saving || !replyText.trim()}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#6B5B4B] py-2.5 text-sm font-semibold text-white hover:bg-[#2C2C2C] transition-colors disabled:opacity-60">
                  {saving
                    ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    : <Send size={14} />}
                  Save & Mark Replied
                </button>
              </div>
            </div>
          </div>
        )}
      </DrawerShell>
    </div>
  );
}
