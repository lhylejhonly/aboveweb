import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const timeline = [
  { year: '2018', title: 'The Beginning', desc: 'Above Apparel was born in a small studio with a big dream — to create premium streetwear that speaks to the elevated.' },
  { year: '2019', title: 'First Collection', desc: 'Our debut Earth Tones collection sold out in 48 hours, validating our vision and community.' },
  { year: '2021', title: 'Going Global', desc: 'Expanded to 15 countries. Our community grew beyond borders, united by the Above ethos.' },
  { year: '2023', title: 'Sustainable Future', desc: 'Committed to 100% sustainable materials by 2025. Fashion with responsibility.' },
  { year: '2025', title: 'Above & Beyond', desc: 'New flagship collections, collaborations, and our biggest year yet. The journey continues.' },
];

const values = [
  { title: 'Quality First', desc: 'Every stitch, every fabric, every detail — crafted to exceed expectations.' },
  { title: 'Sustainable', desc: 'Responsible fashion for a better planet. Earth tones, earth respect.' },
  { title: 'Community', desc: 'We are nothing without the people who wear us. You are Above Apparel.' },
  { title: 'Inclusive', desc: 'Style has no size, no gender, no boundary. Above is for everyone.' },
];

export default function About() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative h-[60vh] flex items-center justify-center overflow-hidden bg-[#2C2C2C]">
        <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=80" alt="About" className="absolute inset-0 w-full h-full object-cover opacity-40" />
        <div className="relative z-10 text-center text-white px-4">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-xs tracking-[0.4em] uppercase text-[#C2A878]">
            Our Story
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="font-display text-5xl lg:text-6xl font-bold mt-2">
            About Above Apparel
          </motion.h1>
        </div>
      </div>

      {/* Mission & Vision */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&q=80" alt="Mission"
              className="w-full h-[500px] object-cover rounded-2xl shadow-xl" />
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <span className="text-xs tracking-[0.4em] uppercase text-[#8B7355]">Who We Are</span>
            <h2 className="font-display text-4xl font-bold text-[#2C2C2C] mt-2 mb-6">Crafted with Purpose</h2>
            <div className="space-y-6">
              <div className="border-l-4 border-[#C2A878] pl-5">
                <h3 className="font-semibold text-[#5C4B3C] mb-2 tracking-wider uppercase text-sm">Our Mission</h3>
                <p className="text-[#8B7355] leading-relaxed">To craft premium streetwear that empowers individuals to express their highest selves — through quality, design, and authenticity.</p>
              </div>
              <div className="border-l-4 border-[#5C4B3C] pl-5">
                <h3 className="font-semibold text-[#5C4B3C] mb-2 tracking-wider uppercase text-sm">Our Vision</h3>
                <p className="text-[#8B7355] leading-relaxed">To become the defining premium streetwear brand for a generation that refuses to be limited — by trends, by expectations, by anything.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-[#2C2C2C] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs tracking-[0.4em] uppercase text-[#C2A878]">What Drives Us</span>
            <h2 className="font-display text-4xl font-bold text-white mt-2">Our Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-[#3a3a3a] rounded-2xl p-6 hover:bg-[#5C4B3C] transition-colors group">
                <div className="w-10 h-0.5 bg-[#C2A878] mb-4 group-hover:w-full transition-all duration-500" />
                <h3 className="font-display text-lg font-bold text-white mb-2">{v.title}</h3>
                <p className="text-[#F5F1EA]/60 text-sm leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <span className="text-xs tracking-[0.4em] uppercase text-[#8B7355]">How We Got Here</span>
          <h2 className="font-display text-4xl font-bold text-[#2C2C2C] mt-2">Our Journey</h2>
        </div>
        <div className="relative">
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-[#C2A878]/40 -translate-x-1/2" />
          <div className="space-y-12">
            {timeline.map((item, i) => (
              <motion.div key={item.year} initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                className={`relative flex items-start gap-8 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} flex-row`}>
                <div className="flex-1 hidden md:block" />
                <div className="absolute left-6 md:left-1/2 w-4 h-4 bg-[#C2A878] rounded-full -translate-x-1/2 mt-1.5 ring-4 ring-[#F5F1EA]" />
                <div className="flex-1 pl-12 md:pl-0">
                  <div className={`bg-white rounded-2xl p-6 shadow-sm border border-[#C2A878]/20 ${i % 2 === 0 ? 'md:mr-8' : 'md:ml-8'}`}>
                    <span className="text-xs font-bold tracking-widest text-[#C2A878] uppercase">{item.year}</span>
                    <h3 className="font-display text-lg font-bold text-[#2C2C2C] mt-1 mb-2">{item.title}</h3>
                    <p className="text-sm text-[#8B7355] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#C2A878] py-16 text-center">
        <h2 className="font-display text-3xl font-bold text-white mb-4">Ready to Go Above?</h2>
        <Link to="/shop" className="inline-flex items-center gap-2 px-8 py-4 bg-[#5C4B3C] text-white font-semibold tracking-widest uppercase text-sm rounded-full hover:bg-[#2C2C2C] transition-all">
          Shop the Collection <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
