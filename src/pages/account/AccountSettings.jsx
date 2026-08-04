import { useState } from 'react';
import { Settings, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export default function AccountSettings() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [showDelete, setShowDelete] = useState(false);
  const [confirm, setConfirm]       = useState('');
  const [loading, setLoading]       = useState(false);

  const handleDelete = async () => {
    if (confirm !== 'DELETE') return;
    setLoading(true);
    // In production: call Supabase to delete account
    await new Promise(r => setTimeout(r, 1000));
    await signOut();
    navigate('/');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#B89F7A]/15 shadow-sm px-6 py-5">
        <h2 className="font-black text-[#2C2C2C] uppercase tracking-wide text-sm">Account Settings</h2>
        <p className="text-xs text-[#6B5B4B] mt-0.5">Manage your account preferences and data</p>
      </div>

      <div className="bg-white rounded-2xl border border-[#B89F7A]/15 shadow-sm p-6 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <Settings size={16} className="text-[#B89F7A]" />
          <h3 className="font-black text-[#2C2C2C] uppercase tracking-wide text-xs">Preferences</h3>
        </div>

        {[
          { label: 'Language', value: 'English (US)' },
          { label: 'Currency', value: 'PHP (₱)' },
          { label: 'Time Zone', value: 'UTC−8 (Pacific)' },
        ].map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between py-3 border-b border-[#F5F2EC]">
            <span className="text-sm font-semibold text-[#2C2C2C]">{label}</span>
            <span className="text-sm text-[#6B5B4B]">{value}</span>
          </div>
        ))}
      </div>

      {/* Danger zone */}
      <div className="bg-white rounded-2xl border border-red-200 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle size={16} className="text-red-400" />
          <h3 className="font-black text-red-500 uppercase tracking-wide text-xs">Danger Zone</h3>
        </div>
        <p className="text-sm text-[#6B5B4B] mb-4">Once you delete your account, there is no going back. All your data, orders, and saved items will be permanently removed.</p>
        <button onClick={() => setShowDelete(s => !s)}
          className="flex items-center gap-2 px-5 py-2.5 border border-red-200 text-red-400 text-xs font-black rounded-xl hover:bg-red-50 transition-all uppercase tracking-wide">
          <Trash2 size={13} /> Delete My Account
        </button>

        <AnimatePresence>
          {showDelete && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="mt-5 pt-5 border-t border-red-100 overflow-hidden">
              <p className="text-sm text-[#2C2C2C] mb-3">
                Type <strong className="font-mono text-red-500">DELETE</strong> to confirm:
              </p>
              <input value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="DELETE"
                className="w-full max-w-xs px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm outline-none focus:border-red-400 transition-all font-mono" />
              <button onClick={handleDelete} disabled={confirm !== 'DELETE' || loading}
                className="mt-3 flex items-center gap-2 px-5 py-2.5 bg-red-500 text-white text-xs font-black rounded-xl hover:bg-red-600 transition-all disabled:opacity-40 uppercase tracking-wide">
                {loading ? <Loader2 size={13} className="animate-spin" /> : <><Trash2 size={13} /> Permanently Delete Account</>}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
