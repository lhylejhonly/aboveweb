import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Star, Truck } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

function formatCompact(n) {
  const num = Number(n ?? 0);
  return new Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(num);
}

function useCountUp(target, { durationMs = 900 } = {}) {
  const [value, setValue] = useState(0);
  const prevTarget = useRef(0);

  useEffect(() => {
    const from = prevTarget.current;
    const to = Number(target ?? 0);
    prevTarget.current = to;

    if (Number.isNaN(to)) return;
    if (from === to) {
      setValue(to);
      return;
    }

    let raf = 0;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / durationMs);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(from + (to - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return value;
}

function SkeletonCard({ icon: Icon }) {
  return (
    <div className="flex min-h-[110px] flex-col justify-between rounded-2xl border border-[#D4B483]/20 bg-white/60 p-4">
      <div className="flex items-start gap-3">
        <div className="grid h-9 w-9 place-items-center rounded-2xl bg-[#1F1F1F] text-white">
          <Icon size={18} />
        </div>
        <div className="flex-1">
          <div className="h-3 w-2/3 animate-pulse rounded bg-black/10" />
          <div className="mt-2 h-6 w-3/4 animate-pulse rounded bg-black/10" />
        </div>
      </div>
      <div className="mt-4 h-3 w-4/5 animate-pulse rounded bg-black/10" />
    </div>
  );
}

function StatCard({
  icon: Icon,
  title,
  desc,
  primary,
  secondary,
  loading,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className="flex flex-col justify-between rounded-2xl border border-[#D4B483]/20 bg-white/60 p-4"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 grid h-9 w-9 place-items-center rounded-2xl bg-[#1F1F1F] text-white">
          <Icon size={18} />
        </div>
        <div>
          <p className="text-sm font-black text-[#111111]">{title}</p>
          <p className="mt-1 text-xs text-[#8B7355]">{desc}</p>
        </div>
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="h-8 w-3/4 animate-pulse rounded bg-black/10" />
        ) : (
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-black text-[#111111]">{primary}</p>
            {secondary ? <p className="text-xs font-black uppercase tracking-widest text-[#8B7355]">{secondary}</p> : null}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function TrustMetricsSection() {
  const [stats, setStats] = useState({
    happyCustomers: null,
    avgRating: null,
    avgRatingOutOf: 5,
    approvedQualityPct: null,
    approvedQualityCount: null,
    shippedOrders: null,
    deliveredOrders: null,
    onTimePct: null,
  });

  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const retryTimer = useRef(null);

  const enabled = Boolean(supabase);

  const fetchAll = async () => {
    if (!enabled) return;

    try {
      setUnavailable(false);
      setLoading(true);

      // Happy Customers = unique customer profiles
      const { count: happyCustomersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'customer');

      // Average Rating = avg of published reviews rating
      // (Assumes reviews table contains rating and status)
      const { data: ratingAgg, error: ratingErr } = await supabase
        .from('reviews')
        .select('rating', { count: 'exact' })
        .eq('status', 'published');

      let avgRating = null;
      if (!ratingErr && ratingAgg) {
        const totalReviews = ratingAgg.length;
        const sum = ratingAgg.reduce((s, r) => s + Number(r.rating ?? 0), 0);
        avgRating = totalReviews ? sum / totalReviews : 0;
      }

      // Premium Quality = approved products percentage
      const { data: productAgg, error: productErr } = await supabase
        .from('products')
        .select('id, badge');

      // NOTE: schema.sql does not define quality status; using `badge` as a proxy.
      // If you have a real quality_status column, swap it here.
      // Approved if badge equals 'Approved' OR badge contains 'Approved'.
      let approvedCount = 0;
      let activeCount = 0;
      if (!productErr && productAgg) {
        activeCount = productAgg.length;
        approvedCount = productAgg.filter((p) => {
          const b = (p.badge ?? '').toLowerCase();
          return b === 'approved' || b.includes('approved');
        }).length;
      }
      const approvedPct = activeCount ? (approvedCount / activeCount) * 100 : 0;

      // Shipping metrics
      // NOTE: schema.sql shows orders.status. No shipping fields are present.
      // We'll compute:
      // - shippedOrders = orders with status != 'pending'
      // - deliveredOrders = status == 'delivered'
      // - onTimePct = delivered orders (no on-time field exists); fallback to delivered/shipped.
      const { data: ordersData, error: ordersErr } = await supabase
        .from('orders')
        .select('status');

      let shippedOrders = null;
      let deliveredOrders = null;
      let onTimePct = null;

      if (!ordersErr && ordersData) {
        shippedOrders = ordersData.filter((o) => (o.status ?? '') !== 'pending').length;
        deliveredOrders = ordersData.filter((o) => (o.status ?? '') === 'delivered').length;
        onTimePct = shippedOrders ? (deliveredOrders / shippedOrders) * 100 : 0;
      }

      setStats({
        happyCustomers: happyCustomersCount ?? 0,
        avgRating,
        avgRatingOutOf: 5,
        approvedQualityPct: approvedPct,
        approvedQualityCount: approvedCount,
        shippedOrders,
        deliveredOrders,
        onTimePct,
      });

      setLoading(false);
    } catch (e) {
      console.error(e);
      setUnavailable(true);
      setLoading(false);

      // Retry automatically
      if (retryTimer.current) clearTimeout(retryTimer.current);
      retryTimer.current = setTimeout(() => {
        fetchAll();
      }, 3000);
    }
  };

  useEffect(() => {
    if (!enabled) return;

    fetchAll();

    const ch = supabase
      .channel('trust-metrics-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => fetchAll()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reviews' },
        () => fetchAll()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => fetchAll()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => fetchAll()
      )
      .subscribe();

    return () => {
      if (retryTimer.current) clearTimeout(retryTimer.current);
      ch?.unsubscribe();
    };
  }, [enabled]);


  const happyCustomersAnim = useCountUp(stats.happyCustomers ?? 0);
  const avgRatingAnim = useCountUp(stats.avgRating ?? 0, { durationMs: 750 });
  const approvedPctAnim = useCountUp(stats.approvedQualityPct ?? 0, { durationMs: 750 });
  const approvedCountAnim = useCountUp(stats.approvedQualityCount ?? 0, { durationMs: 750 });
  const onTimePctAnim = useCountUp(stats.onTimePct ?? 0, { durationMs: 750 });
  const deliveredAnim = useCountUp(stats.deliveredOrders ?? 0, { durationMs: 750 });

  const happyText = useMemo(() => formatCompact(happyCustomersAnim), [happyCustomersAnim]);
  const avgText = useMemo(() => `${avgRatingAnim.toFixed(1)} ★`, [avgRatingAnim]);
  const qualityText = useMemo(() => {
    const pct = approvedPctAnim;
    if (pct >= 1) return `${pct.toFixed(0)}%`;
    return `${approvedCountAnim.toFixed(0)}`;
  }, [approvedPctAnim, approvedCountAnim]);

  const shippingText = useMemo(() => {
    const pct = onTimePctAnim;
    if ((stats.shippedOrders ?? 0) > 0) return `${pct.toFixed(0)}%`;
    return `${deliveredAnim.toFixed(0)}`;
  }, [onTimePctAnim, deliveredAnim, stats.shippedOrders]);

  if (!enabled) {
    return (
      <section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[Star, Star, ShieldCheck, Truck].map((I, idx) => (
            <SkeletonCard key={idx} icon={I} />
          ))}
        </div>
      </section>
    );
  }

  if (unavailable) {
    return (
      <section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center justify-center rounded-2xl border border-[#D4B483]/20 bg-white/60 p-4">
            <p className="text-sm font-black text-[#111111]">Unavailable</p>
          </div>
          <div className="flex items-center justify-center rounded-2xl border border-[#D4B483]/20 bg-white/60 p-4">
            <p className="text-sm font-black text-[#111111]">Unavailable</p>
          </div>
          <div className="flex items-center justify-center rounded-2xl border border-[#D4B483]/20 bg-white/60 p-4">
            <p className="text-sm font-black text-[#111111]">Unavailable</p>
          </div>
          <div className="flex items-center justify-center rounded-2xl border border-[#D4B483]/20 bg-white/60 p-4">
            <p className="text-sm font-black text-[#111111]">Unavailable</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Star}
          title="Happy Customers"
          desc="Total unique customers"
          primary={loading ? '—' : `${happyText}+`}
          secondary={loading ? '' : undefined}
          loading={loading}
        />
        <StatCard
          icon={Star}
          title="Average Rating"
          desc="Avg rating from published reviews"
          primary={loading ? '—' : avgText}
          secondary={loading ? '' : undefined}
          loading={loading}
        />
        <StatCard
          icon={ShieldCheck}
          title="Premium Quality"
          desc="% of products approved"
          primary={loading ? '—' : qualityText}
          secondary={loading ? '' : stats.happyCustomers != null ? 'Premium' : undefined}
          loading={loading}
        />
        <StatCard
          icon={Truck}
          title="Fast Nationwide Shipping"
          desc="Delivered vs shipped"
          primary={loading ? '—' : shippingText}
          secondary={loading ? '' : undefined}
          loading={loading}
        />
      </div>
    </section>
  );
}

