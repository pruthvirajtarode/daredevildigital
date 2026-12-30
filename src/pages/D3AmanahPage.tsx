import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  Globe,
  CreditCard,
  MessageSquare,
  Smartphone,
  QrCode,
  ShieldCheck,
  Building2,
  Lock,
  Layers,
  Maximize2,
  X,
  Sliders,
  DollarSign,
  ExternalLink,
  Truck,
  Calendar,
  Minus,
} from 'lucide-react';
import SEO from '../components/ui/SEO';
import D3AmanahForm from '../components/sections/D3AmanahForm';
import { contact } from '../data/contact';

type TabId = 'storefront' | 'payments' | 'whatsapp' | 'portal' | 'certificates';

interface PlatformTab {
  id: TabId;
  step: string;
  shortTitle: string;
  title: string;
  description: string;
  callout: string;
  image: string;
  alt: string;
  secondaryImage?: string;
  secondaryLabel?: string;
  primaryLabel?: string;
  icon: typeof Globe;
}

const platformTabs: PlatformTab[] = [
  {
    id: 'storefront',
    step: '01',
    shortTitle: 'Website & Orders',
    title: 'Website & Orders',
    description:
      'Branded storefront for Qurban, Aqiqah, food pack drives, grocery aid, Sadaqah, and Fidyah, connected to automatic 1/7 cow share pooling and live quota caps so you never oversell.',
    callout: 'Multi-drive booking storefront & automatic 1/7 share pooling',
    image: '/images/amanah-storefront.png',
    alt: 'D3 Amanah branded booking storefront for Qurban, Aqiqah, and community drives',
    secondaryImage: '/images/amanah-quotas-live.png',
    primaryLabel: 'Booking Storefront',
    secondaryLabel: '1/7 Share Pooling & Quotas',
    icon: Globe,
  },
  {
    id: 'payments',
    step: '02',
    shortTitle: 'Payment Ledger',
    title: 'Organised Payment Ledger',
    description:
      'Every payment reference and receipt upload saved in one organised ledger for verification. Participant payments settle directly into your own bank or merchant account, with one-click accounting CSV export.',
    callout: 'Direct account settlement & organised payment ledger',
    image: '/images/amanah-payments.png',
    alt: 'D3 Amanah organised payment ledger and accounting CSV export',
    icon: CreditCard,
  },
  {
    id: 'whatsapp',
    step: '03',
    shortTitle: 'WhatsApp Updates',
    title: 'WhatsApp Business Automation',
    description:
      'Official WhatsApp Business milestone updates sent automatically for order confirmations, verified payments, fulfilment progress, and certificate delivery, plus seamless connection to your existing website.',
    callout: 'Automated WhatsApp Business milestone alerts & website sync',
    image: '/images/amanah-whatsapp.png',
    alt: 'D3 Amanah automated WhatsApp Business alerts and website order sync',
    icon: MessageSquare,
  },
  {
    id: 'portal',
    step: '04',
    shortTitle: 'Participant Portal',
    title: 'Self-Serve Participant Portal',
    description:
      'Mobile-first self-serve portal where participants check their 5-step live order progress, review registered names and Niyah details, view field partner updates, and download receipts anytime.',
    callout: '24/7 self-serve 5-step tracker & field proof gallery',
    image: '/images/amanah-portal.png',
    alt: 'D3 Amanah self-serve participant portal showing 5-step live order tracker',
    icon: Smartphone,
  },
  {
    id: 'certificates',
    step: '05',
    shortTitle: 'QR Certificates',
    title: 'Instant QR Digital Certificates',
    description:
      'Branded tamper-proof QR PDF certificates generated automatically once your office or overseas field partners upload completion proof, delivered straight to the Participant Portal and WhatsApp.',
    callout: 'Auto-generated QR PDF certificates with instant public verification',
    image: '/images/amanah-certificate.png',
    alt: 'D3 Amanah instant QR digital certificates with scannable verification code',
    icon: QrCode,
  },
];

