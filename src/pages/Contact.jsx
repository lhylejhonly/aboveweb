import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Check, AlertCircle } from 'lucide-react';
import { submitContactMessage } from '../services/contactService';

const svgSocials = [
  { handle:'@aboveapparel', label:'Instagram', path:'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z' },
  { handle:'@above_apparel', label:'X', path:'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' },
  { handle:'Above Apparel', label:'Facebook', path:'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z' },
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [company, setCompany] = useState(''); // honeypot — real users never fill this in
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (company) return; // bot caught by honeypot — silently drop
    setError('');
    setSending(true);

    const { error: err } = await submitContactMessage(form);

    setSending(false);
    if (err) {
      setError('Something went wrong sending your message. Please try again or email us directly.');
      return;
    }

    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-[#2C2C2C] py-16 text-center sm:py-20">
        <span className="text-xs tracking-[0.45em] uppercase text-[#D4B483]">Get In Touch</span>
        <h1 className="font-luxury-display mt-4 text-4xl leading-none text-white sm:text-5xl lg:text-6xl">Contact Us</h1>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Form */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h2 className="font-display text-2xl font-bold text-[#2C2C2C] mb-8">Send a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Honeypot — hidden from real visitors, catches basic bots */}
              <input
                type="text"
                value={company}
                onChange={e => setCompany(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">Name</label>
                  <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required
                    className="w-full bg-white border border-[#C2A878]/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#8B7355] transition-colors" placeholder="Your name" />
                </div>
                <div>
                  <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">Email</label>
                  <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required
                    className="w-full bg-white border border-[#C2A878]/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#8B7355] transition-colors" placeholder="your@email.com" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">Subject</label>
                <input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} required
                  className="w-full bg-white border border-[#C2A878]/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#8B7355] transition-colors" placeholder="How can we help?" />
              </div>
              <div>
                <label className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] block mb-2">Message</label>
                <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} required rows={5}
                  className="w-full bg-white border border-[#C2A878]/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#8B7355] transition-colors resize-none" placeholder="Tell us more..." />
              </div>
              {error && (
                <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  <AlertCircle size={16} className="shrink-0" /> {error}
                </p>
              )}

              <button type="submit" disabled={sending || sent}
                className={`w-full py-4 font-semibold tracking-widest uppercase text-sm rounded-full transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed ${
                  sent ? 'bg-green-500 text-white' : sending ? 'bg-[#5C4B3C]/70 text-white' : 'bg-[#5C4B3C] text-white hover:bg-[#2C2C2C]'
                }`}>
                {sent
                  ? <><Check size={16} /> Message Sent!</>
                  : sending
                  ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Sending…</>
                  : <><Send size={16} /> Send Message</>}
              </button>
            </form>
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h2 className="font-display text-2xl font-bold text-[#2C2C2C] mb-8">Find Us</h2>
            <div className="space-y-5 mb-8">
              {[
                [Mail,'Email Us','hello@aboveapparel.com','support@aboveapparel.com'],
                [Phone,'Call Us','+1 (800) ABOVE-00','Mon–Fri, 9am–6pm EST'],
                [MapPin,'Visit Us','123 Fashion District, Suite 400','New York, NY 10001'],
              ].map(([Icon, title, line1, line2]) => (
                <div key={title} className="flex gap-4 p-5 bg-white rounded-2xl border border-[#C2A878]/20 shadow-sm">
                  <div className="w-12 h-12 bg-[#5C4B3C]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <Icon size={20} className="text-[#5C4B3C]" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#2C2C2C] mb-1">{title}</p>
                    <p className="text-sm text-[#8B7355]">{line1}</p>
                    <p className="text-sm text-[#8B7355]">{line2}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Socials */}
            <div className="mb-8">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#8B7355] mb-4">Follow Us</p>
              <div className="flex gap-3">
                {svgSocials.map(s => (
                  <a key={s.handle} href="#"
                    className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#C2A878]/30 rounded-full text-sm text-[#8B7355] hover:bg-[#5C4B3C] hover:text-white hover:border-[#5C4B3C] transition-all">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5"><path d={s.path}/></svg>
                    {s.handle}
                  </a>
                ))}
              </div>
            </div>

            {/* Map */}
            <div className="rounded-2xl overflow-hidden border border-[#C2A878]/20 shadow-sm">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.9663095343008!2d-74.00425878459418!3d40.71277537933185!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25a23e28c1191%3A0x49f75d3281df052a!2s150%20Park%20Row%2C%20New%20York%2C%20NY%2010007!5e0!3m2!1sen!2sus!4v1674512345678"
                width="100%" height="250" style={{ border: 0, filter: 'sepia(20%) contrast(90%)' }} allowFullScreen loading="lazy" title="Above Apparel Location"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
