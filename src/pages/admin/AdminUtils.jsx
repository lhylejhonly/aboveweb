import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, AlertTriangle, CheckCircle, AlertCircle, Loader2, ChevronLeft, ChevronRight, Download } from 'lucide-react';

// ─── Toast ────────────────────────────────────────────────────────────────────
export function Toast({ toast }) {
  const icons = { success: CheckCircle, error: AlertCircle, warning: AlertTriangle };
  const colors = { success: 'bg-[#4D7C5A]', error: 'bg-[#C45A5A]', warning: 'bg-amber-500' };
  const Icon = icons[toast?.type] ?? CheckCircle;
  return (
    <AnimatePresence>
      {toast && (
        <motion.div initial={{ opacity: 0, y: -24, x: 24 }} animate={{ opacity: 1, y: 0, x: 0 }} exit={{ opacity: 0, x: 24 }}
          className={`fixed right-5 top-20 z-[60] flex items-center gap-3 rounded-2xl px-5 py-3.5 shadow-xl text-sm font-semibold text-white ${colors[toast.type] ?? colors.success}`}>
          <Icon size={16} className="shrink-0" /> {toast.msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────
export function ConfirmModal({ open, title, message, onConfirm, onCancel, confirmLabel = 'Delete', danger = true }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#1e1c18] p-6 shadow-2xl">
            <div className={`mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl ${danger ? 'bg-red-100' : 'bg-amber-100'}`}>
              {danger ? <Trash2 size={26} className="text-[#C45A5A]" /> : <AlertTriangle size={26} className="text-amber-600" />}
            </div>
            <h3 className="text-center text-lg font-bold text-[#2C2C2C] dark:text-white">{title}</h3>
            {message && <p className="mt-2 text-center text-sm text-[#B89F7A]">{message}</p>}
            <div className="mt-6 flex gap-3">
              <button onClick={onCancel}
                className="flex-1 rounded-xl border border-[#B89F7A]/30 py-2.5 text-sm font-semibold text-[#6B5B4B] hover:bg-[#F5F2EC] dark:hover:bg-white/10 transition-colors">
                Cancel
              </button>
              <button onClick={onConfirm}
                className={`flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-colors ${danger ? 'bg-[#C45A5A] hover:bg-red-700' : 'bg-amber-500 hover:bg-amber-600'}`}>
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Page Header ──────────────────────────────────────────────────────────────
export function PageHeader({ eyebrow, title, children }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">{eyebrow}</p>
        <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">{title}</h1>
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
export function StatCard({ icon: Icon, label, value, color = 'bg-[#6B5B4B]', trend, positive }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-5 flex items-center gap-4">
      <div className={`rounded-xl p-2.5 shrink-0 ${color}`}><Icon size={20} className="text-white" /></div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium truncate">{label}</p>
        <p className="text-xl font-bold text-[#2C2C2C] dark:text-white truncate">{value}</p>
        {trend !== undefined && (
          <p className={`text-xs font-semibold mt-0.5 ${positive ? 'text-[#4D7C5A]' : 'text-[#C45A5A]'}`}>
            {positive ? '↑' : '↓'} {trend}% vs last month
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Table Shell ──────────────────────────────────────────────────────────────
export function TableShell({ children, minWidth = '700px' }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#B89F7A]/20 bg-white dark:bg-[#1e1c18]">
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth }}>{children}</table>
      </div>
    </div>
  );
}

export function Th({ children, right }) {
  return <th className={`px-4 py-4 font-medium text-xs uppercase tracking-widest text-[#B89F7A] ${right ? 'text-right' : 'text-left'}`}>{children}</th>;
}

export function Td({ children, className = '' }) {
  return <td className={`px-4 py-3.5 ${className}`}>{children}</td>;
}

export function THead({ children }) {
  return <thead className="bg-[#F5F2EC] dark:bg-[#2a2720]"><tr>{children}</tr></thead>;
}

export function TBody({ children }) {
  return <tbody className="divide-y divide-[#B89F7A]/10">{children}</tbody>;
}

export function SkeletonRow({ cols = 6 }) {
  return (
    <tr className="animate-pulse">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-4"><div className="h-3 rounded bg-[#B89F7A]/20" /></td>
      ))}
    </tr>
  );
}

export function EmptyRow({ cols, icon: Icon, message = 'No data found.' }) {
  return (
    <tr><td colSpan={cols} className="py-16 text-center">
      {Icon && <Icon size={40} className="mx-auto mb-3 text-[#B89F7A]/40" />}
      <p className="text-[#B89F7A]">{message}</p>
    </td></tr>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
const STATUS_STYLES = {
  published:  'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  active:     'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  completed:  'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  delivered:  'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  replied:    'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  draft:      'bg-amber-50 text-amber-700 border-amber-200',
  pending:    'bg-amber-50 text-amber-700 border-amber-200',
  new:        'bg-blue-50 text-blue-700 border-blue-200',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  shipped:    'bg-purple-50 text-purple-700 border-purple-200',
  read:       'bg-gray-100 text-gray-500 border-gray-200',
  archived:   'bg-gray-100 text-gray-500 border-gray-200',
  inactive:   'bg-gray-100 text-gray-500 border-gray-200',
  expired:    'bg-gray-100 text-gray-500 border-gray-200',
  cancelled:  'bg-red-50 text-[#C45A5A] border-red-200',
  refunded:   'bg-gray-100 text-gray-500 border-gray-200',
  rejected:   'bg-red-50 text-[#C45A5A] border-red-200',
  failed:     'bg-red-50 text-[#C45A5A] border-red-200',
};

export function StatusBadge({ status }) {
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[status] ?? STATUS_STYLES.draft}`}>
      {status}
    </span>
  );
}

// ─── Form primitives ──────────────────────────────────────────────────────────
const inputCls = "w-full rounded-xl border border-[#B89F7A]/30 bg-[#F5F2EC] dark:bg-[#2a2720] dark:text-white px-4 py-2.5 text-sm outline-none focus:border-[#6B5B4B] focus:bg-white dark:focus:bg-[#1e1c18] transition-colors";
const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#B89F7A]";

export function FInput({ label, ...props }) {
  return <div>{label && <label className={labelCls}>{label}</label>}<input {...props} className={inputCls} /></div>;
}

export function FTextarea({ label, ...props }) {
  return <div>{label && <label className={labelCls}>{label}</label>}<textarea {...props} rows={3} className={`${inputCls} resize-none`} /></div>;
}

export function FSelect({ label, children, ...props }) {
  return <div>{label && <label className={labelCls}>{label}</label>}<select {...props} className={`${inputCls} appearance-none cursor-pointer`}>{children}</select></div>;
}

export function FToggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-[#B89F7A]/10 last:border-0">
      <div><p className="text-sm font-semibold text-[#2C2C2C] dark:text-white">{label}</p>
        {description && <p className="text-xs text-[#B89F7A] mt-0.5">{description}</p>}</div>
      <button type="button" onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${checked ? 'bg-[#6B5B4B]' : 'bg-[#B89F7A]/30'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </div>
  );
}

// ─── Modal Shell ──────────────────────────────────────────────────────────────
export function ModalShell({ open, onClose, title, subtitle, children, footer, maxWidth = 'max-w-2xl' }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 backdrop-blur-sm p-4 sm:p-6">
          <motion.div initial={{ scale: 0.96, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0 }} transition={{ type: 'spring', damping: 30, stiffness: 350 }}
            className={`relative w-full ${maxWidth} rounded-2xl bg-white dark:bg-[#1e1c18] shadow-2xl my-4`}>
            <div className="flex items-center justify-between border-b border-[#B89F7A]/20 px-6 py-5">
              <div>
                {subtitle && <p className="text-xs uppercase tracking-widest text-[#B89F7A]">{subtitle}</p>}
                <h2 className="text-xl font-bold text-[#2C2C2C] dark:text-white">{title}</h2>
              </div>
              <button onClick={onClose} className="rounded-xl p-2 text-[#B89F7A] hover:bg-[#F5F2EC] dark:hover:bg-white/10">
                <X size={20} />
              </button>
            </div>
            <div className="px-6 py-5">{children}</div>
            {footer && <div className="flex items-center justify-between border-t border-[#B89F7A]/20 px-6 py-4">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Drawer Shell ─────────────────────────────────────────────────────────────
export function DrawerShell({ open, onClose, title, subtitle, children }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto bg-white dark:bg-[#1e1c18] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#B89F7A]/20 px-6 py-5 sticky top-0 bg-white dark:bg-[#1e1c18] z-10">
              <div>
                {subtitle && <p className="text-xs text-[#B89F7A] uppercase tracking-widest">{subtitle}</p>}
                <h2 className="text-xl font-bold text-[#2C2C2C] dark:text-white">{title}</h2>
              </div>
              <button onClick={onClose} className="rounded-xl p-2 text-[#B89F7A] hover:bg-[#F5F2EC] dark:hover:bg-white/10"><X size={20} /></button>
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────
export function Pagination({ page, total, perPage, onChange }) {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-2 py-3">
      <p className="text-xs text-[#B89F7A]">Showing {Math.min((page - 1) * perPage + 1, total)}–{Math.min(page * perPage, total)} of {total}</p>
      <div className="flex items-center gap-1">
        <button onClick={() => onChange(page - 1)} disabled={page === 1}
          className="grid h-8 w-8 place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] disabled:opacity-30 hover:border-[#6B5B4B] transition-colors">
          <ChevronLeft size={14} />
        </button>
        {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
          const p = pages <= 5 ? i + 1 : page <= 3 ? i + 1 : page >= pages - 2 ? pages - 4 + i : page - 2 + i;
          return (
            <button key={p} onClick={() => onChange(p)}
              className={`grid h-8 w-8 place-items-center rounded-xl text-sm font-semibold transition-colors ${p === page ? 'bg-[#6B5B4B] text-white' : 'border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]'}`}>
              {p}
            </button>
          );
        })}
        <button onClick={() => onChange(page + 1)} disabled={page === pages}
          className="grid h-8 w-8 place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] disabled:opacity-30 hover:border-[#6B5B4B] transition-colors">
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

// ─── Export Button ────────────────────────────────────────────────────────────
export function ExportButton({ data, filename = 'export' }) {
  const handleExport = () => {
    if (!data?.length) return;
    const headers = Object.keys(data[0]);
    const csv = [headers.join(','), ...data.map(row => headers.map(h => JSON.stringify(row[h] ?? '')).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${filename}.csv`; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <button onClick={handleExport}
      className="inline-flex items-center gap-2 rounded-xl border border-[#B89F7A]/30 px-4 py-2 text-sm font-semibold text-[#6B5B4B] hover:border-[#6B5B4B] hover:bg-[#F5F2EC] dark:hover:bg-white/10 transition-colors">
      <Download size={14} /> Export CSV
    </button>
  );
}

// ─── Action Button ────────────────────────────────────────────────────────────
export function PrimaryBtn({ children, loading, ...props }) {
  return (
    <button {...props} disabled={loading || props.disabled}
      className={`inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2C2C2C] transition-colors disabled:opacity-60 ${props.className ?? ''}`}>
      {loading ? <Loader2 size={14} className="animate-spin" /> : children}
    </button>
  );
}

// ─── Section Card ─────────────────────────────────────────────────────────────
export function SectionCard({ title, subtitle, children, action }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20">
      {(title || action) && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#B89F7A]/10">
          <div>
            {subtitle && <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">{subtitle}</p>}
            {title && <p className="font-bold text-[#2C2C2C] dark:text-white">{title}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}

// ─── useToast hook ────────────────────────────────────────────────────────────
export function useToast() {
  const [toast, setToast] = useState(null);
  const show = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);
  return { toast, show };
}

// ─── usePagination hook ───────────────────────────────────────────────────────
export function usePagination(data, perPage = 20) {
  const [page, setPage] = useState(1);
  const total = data.length;
  const pages = Math.ceil(total / perPage);
  const slice = data.slice((page - 1) * perPage, page * perPage);
  const reset = useCallback(() => setPage(1), []);
  return { page, setPage, pages, slice, total, reset };
}