const workflowCards = [
  {
    icon: Layers,
    title: '1/7 Share Pooling & Multi-Drive Quotas',
    body: 'Manage Qurban, Aqiqah, food pack drives, grocery aid, Sadaqah, Fidyah, and community contributions in one system with automatic 1/7 cow share pooling and real-time quota caps.',
  },
  {
    icon: CreditCard,
    title: 'Organised Payment Ledger & Direct Settlement',
    body: 'Every payment reference and receipt upload is saved in one organised ledger for verification. Participant payments settle directly into your own bank or merchant account. D3 Amanah never holds your funds.',
  },
  {
    icon: Truck,
    title: 'Local & Overseas Distribution + Field App',
    body: 'Coordinate local delivery zones and overseas distribution alongside a mobile app for overseas field partners to log fulfilment and upload photo proof in seconds.',
  },
  {
    icon: QrCode,
    title: 'Fewer Support Messages & Instant QR PDFs',
    body: 'Participants track all 5 milestones inside their self-serve portal and receive branded, scannable QR PDF certificates automatically via WhatsApp.',
  },
];

const automatedSideItems = [
  {
    icon: Globe,
    title: 'Branded Storefront for Every Campaign',
    body: 'Launch a white-label storefront for Qurban, Aqiqah, food pack drives, grocery aid, Sadaqah, and Fidyah with live quotas, 1/7 share pooling, and fast walk-in entry.',
  },
  {
    icon: CreditCard,
    title: 'Organised Ledger & Direct Settlement',
    body: 'Every payment reference and receipt upload saved in one organised ledger for verification, with funds settling directly into your own bank or merchant account.',
  },
  {
    icon: MessageSquare,
    title: 'Automated WhatsApp Business Alerts',
    body: 'Send verified order confirmations, fulfilment milestones, and QR certificate links automatically from your official agency WhatsApp Business channel.',
  },
  {
    icon: Smartphone,
    title: 'Self-Serve Portal & Field Partner Mobile App',
    body: 'Give donors 24/7 live status tracking while overseas field partners upload proof from their phones to trigger instant QR PDF certificates.',
  },
];

const comparisonRows = [
  {
    task: 'Taking Bookings',
    oldWay: 'Scattered forms, manual DMs, and no 1/7 share pool logic across drives',
    d3Lead: '24/7 branded storefront',
    d3Rest: 'for Qurban, Aqiqah, food packs & aid drives with live quotas',
  },
  {
    task: 'Payments & Verification',
    oldWay: 'Screenshots buried in WhatsApp chats and disconnected spreadsheets',
    d3Lead: 'One organised payment ledger',
    d3Rest: 'with every reference & receipt saved for fast verification + CSV export',
  },
  {
    task: 'Participant Updates',
    oldWay: 'Staff buried under repetitive "Any update?" messages all day',
    d3Lead: 'Automated WhatsApp updates',
    d3Rest: '+ 24/7 self-serve 5-step Participant Portal',
  },
  {
    task: 'Quotas & Distribution',
    oldWay: 'Risk of overselling shares and messy local or overseas dispatch sheets',
    d3Lead: 'Live quota locking',
    d3Rest: 'with local delivery zones, overseas dispatch & field partner mobile app',
  },
  {
    task: 'Certificates',
    oldWay: 'Days of manual design edits, spelling errors, and individual emails',
    d3Lead: 'Instant QR PDF certificates',
    d3Rest: 'auto-generated from completion proof with scannable verification',
  },
];

interface PricingFeature {
  text: string;
  muted?: boolean;
}

interface PricingTier {
  name: string;
  badge?: string;
  monthlyPrice: string;
  unitsCap: string;
  leadLine: string;
  highlight?: boolean;
  accentColor: string;
  features: PricingFeature[];
}

// Ordered LEFT to RIGHT: Enterprise -> Growth -> Starter
const pricingTiers: PricingTier[] = [
  {
    name: 'Enterprise',
    monthlyPrice: 'S$649',
    unitsCap: '1,501++ shares / units per year',
    leadLine: 'Everything in Growth, plus:',
    accentColor: '#2563EB',
    features: [
      { text: 'Multi-brand storefronts' },
      { text: 'Connect orders into your existing website' },
      { text: 'Direct WhatsApp Business billing' },
      { text: 'Multi-currency P&L & Net Profit' },
      { text: 'Full repeat-donor & cohort insights' },
      { text: 'Priority white-glove onboarding' },
    ],
  },
  {
    name: 'Growth',
    badge: 'Most popular',
    monthlyPrice: 'S$349',
    unitsCap: 'Up to 1,500 shares / units per year',
    leadLine: 'Everything in Starter, plus:',
    highlight: true,
    accentColor: '#F5C518',
    features: [
      { text: 'Custom domain & full white-label' },
      { text: 'Automatic 1/7 pooling & live quotas' },
      { text: 'Mobile app for overseas field partners' },
      { text: 'Local delivery zones & dispatch' },
      { text: '7,500 annual WhatsApp alerts' },
      { text: 'Full expense ledger & P&L' },
      { text: 'Standard donor insights & audit exports' },
      { text: 'Guided setup onboarding' },
    ],
  },
  {
    name: 'Starter',
    monthlyPrice: 'S$249',
    unitsCap: 'Up to 250 shares / units per year',
    leadLine: 'Key tier inclusions:',
    accentColor: '#E91E63',
    features: [
      { text: 'Hosted subdomain branded storefront' },
      { text: 'Basic quota limits & order tracking' },
      { text: 'Office upload for proof -> auto QR PDF' },
      { text: '1,250 annual WhatsApp alerts' },
      { text: 'Summary income & Net Profit view' },
      { text: 'CSV export & standard setup' },
      { text: 'No delivery zones or cohort insights', muted: true },
    ],
  },
];

