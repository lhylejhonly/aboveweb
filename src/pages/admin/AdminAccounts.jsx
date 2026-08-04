import { useState } from 'react';
import { Plus, Edit, Trash2, Shield } from 'lucide-react';

const ROLES = {
  'Super Admin': { color: 'bg-[#C45A5A]/10 text-[#C45A5A] border-[#C45A5A]/20', perms: 'Full access' },
  'Manager':     { color: 'bg-[#6B5B4B]/10 text-[#6B5B4B] border-[#6B5B4B]/20', perms: 'Products, Orders, Customers' },
  'Staff':       { color: 'bg-blue-50 text-blue-700 border-blue-200', perms: 'Orders, Customers' },
  'Editor':      { color: 'bg-amber-50 text-amber-700 border-amber-200', perms: 'Products, Content' },
};

const ACCOUNTS = [
  { id: 1, name: 'Lyle P.', email: 'lhylejhonly71@gmail.com', role: 'Super Admin', lastActive: '2025-01-28', status: 'active' },
  { id: 2, name: 'Maya Johnson', email: 'maya@aboveapparel.com', role: 'Manager', lastActive: '2025-01-27', status: 'active' },
  { id: 3, name: 'Tyler Brooks', email: 'tyler@aboveapparel.com', role: 'Staff', lastActive: '2025-01-25', status: 'active' },
  { id: 4, name: 'Jasmine Lee', email: 'jasmine@aboveapparel.com', role: 'Editor', lastActive: '2025-01-20', status: 'inactive' },
];

export default function AdminAccounts() {
  const [accounts, setAccounts] = useState(ACCOUNTS);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Team</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Admin Accounts</h1>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2C2C2C]">
          <Plus size={16} /> Invite Admin
        </button>
      </div>

      {/* Roles */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Object.entries(ROLES).map(([role, { color, perms }]) => (
          <div key={role} className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield size={16} className="text-[#6B5B4B]" />
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${color}`}>{role}</span>
            </div>
            <p className="text-xs text-[#B89F7A]">{perms}</p>
            <p className="text-sm font-bold text-[#2C2C2C] dark:text-white mt-1">
              {accounts.filter((a) => a.role === role).length} {accounts.filter((a) => a.role === role).length === 1 ? 'member' : 'members'}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#B89F7A]/20 bg-white dark:bg-[#1e1c18]">
        <table className="w-full text-sm">
          <thead className="bg-[#F5F2EC] dark:bg-[#2a2720] text-left text-xs uppercase tracking-widest text-[#B89F7A]">
            <tr>
              <th className="px-5 py-4 font-medium">Admin</th>
              <th className="px-4 py-4 font-medium">Role</th>
              <th className="px-4 py-4 font-medium">Last Active</th>
              <th className="px-4 py-4 font-medium">Status</th>
              <th className="px-4 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#B89F7A]/10">
            {accounts.map((a) => {
              const roleStyle = ROLES[a.role]?.color || '';
              return (
                <tr key={a.id} className="hover:bg-[#F5F2EC]/40 dark:hover:bg-white/5">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-[#6B5B4B] text-white text-sm font-bold flex items-center justify-center">{a.name[0]}</div>
                      <div>
                        <p className="font-semibold text-[#2C2C2C] dark:text-white">{a.name}</p>
                        <p className="text-xs text-[#B89F7A]">{a.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleStyle}`}>{a.role}</span>
                  </td>
                  <td className="px-4 py-4 text-xs text-[#B89F7A]">{new Date(a.lastActive).toLocaleDateString()}</td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${a.status === 'active' ? 'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="inline-flex gap-1.5">
                      <button className="h-8 w-8 grid place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]"><Edit size={13} /></button>
                      <button onClick={() => setAccounts((p) => p.filter((x) => x.id !== a.id))}
                        className="h-8 w-8 grid place-items-center rounded-xl border border-red-200 text-[#C45A5A] hover:bg-red-50"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
