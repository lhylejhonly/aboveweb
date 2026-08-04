import { Tag, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';

const coupons = [
  { code: 'ABOVE15',   discount: '15% OFF',   desc: 'Sitewide discount',     expiry: '2025-12-31', used: false },
  { code: 'FREESHIP',  discount: 'Free Ship',  desc: 'Free shipping on any order', expiry: '2025-09-30', used: false },
  { code: 'WELCOME10', discount: '10% OFF',    desc: 'Welcome member reward', expiry: '2025-06-01', used: true },
];

export default function AccountCoupons() {
  const [copied, setCopied] = useState('');

  const copy = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#B89F7A]/15 shadow-sm px-6 py-5">
        <h2 className="font-black text-[#2C2C2C] uppercase tracking-wide text-sm">Your Coupons</h2>
        <p className="text-xs text-[#6B5B4B] mt-0.5">Exclusive member discounts and offers</p>
      </div>

      {coupons.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#B89F7A]/15 shadow-sm py-16 text-center">
          <Tag size={36} className="text-[#B89F7A] mx-auto mb-3" />
          <p className="text-[#6B5B4B] text-sm">No coupons available right now</p>
          <p className="text-xs text-[#B89F7A] mt-1">Check back soon for exclusive member offers</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {coupons.map((c, i) => (
            <motion.div key={c.code} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${c.used ? 'opacity-50' : 'border-[#B89F7A]/15'}`}>
              <div className={`px-5 py-4 ${c.used ? 'bg-[#F5F2EC]' : 'bg-gradient-to-r from-[#2C2C2C] to-[#6B5B4B]'}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-2xl font-black tracking-wide ${c.used ? 'text-[#6B5B4B]' : 'text-[#B89F7A]'}`}>{c.discount}</span>
                  {c.used && <span className="text-[9px] bg-[#6B5B4B]/20 text-[#6B5B4B] px-2 py-0.5 rounded-full font-black uppercase tracking-wide">Used</span>}
                </div>
                <p className={`text-xs mt-1 ${c.used ? 'text-[#6B5B4B]' : 'text-white/60'}`}>{c.desc}</p>
              </div>
              <div className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="font-mono font-black text-sm text-[#2C2C2C] tracking-widest">{c.code}</p>
                  <p className="text-[10px] text-[#6B5B4B]">Expires {new Date(c.expiry).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </div>
                {!c.used && (
                  <button onClick={() => copy(c.code)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all uppercase tracking-wide ${copied === c.code ? 'bg-[#4D7C5A]/10 text-[#4D7C5A]' : 'border border-[#B89F7A]/40 text-[#6B5B4B] hover:border-[#2C2C2C] hover:text-[#2C2C2C]'}`}>
                    {copied === c.code ? <><Check size={11} /> Copied!</> : <><Copy size={11} /> Copy</>}
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