const roadmapQuarters = [
  {
    quarter: 'Q1 2027',
    theme: 'Operations foundation',
    accent: '#2563EB',
    description:
      'Recurring bills scheduler, custom cost categories, and calm campaign setup ahead of peak season.',
  },
  {
    quarter: 'Q2 2027',
    theme: 'Smarter outreach',
    accent: '#E91E63',
    description:
      'Prepaid WhatsApp usage wallet and one-click recovery nudges for unfinished bookings.',
  },
  {
    quarter: 'Q3 2027',
    theme: 'Partner & donor growth',
    accent: '#F5C518',
    description:
      'Referral links for ustaz, mosques, and resellers plus clearer repeat-donor retention tracking.',
  },
  {
    quarter: 'Q4 2027',
    theme: 'Audit & next-season prep',
    accent: '#0D113E',
    description:
      'One-click year-end reporting packs, multi-drive impact summaries, and early pre-booking readiness.',
  },
];

const WHATSAPP_DEMO_URL = `${contact.whatsapp}?text=${encodeURIComponent(
  'Hi Daredevil Digital, I would like to book a 15-min live walkthrough of D3 Amanah for our Qurban, Aqiqah, and community campaign operations.'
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
  const [activeTab, setActiveTab] = useState<TabId>('storefront');
  const [storefrontView, setStorefrontView] = useState<'primary' | 'secondary'>('primary');
  const [shareVolume, setShareVolume] = useState<number>(400);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string; caption: string } | null>(null);

  // Ensure the browser tab favicon uses the official D3 ribbon mark on /d3-amanah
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

  const currentTab = platformTabs.find((t) => t.id === activeTab) || platformTabs[0];
  const activeTabImage =
    currentTab.id === 'storefront' && storefrontView === 'secondary' && currentTab.secondaryImage
      ? currentTab.secondaryImage
      : currentTab.image;

  // Live impact calculator figures based on typical peak campaign admin cost (S$22/hr)
  const adminHoursSaved = Math.round(shareVolume * 0.42);
  const adminCostBurnSaved = adminHoursSaved * 22;
  const whatsappDmsAvoided = Math.round(shareVolume * 3.2);
  const autoCertificates = shareVolume;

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
        description="Branded booking storefront, organised payment ledger, 1/7 share pooling, automated WhatsApp Business updates, self-serve participant portal, and instant QR certificates in one platform."
        canonicalUrl="https://www.daredevildigital.com/d3-amanah"
        favicon="/d3-ribbon-mark.png"
        noIndex
      />

      {/* HERO SECTION */}
      <section className="relative bg-brand-navy text-white pt-8 pb-12 lg:pt-12 lg:pb-14 overflow-hidden border-b border-brand-charcoal/5">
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            {/* Hero Copy */}
            <motion.div
              className="lg:col-span-6"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            >
              {/* Official Transparent D3 Ribbon Lockup + Clean Campaign & Operations Cloud Pill */}
              <div className="flex flex-wrap items-center gap-4 mb-5">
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
                Branded booking storefront, organised payment ledger, 1/7 share pooling, automated WhatsApp Business updates, self-serve participant portal, and instant QR certificates in one platform.
              </p>

              {/* Supported Campaign Types Pills */}
              <div className="mt-5 flex flex-wrap gap-2 text-xs sm:text-sm font-medium text-white">
                {[
                  'Qurban',
                  'Aqiqah',
                  'Food Pack Drives',
                  'Grocery Aid',
                  'Sadaqah & Fidyah',
                  'Local & Overseas Drives',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 border border-white/20 px-3.5 py-1 shadow-sm backdrop-blur-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-col gap-3.5 w-full max-w-md">
                <motion.button
                  type="button"
                  onClick={scrollToDemo}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full inline-flex items-center justify-center text-center gap-2 rounded-full bg-brand-yellow px-7 py-3.5 text-sm sm:text-base font-semibold uppercase text-brand-navy shadow-lg hover:bg-brand-purewhite transition-colors cursor-pointer"
                >
                  <span>Book a 15-Min Live Walkthrough</span>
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
                  <span>Explore Live Platform (d3amanah.com)</span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </motion.a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-brand-offwhite/80">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-yellow shrink-0" /> By Daredevil Digital
                </span>
                <span className="flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-brand-yellow shrink-0" /> Funds Settle Direct to Your Account
                </span>
                <span className="flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-brand-yellow shrink-0" /> 100% White-Label Ready
                </span>
              </div>
            </motion.div>

            {/* Hero Visual: Updated Live Production D3 Amanah Executive Dashboard */}
            <motion.div
              className="lg:col-span-6 space-y-3"
              initial={{ opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.12, ease: 'easeOut' }}
            >
              <motion.button
                type="button"
                onClick={() =>
                  setLightboxImage({
                    src: '/images/amanah-hero-dashboard.png',
                    alt: 'D3 Amanah Executive Operations Dashboard from d3amanah.com',
                    caption: 'D3 Amanah Executive Operations Dashboard (d3amanah.com)',
                  })
                }
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                className="group relative block w-full rounded-2xl overflow-hidden border-2 border-white/15 bg-white shadow-2xl cursor-zoom-in text-left"
                aria-label="Inspect full size D3 Amanah Executive Operations Dashboard"
              >
                <img
                  src="/images/amanah-hero-dashboard.png"
                  alt="D3 Amanah Executive Operations Dashboard showing organised payment ledger, active shares, and QR certificates"
                  className="w-full h-auto block object-cover"
                />
                <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-brand-navy/95 px-3.5 py-1.5 text-xs font-semibold text-brand-yellow shadow-md opacity-95 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Click to Expand</span>
                </div>
              </motion.button>

              {/* Executive Highlights Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-white/90 font-semibold">
                  Organised Payment Ledger
                </div>
                <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-white/90 font-semibold">
                  Local &amp; Overseas Distribution
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-brand-yellow font-semibold">
                  Zero Overselling Quotas
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 1: PURPOSE-BUILT FOR CAMPAIGN & COMMUNITY FULFILMENT */}
      <section className="py-12 lg:py-16 bg-brand-purewhite">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center rounded-full bg-[#E91E63]/10 text-[#E91E63] px-3.5 py-1 text-sm font-semibold mb-4">
              Purpose-built for community fulfilment
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.12]">
              Built for Qurban, Aqiqah &amp; Year-Round Aid Drives. Not Generic E-Commerce.
            </h2>
            <p className="mt-4 text-lg text-brand-charcoal/80 leading-relaxed">
              Spreadsheets and standard online stores break when managing Qurban shares, Aqiqah bookings, food pack drives, grocery aid, Sadaqah, Fidyah, and overseas completion proof. D3 Amanah handles the exact workflows your team runs all year:
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
            {workflowCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  whileHover={{ y: -5 }}
                  className="rounded-3xl border border-brand-charcoal/10 bg-brand-offwhite p-7 sm:p-8 flex flex-col shadow-sm hover:shadow-xl hover:border-brand-navy/25 transition-all"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-12 w-12 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-display text-xl lg:text-2xl font-bold text-brand-navy leading-snug">
                      {card.title}
                    </h3>
                  </div>
                  <p className="text-base text-brand-charcoal/80 leading-relaxed">
                    {card.body}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2: EVERYTHING ORGANISED, FROM BOOKING TO CERTIFICATE */}
      <section className="py-12 lg:py-14 bg-brand-navy text-white">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl border border-white/10 bg-white/5 p-7 sm:p-10 lg:p-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5">
                <p className="inline-flex items-center rounded-full bg-brand-yellow/15 text-brand-yellow px-3.5 py-1 text-sm font-semibold mb-4">
                  Complete fulfilment engine
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold text-white tracking-tight leading-[1.12]">
                  Everything Organised, From Booking to Certificate.
                </h2>
                <p className="mt-5 text-lg text-white/85 leading-relaxed">
                  Launch a dedicated white-label booking storefront or connect orders straight into your existing website. D3 Amanah runs Qurban, Aqiqah, food packs, grocery aid, Sadaqah, Fidyah, and overseas or local drives end to end.
                </p>
                <div className="mt-6">
                  <a
                    href={LIVE_PLATFORM_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-brand-yellow hover:text-white transition-colors"
                  >
                    <span>Explore the live platform on d3amanah.com</span>
                    <ExternalLink className="h-4 w-4 shrink-0" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 gap-3.5">
                {automatedSideItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.title}
                      whileHover={{ x: 4 }}
                      className="flex items-start gap-4 rounded-2xl bg-white/10 p-5 border border-white/10 hover:border-brand-yellow/40 transition-colors"
                    >
                      <div className="h-10 w-10 rounded-xl bg-brand-yellow/15 text-brand-yellow flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-white">
                          {item.title}
                        </h3>
                        <p className="text-sm text-white/80 mt-1 leading-relaxed">
                          {item.body}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE 5-TAB LIVE PLATFORM SHOWCASE */}
      <section className="py-12 lg:py-16 bg-brand-offwhite">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center rounded-full bg-[#2563EB]/10 text-[#2563EB] px-3.5 py-1 text-sm font-semibold mb-4">
              Live platform preview
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.12]">
              One Platform. From First Booking to Verified QR Certificate.
            </h2>
            <p className="mt-4 text-lg text-brand-charcoal/80 leading-relaxed">
              Explore the core workspaces inside D3 Amanah across storefront bookings, payment verification, WhatsApp updates, participant tracking, and QR certificates:
            </p>
          </motion.div>

          {/* Mobile Quick Pill Bar */}
          <div className="mt-7 flex flex-wrap justify-center gap-2 lg:hidden">
            {platformTabs.map((tab) => {
              const isSelected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-brand-navy text-brand-yellow shadow-md'
                      : 'bg-white text-brand-navy border border-brand-navy/15 hover:border-brand-navy'
                  }`}
                >
                  {tab.step}. {tab.shortTitle}
                </button>
              );
            })}
          </div>

          <div className="mt-6 lg:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: 5 Interactive Tabs */}
            <div className="lg:col-span-5 space-y-3">
              {platformTabs.map((tab) => {
                const Icon = tab.icon;
                const isSelected = tab.id === activeTab;
                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={isSelected}
                    whileHover={{ x: isSelected ? 0 : 4 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className={`w-full text-left rounded-2xl p-5 transition-colors border cursor-pointer ${
                      isSelected
                        ? 'bg-brand-navy text-white border-brand-navy shadow-xl'
                        : 'bg-white text-brand-charcoal border-brand-charcoal/10 hover:border-brand-navy/40 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-brand-yellow text-brand-navy'
                            : 'bg-brand-navy/5 text-brand-navy'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`text-xs font-semibold ${
                            isSelected ? 'text-brand-yellow' : 'text-[#E91E63]'
                          }`}
                        >
                          Module {tab.step}
                        </span>
                        <h3
                          className={`font-display text-base sm:text-lg font-bold mt-0.5 ${
                            isSelected ? 'text-white' : 'text-brand-navy'
                          }`}
                        >
                          {tab.title}
                        </h3>
                        <AnimatePresence initial={false}>
                          {isSelected && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <p className="pt-2 text-xs sm:text-sm text-white/85 leading-relaxed">
                                {tab.description}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Right Column: Live Screen + Callout Badge */}
            <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${currentTab.id}-${currentTab.id === 'storefront' ? storefrontView : 'main'}`}
                  initial={{ opacity: 0, y: 14, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.985 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-1.5 text-xs font-bold text-brand-navy shadow-sm">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{currentTab.callout}</span>
                    </div>

                    {currentTab.secondaryImage && (
                      <div className="inline-flex rounded-full bg-white p-1 border border-brand-navy/15 shadow-sm">
                        <button
                          type="button"
                          onClick={() => setStorefrontView('primary')}
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            storefrontView === 'primary'
                              ? 'bg-brand-navy text-brand-yellow'
                              : 'text-brand-navy/70 hover:text-brand-navy'
                          }`}
                        >
                          {currentTab.primaryLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => setStorefrontView('secondary')}
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                            storefrontView === 'secondary'
                              ? 'bg-brand-navy text-brand-yellow'
                              : 'text-brand-navy/70 hover:text-brand-navy'
                          }`}
                        >
                          {currentTab.secondaryLabel}
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        src: activeTabImage,
                        alt: currentTab.alt,
                        caption: `${currentTab.step}. ${currentTab.title} (d3amanah.com)`,
                      })
                    }
                    className="group relative block w-full rounded-2xl overflow-hidden border border-brand-navy/15 bg-white shadow-2xl cursor-zoom-in text-left"
                    aria-label={`Expand ${currentTab.title} preview`}
                  >
                    <img
                      src={activeTabImage}
                      alt={currentTab.alt}
                      className="w-full h-auto block object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                    />
                    <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-brand-navy/95 px-3.5 py-1.5 text-xs font-semibold text-brand-yellow shadow-md">
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Click to Expand</span>
                    </div>
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE SEASONAL IMPACT & COST ESTIMATOR */}
      <section className="py-12 lg:py-14 bg-brand-purewhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl bg-brand-navy text-white p-8 sm:p-10 lg:p-12 shadow-2xl"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-yellow mb-2">
                  <Sliders className="h-4 w-4" />
                  <span>Interactive campaign impact estimator</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-[1.15]">
                  See How Much Peak Season Admin &amp; Cost You Eliminate
                </h2>
                <p className="mt-2 text-base text-white/80">
                  Slide to match your organisation's annual shares or units across Qurban, Aqiqah, food packs, and community drives.
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-5 py-3 text-center shrink-0">
                <p className="text-xs text-white/75 font-semibold">
                  Annual shares / units
                </p>
                <p className="font-display text-3xl font-bold text-brand-yellow">
                  {shareVolume.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mt-7">
              <input
                type="range"
                min={100}
                max={2000}
                step={50}
                value={shareVolume}
                onChange={(e) => setShareVolume(Number(e.target.value))}
                aria-label="Annual shares or units volume"
                className="w-full h-2.5 rounded-full appearance-none bg-white/20 accent-[#F5C518] cursor-pointer"
              />
              <div className="flex justify-between text-xs font-medium text-white/65 mt-2">
                <span>100 units</span>
                <span>500 units</span>
                <span>1,000 units</span>
                <span>2,000 units</span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-brand-yellow/15 border border-brand-yellow/40 p-5">
                <p className="text-xs font-semibold text-brand-yellow flex items-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5" /> Est. admin cost saved
                </p>
                <p className="font-display text-3xl font-bold text-brand-yellow mt-1">
                  S${adminCostBurnSaved.toLocaleString()}
                </p>
                <p className="text-xs text-white/80 mt-1">
                  Saved per year in staff hours
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
                <p className="text-xs font-semibold text-white/75">
                  Admin hours saved
                </p>
                <p className="font-display text-3xl font-bold text-white mt-1">
                  {adminHoursSaved.toLocaleString()} hrs
                </p>
                <p className="text-xs text-white/75 mt-1">
                  Organised ledger &amp; faster verification
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
                <p className="text-xs font-semibold text-white/75">
                  Support messages reduced
                </p>
                <p className="font-display text-3xl font-bold text-emerald-300 mt-1">
                  {whatsappDmsAvoided.toLocaleString()}+
                </p>
                <p className="text-xs text-white/75 mt-1">
                  Handled by portal &amp; auto alerts
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
                <p className="text-xs font-semibold text-white/75">
                  Auto QR certificates
                </p>
                <p className="font-display text-3xl font-bold text-white mt-1">
                  {autoCertificates.toLocaleString()} PDFs
                </p>
                <p className="text-xs text-white/75 mt-1">
                  Delivered automatically with zero typos
                </p>
              </div>
            </div>

            <p className="mt-5 text-xs text-white/65 leading-relaxed">
              *Illustrative estimate based on S$22/hr average peak-season operations and customer support cost across order logging, payment reference verification, manual WhatsApp replies, and certificate formatting.
            </p>
          </motion.div>
        </div>
      </section>

      {/* SECTION 4: BEFORE VS. AFTER D3 AMANAH */}
      <section className="py-12 lg:py-16 bg-brand-offwhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center mb-9"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center rounded-full bg-[#E91E63]/10 text-[#E91E63] px-3.5 py-1 text-sm font-semibold mb-4">
              Before vs. After D3 Amanah
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.12]">
              Replace Peak Season Chaos With Predictable Operations
            </h2>
          </motion.div>

          {/* Desktop Comparison Table */}
          <div className="hidden md:block rounded-3xl border border-brand-navy/10 overflow-hidden shadow-lg bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-navy text-white">
                  <th className="py-4 px-6 text-sm font-semibold w-[22%]">
                    Operational task
                  </th>
                  <th className="py-4 px-6 text-sm font-semibold w-[39%] text-white/80">
                    The old way (Manual bottlenecks)
                  </th>
                  <th className="py-4 px-6 text-sm font-semibold w-[39%] text-brand-yellow">
                    With D3 Amanah (Organised operations)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-charcoal/10">
                {comparisonRows.map((row) => (
                  <tr key={row.task} className="hover:bg-brand-offwhite/70 transition-colors">
                    <td className="py-5 px-6 font-display font-bold text-brand-navy text-base">
                      {row.task}
                    </td>
                    <td className="py-5 px-6 text-base text-brand-charcoal/75">
                      <div className="flex items-start gap-2.5">
                        <XCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
                        <span>{row.oldWay}</span>
                      </div>
                    </td>
                    <td className="py-5 px-6 text-base text-brand-navy bg-brand-yellow/10">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong className="font-bold">{row.d3Lead}</strong> {row.d3Rest}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Comparison Cards */}
          <div className="md:hidden space-y-4">
            {comparisonRows.map((row) => (
              <div
                key={row.task}
                className="rounded-2xl border border-brand-navy/10 bg-white p-5 shadow-sm space-y-3"
              >
                <h3 className="font-display text-lg font-bold text-brand-navy">
                  {row.task}
                </h3>
                <div className="flex items-start gap-2.5 text-sm text-brand-charcoal/75">
                  <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-semibold text-rose-600">
                      The old way
                    </span>
                    {row.oldWay}
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-sm text-brand-navy rounded-xl bg-brand-yellow/15 p-3">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-semibold text-emerald-700">
                      With D3 Amanah
                    </span>
                    <strong className="font-bold">{row.d3Lead}</strong> {row.d3Rest}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: PRICING (ENTERPRISE -> GROWTH -> STARTER) + SHARED INCLUSIONS BAR */}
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
              Transparent annual pricing
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.12]">
              Clear Plans Built to Scale With Every Campaign
            </h2>
            <p className="mt-4 text-lg text-brand-charcoal/80 leading-relaxed">
              Participant payments settle directly into your own bank or merchant account. D3 Amanah never holds your funds.
            </p>
          </motion.div>

          {/* Compact Shared Inclusions Bar */}
          <div className="mb-8 rounded-2xl border border-brand-navy/12 bg-brand-offwhite px-5 py-3.5 text-center text-sm font-medium text-brand-navy shadow-xs">
            <span className="font-bold text-brand-navy mr-2">Every tier includes:</span>
            <span className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-brand-charcoal/90">
              <span>&#10003; Qurban, Aqiqah, food packs &amp; aid drives</span>
              <span className="text-brand-navy/30" aria-hidden="true">&middot;</span>
              <span>&#10003; Organised payment ledger</span>
              <span className="text-brand-navy/30" aria-hidden="true">&middot;</span>
              <span>&#10003; Self-serve portal &amp; QR PDF certs</span>
            </span>
          </div>

          {/* 3 Package Cards: Enterprise -> Growth -> Starter */}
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

                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span
                      className={`font-display text-4xl font-extrabold tracking-tight ${
                        tier.highlight ? 'text-brand-yellow' : 'text-brand-navy'
                      }`}
                    >
                      {tier.monthlyPrice}
                    </span>
                    <span className={`text-sm font-medium ${tier.highlight ? 'text-white/75' : 'text-brand-charcoal/65'}`}>
                      / mo
                    </span>
                  </div>

                  <div
                    className={`mt-4 rounded-xl px-4 py-2.5 text-sm font-semibold ${
                      tier.highlight
                        ? 'bg-white/10 text-brand-yellow border border-white/15'
                        : 'bg-white text-brand-navy border border-brand-navy/10'
                    }`}
                  >
                    {tier.unitsCap}
                  </div>

                  <p
                    className={`mt-5 text-xs font-bold ${
                      tier.highlight ? 'text-white/80' : 'text-brand-navy/80'
                    }`}
                  >
                    {tier.leadLine}
                  </p>

                  <ul className="mt-3.5 space-y-2.5 text-sm">
                    {tier.features.map((feat) => (
                      <li key={feat.text} className="flex items-start gap-2.5">
                        {feat.muted ? (
                          <Minus className="h-4 w-4 shrink-0 mt-0.5 text-brand-charcoal/45" />
                        ) : (
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 mt-0.5 ${
                              tier.highlight ? 'text-brand-yellow' : 'text-emerald-600'
                            }`}
                          />
                        )}
                        <span
                          className={
                            feat.muted
                              ? 'text-brand-charcoal/60'
                              : tier.highlight
                              ? 'text-white/90'
                              : 'text-brand-charcoal/85'
                          }
                        >
                          {feat.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-4">
                  <button
                    type="button"
                    onClick={scrollToDemo}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition-colors cursor-pointer ${
                      tier.highlight
                        ? 'bg-brand-yellow text-brand-navy hover:bg-white'
                        : 'bg-brand-navy text-white hover:bg-brand-yellow hover:text-brand-navy'
                    }`}
                  >
                    <span>Book {tier.name} Walkthrough</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-6 text-center text-sm text-brand-charcoal/75 max-w-3xl mx-auto leading-relaxed">
            Billed annually in SGD. Funds settle directly to your account. Shares and units apply across Qurban, Aqiqah, food pack drives, grocery aid, and community contributions.
          </p>
        </div>
      </section>

      {/* SECTION 6: 2027 QUARTERLY FEATURE ROLLOUT TEASER */}
      <section className="py-12 lg:py-16 bg-brand-offwhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center mb-10"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="inline-flex items-center gap-2 rounded-full bg-brand-navy/8 text-brand-navy px-3.5 py-1 text-sm font-semibold mb-4">
              <Calendar className="h-4 w-4 text-[#2563EB]" />
              <span>2027 feature roadmap</span>
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-brand-navy tracking-tight leading-[1.15]">
              Included as your platform grows
            </h2>
            <p className="mt-3 text-base sm:text-lg text-brand-charcoal/75 leading-relaxed">
              Every active subscription receives planned quarterly upgrades designed around real campaign cycles.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {roadmapQuarters.map((item, idx) => (
              <motion.div
                key={item.quarter}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.4, delay: idx * 0.07 }}
                className="rounded-2xl bg-white border border-brand-navy/10 p-6 shadow-sm flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold text-white"
                    style={{ backgroundColor: item.accent === '#F5C518' ? '#0D113E' : item.accent }}
                  >
                    {item.quarter}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.accent }}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-display text-lg font-bold text-brand-navy leading-snug">
                  {item.theme}
                </h3>
                <p className="mt-2 text-sm text-brand-charcoal/75 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: CLOSING CTA + CUSTOM 4-CARD D3 AMANAH FORM */}
      <section
        id="amanah-demo"
        className="py-12 lg:py-16 bg-brand-purewhite border-t border-brand-charcoal/5"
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
              See how D3 Amanah powers Qurban, Aqiqah, food pack drives, grocery aid, Sadaqah, Fidyah, and overseas or local community contributions in one organised platform.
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
                <span>Schedule Your 15-Min Demo</span>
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
                <span>Explore Live Platform (d3amanah.com)</span>
                <ExternalLink className="h-4 w-4 shrink-0" />
              </motion.a>
            </div>
            <p className="mt-4 text-sm text-white/75">
              No obligation. See the live Executive Dashboard, 1/7 Share Pooling, organised payment ledger, and Participant Portal in action.
            </p>
          </motion.div>

          {/* Custom 4-Card D3 Amanah Walkthrough Application Form */}
          <div className="mx-auto max-w-4xl mt-12">
            <div className="text-center mb-6">
              <p className="inline-flex items-center rounded-full bg-[#E91E63]/10 text-[#E91E63] px-3.5 py-1 text-sm font-semibold mb-3">
                Walkthrough &amp; onboarding request
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-bold text-brand-navy tracking-tight">
                Book Your 15-Min Live Walkthrough Below
              </h3>
            </div>
            <D3AmanahForm />
          </div>
        </div>
      </section>

      {/* FULLSCREEN IMAGE LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-50 bg-brand-navy/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-6xl w-full rounded-2xl overflow-hidden bg-white shadow-2xl border border-white/20"
            >
              <div className="bg-brand-navy px-5 py-3 flex items-center justify-between text-white">
                <span className="text-xs sm:text-sm font-semibold text-brand-yellow">
                  {lightboxImage.caption}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="rounded-full bg-white/10 p-1.5 text-white hover:bg-brand-yellow hover:text-brand-navy transition-colors cursor-pointer"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <img
                src={lightboxImage.src}
                alt={lightboxImage.alt}
                className="w-full h-auto max-h-[82vh] object-contain bg-brand-offwhite"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
