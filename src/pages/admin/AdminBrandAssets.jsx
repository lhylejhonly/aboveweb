import { useState } from 'react';
import { Upload, Download, Copy, Palette, Type, Image, Layers } from 'lucide-react';

const COLORS = [
  { name: 'Primary Dark', hex: '#2C2C2C', use: 'Main text, buttons' },
  { name: 'Brand Brown', hex: '#6B5B4B', use: 'Sidebar, accents' },
  { name: 'Background', hex: '#F5F2EC', use: 'Page background' },
  { name: 'Gold Accent', hex: '#B89F7A', use: 'Labels, borders' },
  { name: 'Success Green', hex: '#4D7C5A', use: 'Positive states' },
  { name: 'Danger Red', hex: '#C45A5A', use: 'Errors, delete' },
];

const FONTS = [
  { name: 'Primary — Inter', weight: '400, 600, 700', use: 'Body text, UI' },
  { name: 'Display — Playfair Display', weight: '700, 900', use: 'Headlines, brand text' },
  { name: 'Mono — JetBrains Mono', weight: '400', use: 'SKUs, codes' },
];

const ASSETS = [
  { name: 'Primary Logo (Dark)', type: 'SVG', size: '12 KB', preview: '🔲' },
  { name: 'Primary Logo (Light)', type: 'SVG', size: '12 KB', preview: '🔳' },
  { name: 'Icon Only', type: 'PNG', size: '8 KB', preview: '⬛' },
  { name: 'Wordmark', type: 'SVG', size: '6 KB', preview: '🔤' },
];

export default function AdminBrandAssets() {
  const [activeTab, setActiveTab] = useState('logos');

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#B89F7A] font-medium">Brand</p>
          <h1 className="text-3xl font-bold text-[#2C2C2C] dark:text-white">Brand Assets</h1>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-[#6B5B4B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2C2C2C]">
          <Upload size={16} /> Upload Asset
        </button>
      </div>

      <div className="flex gap-2">
        {[
          { key: 'logos', label: 'Logos', icon: Image },
          { key: 'colors', label: 'Colors', icon: Palette },
          { key: 'fonts', label: 'Typography', icon: Type },
          { key: 'designs', label: 'Design Uploads', icon: Layers },
        ].map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${activeTab === key ? 'bg-[#6B5B4B] text-white' : 'bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/30 text-[#6B5B4B]'}`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {activeTab === 'logos' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ASSETS.map((a) => (
            <div key={a.name} className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-5">
              <div className="h-24 rounded-xl bg-[#F5F2EC] dark:bg-[#2a2720] flex items-center justify-center text-4xl mb-4">
                {a.preview}
              </div>
              <p className="font-semibold text-[#2C2C2C] dark:text-white text-sm">{a.name}</p>
              <p className="text-xs text-[#B89F7A] mt-0.5">{a.type} · {a.size}</p>
              <div className="mt-3 flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[#B89F7A]/30 py-2 text-xs font-semibold text-[#6B5B4B] hover:border-[#6B5B4B]">
                  <Download size={12} /> Download
                </button>
                <button className="flex items-center justify-center rounded-xl border border-[#B89F7A]/30 px-3 py-2 text-xs text-[#6B5B4B] hover:border-[#6B5B4B]">
                  <Copy size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'colors' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COLORS.map((c) => (
            <div key={c.hex} className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 overflow-hidden">
              <div className="h-24" style={{ background: c.hex }} />
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[#2C2C2C] dark:text-white">{c.name}</p>
                  <button onClick={() => navigator.clipboard.writeText(c.hex)}
                    className="rounded-lg border border-[#B89F7A]/30 px-2.5 py-1 font-mono text-xs text-[#6B5B4B] hover:border-[#6B5B4B] flex items-center gap-1">
                    <Copy size={11} /> {c.hex}
                  </button>
                </div>
                <p className="mt-1 text-xs text-[#B89F7A]">{c.use}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'fonts' && (
        <div className="space-y-4">
          {FONTS.map((f) => (
            <div key={f.name} className="rounded-2xl bg-white dark:bg-[#1e1c18] border border-[#B89F7A]/20 p-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold text-[#2C2C2C] dark:text-white">{f.name}</p>
                  <p className="text-xs text-[#B89F7A]">Weights: {f.weight} · {f.use}</p>
                </div>
              </div>
              <p className="text-3xl text-[#2C2C2C] dark:text-white opacity-80">ABOVE APPAREL</p>
              <p className="text-base text-[#6B5B4B] mt-1">Premium streetwear built different.</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'designs' && (
        <label className="flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#B89F7A]/40 bg-white dark:bg-[#1e1c18] text-center hover:border-[#6B5B4B] transition-colors">
          <Layers size={36} className="mb-3 text-[#B89F7A]" />
          <p className="font-semibold text-[#6B5B4B]">Drop design files here</p>
          <p className="text-sm text-[#B89F7A] mt-1">PSD, AI, PNG, SVG, PDF supported</p>
          <input type="file" accept=".psd,.ai,.png,.svg,.pdf" multiple className="sr-only" />
        </label>
      )}
    </div>
  );
}
