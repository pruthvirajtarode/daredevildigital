import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  CreditCard,
  MessageSquare,
  Smartphone,
  QrCode,
  ShieldCheck,
  Building2,
  Lock,
  Layers,
  ExternalLink,
  Calendar,
  BarChart3,
  HeartHandshake,
  Clock,
  ZoomIn,
  X,
} from 'lucide-react';
import SEO from '../components/ui/SEO';
import D3AmanahForm from '../components/sections/D3AmanahForm';
import { contact } from '../data/contact';

const initiativeTags = [
  'Qurban & 1/7 Share Pooling',
  'Aqiqah & Year-Round Programmes',
  'Food Pack & Grocery Aid Drives',
  'Sadaqah & Fidyah',
  'Overseas & Local Community Contributions',
];

const workspaceHighlights = [
  {
    icon: MessageSquare,
    metric: 'Up to 80% fewer status inquiries',
    body: 'Automated updates and self-serve tracking replace repetitive DMs.',
    accent: '#2563EB',
  },
  {
    icon: Layers,
    metric: 'Zero overselling',
    body: 'Live quota locking across shares, packs, and country routes.',
    accent: '#E91E63',
  },
  {
    icon: QrCode,
    metric: '100% QR proof verified',
    body: 'Instant branded PDF certificates ready to download 24/7.',
    accent: '#080857',
  },
];

const journeySteps = [
  {
    step: 'Step 01',
    title: 'Book Online',
    icon: Globe,
    body: 'Branded mobile storefront with live quotas across every initiative plus fast walk-in order entry.',
    accent: '#2563EB',
  },
  {
    step: 'Step 02',
    title: 'Payment Logged',
    icon: CreditCard,
    body: 'Every payment reference and receipt upload saved in one organised ledger for verification. Funds settle directly into your own bank or merchant account (D3 Amanah never holds your funds).',
    accent: '#080857',
  },
  {
    step: 'Step 03',
    title: 'WhatsApp Alerts',
    icon: MessageSquare,
    body: 'Automated confirmations and milestone progress updates sent from your verified WhatsApp Business number.',
    accent: '#E91E63',
  },
  {
    step: 'Step 04',
    title: 'QR Certificate',
    icon: QrCode,
    body: 'Instant branded PDF certificates with public QR verification downloadable 24/7.',
    accent: '#F5C400',
  },
];

const donorAndTeamColumns = [
  {
    icon: Smartphone,
    title: 'Simple Donor Storefront',
    body: 'Choose initiative, enter names, and complete bookings cleanly on mobile.',
  },
  {
    icon: Clock,
    title: '24/7 Self-Serve Tracking',
    body: 'Donors view live status progress, receipts, and confirmations anytime with zero waiting.',
  },
  {
    icon: BarChart3,
    title: 'Year-Round Clarity',
    body: 'Track income, expenses, and true Net Profit across seasonal and year-round drives in one private workspace.',
  },
];

interface PricingTier {
  name: string;
  badge?: string;
  unitsCap: string;
  quotaCallout: string;
  description: string;
  highlight?: boolean;
  features: string[];
  buttonLabel: string;
  whatsappText: string;
}

