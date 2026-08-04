import { CreditCard, PhilippinePeso, TrendingUp, Clock } from 'lucide-react';
import { formatCurrency } from '../../lib/currency';

const TRANSACTIONS = [
  { id: 'TXN-001', order: '#A1B2C3', customer: 'Marcus T.', amount: 148.00, method: 'Visa •••• 4242', status: 'completed', date: '2025-01-28' },
  { id: 'TXN-002', order: '#D4E5F6', customer: 'Jordan L.', amount: 89.99, method: 'Apple Pay', status: 'completed', date: '2025-01-27' },
  { id: 'TXN-003', order: '#G7H8I9', customer: 'Alex R.', amount: 210.50, method: 'Mastercard •••• 8888', status: 'completed', date: '2025-01-26' },
  { id: 'TXN-004', order: '#J1K2L3', customer: 'Sam K.', amount: 65.00, method: 'PayPal', status: 'pending', date: '2025-01-26' },
  { id: 'TXN-005', order: '#M4N5O6', customer: 'Riley P.', amount: 320.00, method: 'Visa •••• 1234', status: 'refunded', date: '2025-01-25' },
];

const statusColor = {
  completed: 'bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  refunded: 'bg-gray-100 text-gray-500 border-gray-200',
  failed: 'bg-red-50 text-[#C45A5A] border-red-200',
};

export default function AdminPayments() {
  const total = TRANSACTIONS.filter((t) => t.status === 'completed').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Finance</p>
        <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Payments</h1>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Processed', value: formatCurrency(total), icon: PhilippinePeso, color: 'bg-[#4D7C5A]' },
          { label: 'Transactions', value: TRANSACTIONS.length, icon: CreditCard, color: 'bg-[#6B5B4B]' },
          { label: 'Avg Transaction', value: formatCurrency(total / TRANSACTIONS.filter((t) => t.status === 'completed').length), icon: TrendingUp, color: 'bg-[#2C2C2C]' },
          { label: 'Pending', value: TRANSACTIONS.filter((t) => t.status === 'pending').length, icon: Clock, color: 'bg-[#B89F7A]' },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-5 flex items-center gap-4">
              <div className={`rounded-xl p-2.5 ${s.color}`}><Icon size={20} className="text-white" /></div>
              <div>
                <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium">{s.label}</p>
                <p className="text-xl font-bold text-[#2C2C2C] dark:text-white">{s.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#B89F7A]/20 bg-white dark:bg-[#1e1c18]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead className="bg-[#F5F2EC] dark:bg-[#2a2720] text-left text-xs uppercase tracking-widest text-[#B89F7A]">
              <tr>
                <th className="px-5 py-4 font-medium">Transaction ID</th>
                <th className="px-4 py-4 font-medium">Order</th>
                <th className="px-4 py-4 font-medium">Customer</th>
                <th className="px-4 py-4 font-medium">Amount</th>
                <th className="px-4 py-4 font-medium">Method</th>
                <th className="px-4 py-4 font-medium">Status</th>
                <th className="px-4 py-4 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B89F7A]/10">
              {TRANSACTIONS.map((t) => (
                <tr key={t.id} className="hover:bg-[#F5F2EC]/40 dark:hover:bg-white/5">
                  <td className="px-5 py-4 font-mono text-xs text-[#6B5B4B]">{t.id}</td>
                  <td className="px-4 py-4 font-mono text-xs text-[#B89F7A]">{t.order}</td>
                  <td className="px-4 py-4 font-semibold text-[#2C2C2C] dark:text-white">{t.customer}</td>
                  <td className="px-4 py-4 font-bold text-[#2C2C2C] dark:text-white">{formatCurrency(t.amount)}</td>
                  <td className="px-4 py-4 text-[#6B5B4B]">{t.method}</td>
                  <td className="px-4 py-4">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusColor[t.status]}`}>{t.status}</span>
                  </td>
                  <td className="px-4 py-4 text-xs text-[#B89F7A]">{new Date(t.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
