import { Truck, Plus, Edit } from 'lucide-react';
import { formatCurrency } from '../../lib/currency';

const ZONES = [
  { id: 1, name: 'Domestic (USA)', carrier: 'USPS / UPS', rate: 5.99, freeAbove: 100, eta: '3-5 days', status: 'active' },
  { id: 2, name: 'Canada', carrier: 'Canada Post', rate: 12.99, freeAbove: 150, eta: '7-10 days', status: 'active' },
  { id: 3, name: 'Europe', carrier: 'DHL Express', rate: 24.99, freeAbove: 200, eta: '7-14 days', status: 'active' },
  { id: 4, name: 'Australia / NZ', carrier: 'FedEx International', rate: 29.99, freeAbove: 250, eta: '10-14 days', status: 'active' },
  { id: 5, name: 'Rest of World', carrier: 'DHL', rate: 34.99, freeAbove: null, eta: '14-21 days', status: 'active' },
];

export default function AdminShipping() {
  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Logistics</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Shipping</h1>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2C2C2C]">
          <Plus size={16} /> Add Zone
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Shipping Zones', value: ZONES.length },
          { label: 'Active Carriers', value: 4 },
          { label: 'Avg Delivery Time', value: '5 days' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-5 text-center">
            <p className="text-2xl font-bold text-[#2C2C2C] dark:text-white">{s.value}</p>
            <p className="text-xs uppercase tracking-widest text-[#B89F7A] font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#B89F7A]/20 bg-white dark:bg-[#1e1c18]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-[#F5F2EC] dark:bg-[#2a2720] text-left text-xs uppercase tracking-widest text-[#B89F7A]">
              <tr>
                <th className="px-5 py-4 font-medium">Zone</th>
                <th className="px-4 py-4 font-medium">Carrier</th>
                <th className="px-4 py-4 font-medium">Rate</th>
                <th className="px-4 py-4 font-medium">Free Shipping Over</th>
                <th className="px-4 py-4 font-medium">Est. Delivery</th>
                <th className="px-4 py-4 font-medium">Status</th>
                <th className="px-4 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#B89F7A]/10">
              {ZONES.map((z) => (
                <tr key={z.id} className="hover:bg-[#F5F2EC]/40 dark:hover:bg-white/5">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <Truck size={16} className="text-[#6B5B4B]" />
                      <span className="font-semibold text-[#2C2C2C] dark:text-white">{z.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-[#6B5B4B]">{z.carrier}</td>
                  <td className="px-4 py-4 font-bold text-[#2C2C2C] dark:text-white">{formatCurrency(z.rate)}</td>
                  <td className="px-4 py-4 text-[#4D7C5A] font-semibold">{z.freeAbove ? formatCurrency(z.freeAbove, { minimumFractionDigits: 0 }) : '-'}</td>
                  <td className="px-4 py-4 text-[#B89F7A]">{z.eta}</td>
                  <td className="px-4 py-4">
                    <span className="rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-[#4D7C5A]/10 text-[#4D7C5A] border-[#4D7C5A]/20">{z.status}</span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button className="h-8 w-8 grid place-items-center rounded-xl border border-[#B89F7A]/30 text-[#6B5B4B] hover:border-[#6B5B4B]"><Edit size={13} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