// Ordered LEFT to RIGHT: Enterprise -> Growth -> Starter (ALL prices intentionally hidden on public page)
const pricingTiers: PricingTier[] = [
  {
    name: 'Enterprise',
    unitsCap: '1,501+ high-ticket units per year',
    quotaCallout: 'Infaq / micro-aid excluded from quota',
    description: 'For high-volume organisations and multi-brand operators running large drives.',
    features: [
      'Multi-brand storefronts',
      'Connect your existing website',
      'Direct WhatsApp Business billing',
      'Multi-currency P&L & Net Profit',
      'Net New CAC, LTV & cohort insights',
      'Accountant-ready audit trail & exports',
      'Priority white-glove onboarding',
    ],
    buttonLabel: 'Request Enterprise Pricing',
    whatsappText:
      'Hi Daredevil Digital, I would like to book a 15-minute walkthrough and request Enterprise pricing for D3 Amanah.',
  },
  {
    name: 'Growth',
    badge: 'Most popular',
    unitsCap: 'Up to 1,500 high-ticket units per year',
    quotaCallout: 'Infaq / micro-aid excluded from quota',
    description: 'For growing teams scaling seasonal and year-round community initiatives.',
    highlight: true,
    features: [
      'Custom domain & full white-label',
      '1/7 share pooling & live quotas',
      'Mobile field partner app',
      'Local delivery zone planning',
      '7,500 annual WhatsApp alert pool',
      'Full expense ledger & Live P&L',
      'Standard donor & CAC insights',
    ],
    buttonLabel: 'Request Growth Pricing',
    whatsappText:
      'Hi Daredevil Digital, I would like to book a 15-minute walkthrough and request Growth pricing for D3 Amanah.',
  },
  {
    name: 'Starter',
    unitsCap: 'Up to 500 high-ticket units per year',
    quotaCallout: 'Infaq / micro-aid excluded from quota',
    description: 'For lean teams moving off spreadsheets and manual DMs to one workspace.',
    features: [
      'Branded booking storefront',
      'Organised order & payment ledger',
      'Full expense ledger & costing',
      'Essential WhatsApp updates',
      'Auto QR PDF certificates',
      '1,250 annual WhatsApp alert pool',
    ],
    buttonLabel: 'Request Starter Pricing',
    whatsappText:
      'Hi Daredevil Digital, I would like to book a 15-minute walkthrough and request Starter pricing for D3 Amanah.',
  },
];

const roadmapQuarters = [
  {
    quarter: 'Q1 2027',
    accent: '#2563EB',
    description: 'Recurring bills scheduler, custom cost categories & campaign setup pack.',
  },
  {
    quarter: 'Q2 2027',
    accent: '#E91E63',
    description: 'Prepaid WhatsApp wallet & unfinished booking recovery nudges.',
  },
  {
    quarter: 'Q3 2027',
    accent: '#F5C400',
    description: 'Ustaz, mosque & partner referral links + repeat-donor retention tracking.',
  },
  {
    quarter: 'Q4 2027',
    accent: '#080857',
    description: 'Year-end reporting packs, multi-drive impact summaries & pre-booking readiness.',
  },
];

const WHATSAPP_DEMO_URL = `${contact.whatsapp}?text=${encodeURIComponent(
  'Hi Daredevil Digital, I would like to book a 15 Min Live Walkthrough of D3 Amanah for our Qurban, Aqiqah, and community drives.'
)}`;

const LIVE_PLATFORM_URL = 'https://d3amanah.com';

function AmanahLogoLockup({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const imgHeight = size === 'lg' ? 'h-10 sm:h-11' : 'h-8 sm:h-9';
  const titleSize = size === 'lg' ? 'text-2xl sm:text-[26px]' : 'text-xl sm:text-2xl';

  return (
    <div className="inline-flex items-center gap-3.5">
      <img
        src="/d3-ribbon-mark.png"
        alt="Daredevil Digital ribbon mark"
        className={`${imgHeight} w-auto object-contain shrink-0`}
      />
      <span className="h-8 w-px bg-white/25 shrink-0" aria-hidden="true" />
      <div className="flex flex-col text-left leading-tight">
        <span className={`font-display ${titleSize} font-extrabold tracking-wide text-white leading-none`}>
          AMANAH
        </span>
        <span className="text-xs font-medium text-white/75 mt-1">
          by Daredevil Digital
        </span>
      </div>
    </div>
  );
}

export default function D3AmanahPage() {
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [isZoomModalOpen, setIsZoomModalOpen] = useState(false);

  // Close zoom modal on Escape key
  useEffect(() => {
    if (!isZoomModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isZoomModalOpen]);

  // Ensure the browser tab favicon uses the official transparent D3 ribbon mark on /d3-amanah
  useEffect(() => {
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const appleLink = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    const prevIcon = iconLink?.getAttribute('href') || '/favicon.png?v=10';
    const prevApple = appleLink?.getAttribute('href') || '/favicon.png?v=10';

    if (iconLink) iconLink.setAttribute('href', '/d3-ribbon-mark.png');
    if (appleLink) appleLink.setAttribute('href', '/d3-ribbon-mark.png');

    return () => {
      if (iconLink) iconLink.setAttribute('href', prevIcon);
      if (appleLink) appleLink.setAttribute('href', prevApple);
    };
  }, []);

  const scrollToDemo = () => {
    const el = document.getElementById('amanah-demo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-brand-offwhite overflow-x-clip">
      <SEO
        title="D3 Amanah | Campaign & Operations Cloud by Daredevil Digital"
        description="Branded booking storefront, organised payment ledger, 1/7 share pooling, automated WhatsApp Business alerts, self-serve participant portal, and instant QR certificates in one calm platform."
        canonicalUrl="https://www.daredevildigital.com/d3-amanah"
        favicon="/d3-ribbon-mark.png"
        noIndex
      />

      {/* HERO SECTION */}
      <section className="relative bg-brand-navy text-white pt-8 pb-12 lg:pt-12 lg:pb-16 overflow-hidden border-b border-brand-charcoal/5">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 20%, #F5C400 0%, transparent 42%), radial-gradient(circle at 15% 85%, #6F2420 0%, transparent 45%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <motion.div
              className="lg:col-span-6"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            >
              {/* Official Transparent D3 Ribbon Lockup + Clean Pill */}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <AmanahLogoLockup size="md" />
                <span className="inline-flex items-center rounded-full border border-brand-yellow/45 bg-brand-yellow/12 px-3.5 py-1.5 text-xs font-semibold text-brand-yellow">
                  Campaign &amp; Operations Cloud
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-brand-purewhite leading-[1.06] uppercase">
                RUN QURBAN, AQIQAH &amp; COMMUNITY DRIVES{' '}
                <span className="text-brand-yellow">WITHOUT THE ADMIN CHAOS.</span>
              </h1>

              <p className="mt-5 text-base md:text-lg text-brand-offwhite/90 leading-relaxed max-w-xl">
                Branded booking storefront, organised payment ledger, 1/7 share pooling, automated WhatsApp Business alerts, self-serve participant portal, and instant QR certificates in one calm platform.
              </p>

              <div className="mt-7 flex flex-col gap-3.5 w-full max-w-md">
                <motion.button
                  type="button"
                  onClick={scrollToDemo}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full inline-flex items-center justify-center text-center gap-2 rounded-full bg-brand-yellow px-7 py-3.5 text-sm sm:text-base font-semibold uppercase text-brand-navy shadow-lg hover:bg-brand-purewhite transition-colors cursor-pointer"
                >
                  <span>Book a 15 Min Live Walkthrough</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </motion.button>
                <motion.a
                  href={LIVE_PLATFORM_URL}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full inline-flex items-center justify-center text-center gap-2 rounded-full border-2 border-white px-7 py-3.5 text-sm sm:text-base font-semibold uppercase text-white hover:bg-white hover:text-brand-navy transition-colors"
                >
                  <span>Explore Live Platform</span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </motion.a>
              </div>

              {/* Trust Strip */}
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm font-medium text-brand-offwhite/85">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-yellow shrink-0" /> By Daredevil Digital
                </span>
                <span className="text-white/30" aria-hidden="true">&middot;</span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-brand-yellow shrink-0" /> Direct Settlement to Your Account
                </span>
                <span className="text-white/30" aria-hidden="true">&middot;</span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-brand-yellow shrink-0" /> 100% White-Label Ready
                </span>
              </div>
            </motion.div>

            {/* Approved Main Hero Visual (Before vs. With D3 Amanah Split Showcase: Hover Zoom + Click Fullscreen) */}
            <motion.div
              className="lg:col-span-6"
              initial={{ opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.12, ease: 'easeOut' }}
            >
              <button
                type="button"
                onClick={() => setIsZoomModalOpen(true)}
                onMouseEnter={() => setIsHeroHovered(true)}
                onMouseLeave={() => {
                  setIsHeroHovered(false);
                  setZoomOrigin({ x: 50, y: 50 });
                }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                  const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                  setZoomOrigin({ x, y });
                }}
                aria-label="Zoom D3 Amanah Before and After Showcase"
                className="group relative block w-full rounded-2xl overflow-hidden border border-white/15 hover:border-brand-yellow/50 shadow-2xl bg-[#0D113E] cursor-zoom-in transition-colors text-left"
              >
                <img
                  src="/images/d3-amanah-hero-showcase.png"
                  alt="Before manual peak-season chaos versus with D3 Amanah calm branded autopilot"
                  className="w-full h-auto block object-cover transition-transform duration-300 ease-out will-change-transform"
                  style={{
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    transform: isHeroHovered ? 'scale(1.38)' : 'scale(1)',
                  }}
                />
                <div className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-brand-navy/90 border border-white/20 px-3 py-1.5 text-xs font-semibold text-brand-yellow shadow-lg backdrop-blur-sm opacity-90 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="h-3.5 w-3.5" />
                  <span>Hover or Click to Zoom</span>
                </div>
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION A: EVERY INITIATIVE, ONE CALM WORKSPACE */}
      <section className="py-12 lg:py-16 bg-brand-purewhite">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center gap-2 rounded-full bg-[#E91E63]/10 text-[#E91E63] px-3.5 py-1 text-sm font-semibold mb-4">
              <HeartHandshake className="h-4 w-4" />
              <span>Built for seasonal &amp; year-round drives</span>
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.12]">
              Every Initiative, One Calm Workspace
            </h2>
            <p className="mt-4 text-base md:text-lg text-brand-charcoal/80 leading-relaxed">
              D3 Amanah is not limited to Qurban alone. Run seasonal campaigns and year-round community drives side by side from one organised platform:
            </p>
          </motion.div>

          {/* Initiative Pills */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 max-w-4xl mx-auto">
            {initiativeTags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-brand-navy/15 bg-brand-offwhite px-4 py-2 text-sm font-semibold text-brand-navy shadow-2xs"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* 3 Clean Highlight Cards */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {workspaceHighlights.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.metric}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="rounded-3xl border border-brand-navy/10 bg-brand-offwhite p-7 flex flex-col shadow-sm hover:shadow-md transition-shadow"
                >
                  <div
                    className="h-11 w-11 rounded-xl flex items-center justify-center text-white mb-5 shrink-0"
                    style={{ backgroundColor: item.accent }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-brand-navy leading-snug">
                    {item.metric}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-brand-charcoal/80 leading-relaxed">
                    {item.body}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION B: FROM FIRST BOOKING TO VERIFIED PROOF (4-STEP JOURNEY) */}
      <section className="py-12 lg:py-16 bg-brand-offwhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center mb-10"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center rounded-full bg-[#2563EB]/10 text-[#2563EB] px-3.5 py-1 text-sm font-semibold mb-4">
              4-step fulfilment flow
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.12]">
              From First Booking to Verified Proof
            </h2>
            <p className="mt-4 text-base md:text-lg text-brand-charcoal/80 leading-relaxed">
              Every booking moves cleanly through four structured stages without spreadsheets or scattered chat threads.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {journeySteps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="rounded-3xl bg-white border border-brand-navy/10 p-6 flex flex-col shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-xs font-bold text-[#2563EB] bg-[#2563EB]/10 rounded-full px-3 py-1">
                      {item.step}
                    </span>
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: item.accent === '#F5C400' ? 'rgba(245, 196, 0, 0.2)' : `${item.accent}15`,
                        color: item.accent === '#F5C400' ? '#080857' : item.accent,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold text-brand-navy">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-brand-charcoal/80 leading-relaxed">
                    {item.body}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION C: BUILT FOR YOUR DONORS & YOUR TEAM */}
      <section className="py-12 lg:py-16 bg-brand-navy text-white">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center mb-10"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center rounded-full bg-brand-yellow/15 text-brand-yellow px-3.5 py-1 text-sm font-semibold mb-4">
              Donor experience &amp; team clarity
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight leading-[1.12]">
              Built for Your Donors &amp; Your Team
            </h2>
            <p className="mt-4 text-base md:text-lg text-brand-offwhite/85 leading-relaxed">
              A calm mobile experience for every participant paired with private financial and operational clarity for your organisation.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {donorAndTeamColumns.map((col, idx) => {
              const Icon = col.icon;
              return (
                <motion.div
                  key={col.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="rounded-3xl bg-white/8 border border-white/12 p-7 flex flex-col hover:border-brand-yellow/40 transition-colors"
                >
                  <div className="h-11 w-11 rounded-xl bg-brand-yellow/15 text-brand-yellow flex items-center justify-center mb-5 shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">
                    {col.title}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-brand-offwhite/80 leading-relaxed">
                    {col.body}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION D: PACKAGING (ENTERPRISE -> GROWTH -> STARTER, PRICES HIDDEN) + 2027 ROLLOUT TEASER */}
      <section id="amanah-pricing" className="py-12 lg:py-16 bg-brand-purewhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center mb-8"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center rounded-full bg-[#2563EB]/10 text-[#2563EB] px-3.5 py-1 text-sm font-semibold mb-4">
              Flexible annual packages
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.12]">
              Plans built to scale with your campaigns.
            </h2>
            <p className="mt-4 text-base md:text-lg text-brand-charcoal/80 leading-relaxed">
              Annual quotas apply only to Qurban, Aqiqah, and Badal units. Infaq, Sadaqah, Fidyah, food packs, and grocery aid are NOT counted toward your quota.
            </p>
          </motion.div>

          {/* Compact Shared Inclusions Bar */}
          <div className="mb-8 rounded-2xl border border-brand-navy/12 bg-brand-offwhite px-5 py-3.5 text-center text-sm font-medium text-brand-navy shadow-2xs">
            <span className="font-bold text-brand-navy mr-2">Every tier includes:</span>
            <span className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-brand-charcoal/90">
              <span>&#10003; Qurban, Aqiqah, Badal, food packs &amp; aid drives</span>
              <span className="text-brand-navy/30" aria-hidden="true">&middot;</span>
              <span>&#10003; Organised payment ledger</span>
              <span className="text-brand-navy/30" aria-hidden="true">&middot;</span>
              <span>&#10003; Self-serve portal &amp; QR PDF certs</span>
            </span>
          </div>

          {/* 3 Package Cards: Enterprise -> Growth -> Starter (ZERO Public Prices Shown) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
            {pricingTiers.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all ${
                  tier.highlight
                    ? 'bg-brand-navy text-white border-2 border-brand-yellow shadow-2xl relative'
                    : 'bg-brand-offwhite text-brand-charcoal border border-brand-navy/12 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3
                      className={`font-display text-2xl font-bold ${
                        tier.highlight ? 'text-white' : 'text-brand-navy'
                      }`}
                    >
                      {tier.name}
                    </h3>
                    {tier.badge && (
                      <span className="rounded-full bg-brand-yellow px-3 py-1 text-xs font-bold text-brand-navy">
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <div
                    className={`mt-3 rounded-xl px-4 py-2.5 text-sm font-semibold ${
                      tier.highlight
                        ? 'bg-white/10 text-brand-yellow border border-white/15'
                        : 'bg-white text-brand-navy border border-brand-navy/10'
                    }`}
                  >
                    <div>{tier.unitsCap}</div>
                    <div
                      className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        tier.highlight
                          ? 'bg-emerald-400/15 text-emerald-300'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {tier.quotaCallout}
                    </div>
                  </div>

                  <p
                    className={`mt-4 text-sm leading-relaxed ${
                      tier.highlight ? 'text-white/80' : 'text-brand-charcoal/80'
                    }`}
                  >
                    {tier.description}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            tier.highlight ? 'text-brand-yellow' : 'text-emerald-600'
                          }`}
                        />
                        <span className={tier.highlight ? 'text-white/90' : 'text-brand-charcoal/85'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-4">
                  <a
                    href={`${contact.whatsapp}?text=${encodeURIComponent(tier.whatsappText)}`}
                    target="_blank"
                    rel="noreferrer"
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold uppercase transition-colors ${
                      tier.highlight
                        ? 'bg-brand-yellow text-brand-navy hover:bg-white'
                        : 'bg-brand-navy text-white hover:bg-brand-yellow hover:text-brand-navy'
                    }`}
                  >
                    <span>{tier.buttonLabel}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 text-center text-sm text-brand-charcoal/75 max-w-3xl mx-auto leading-relaxed">
            Book a 15-minute walkthrough to receive the full pricing sheet tailored to your campaign volume. Funds settle directly into your own bank or merchant account.
          </p>

          {/* Compact 2027 Quarterly Rollout Strip */}
          <div className="mt-14 pt-12 border-t border-brand-charcoal/10">
            <div className="max-w-3xl mx-auto text-center mb-8">
              <p className="inline-flex items-center gap-2 rounded-full bg-brand-navy/8 text-brand-navy px-3.5 py-1 text-sm font-semibold mb-3">
                <Calendar className="h-4 w-4 text-[#2563EB]" />
                <span>2027 quarterly rollout</span>
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy tracking-tight">
                Included as your platform grows
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {roadmapQuarters.map((item) => (
                <div
                  key={item.quarter}
                  className="rounded-2xl bg-brand-offwhite border border-brand-navy/10 p-5 flex flex-col"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold text-white"
                      style={{ backgroundColor: item.accent === '#F5C400' ? '#080857' : item.accent }}
                    >
                      {item.quarter}
                    </span>
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.accent }}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm text-brand-charcoal/85 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION E: CLOSING CTA + 4-CARD WALKTHROUGH FORM */}
      <section
        id="amanah-demo"
        className="py-12 lg:py-16 bg-brand-offwhite border-t border-brand-charcoal/5"
      >
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl bg-brand-navy text-white px-6 py-10 sm:px-10 sm:py-12 text-center shadow-2xl"
          >
            <div className="flex justify-center mb-6">
              <AmanahLogoLockup size="lg" />
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.08] uppercase text-brand-purewhite max-w-4xl mx-auto">
              RUN EVERY CAMPAIGN CALMLY,{' '}
              <span className="text-brand-yellow">WITHOUT THE ADMIN CHAOS.</span>
            </h2>

            <p className="mt-5 text-base md:text-lg text-brand-offwhite/90 leading-relaxed max-w-3xl mx-auto">
              See how D3 Amanah powers Qurban, Aqiqah, food pack drives, grocery aid, Sadaqah, Fidyah, and overseas or local community contributions in one calm platform.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <motion.a
                href={WHATSAPP_DEMO_URL}
                target="_blank"
                rel="noreferrer"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center text-center gap-2 rounded-full bg-brand-yellow px-8 py-4 text-sm sm:text-base font-semibold uppercase text-brand-navy shadow-lg hover:bg-brand-purewhite transition-colors"
              >
                <span>Book a 15 Min Live Walkthrough</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </motion.a>
              <motion.a
                href={LIVE_PLATFORM_URL}
                target="_blank"
                rel="noreferrer"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center text-center gap-2 rounded-full border-2 border-white px-7 py-4 text-sm sm:text-base font-semibold uppercase text-white hover:bg-white hover:text-brand-navy transition-colors"
              >
                <span>Explore Live Platform</span>
                <ExternalLink className="h-4 w-4 shrink-0" />
              </motion.a>
            </div>
            <p className="mt-4 text-sm text-brand-offwhite/75">
              No obligation. Walk through the storefront, organised payment ledger, WhatsApp alerts, and QR certificates live.
            </p>
          </motion.div>

          {/* Custom 4-Card D3 Amanah Walkthrough Application Form */}
          <div className="mx-auto max-w-4xl mt-12">
            <div className="text-center mb-6">
              <p className="inline-flex items-center rounded-full bg-[#E91E63]/10 text-[#E91E63] px-3.5 py-1 text-sm font-semibold mb-3">
                Walkthrough &amp; onboarding request
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-bold text-brand-navy tracking-tight">
                Book Your 15 Min Live Walkthrough Below
              </h3>
            </div>
            <D3AmanahForm />
          </div>
        </div>
      </section>

      {/* FULLSCREEN HERO SHOWCASE ZOOM MODAL */}
      <AnimatePresence>
        {isZoomModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsZoomModalOpen(false)}
            className="fixed inset-0 z-50 bg-brand-navy/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-6xl w-full rounded-2xl overflow-hidden bg-[#0D113E] shadow-2xl border border-white/20"
            >
              <div className="bg-brand-navy px-5 py-3 flex items-center justify-between text-white border-b border-white/10">
                <span className="text-xs sm:text-sm font-semibold text-brand-yellow">
                  D3 Amanah · Before vs. Calm Branded Autopilot
                </span>
                <button
                  type="button"
                  onClick={() => setIsZoomModalOpen(false)}
                  className="rounded-full bg-white/10 p-1.5 text-white hover:bg-brand-yellow hover:text-brand-navy transition-colors cursor-pointer"
                  aria-label="Close zoomed showcase"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <img
                src="/images/d3-amanah-hero-showcase.png"
                alt="Before manual peak-season chaos versus with D3 Amanah calm branded autopilot"
                className="w-full h-auto max-h-[82vh] object-contain bg-[#0D113E]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
