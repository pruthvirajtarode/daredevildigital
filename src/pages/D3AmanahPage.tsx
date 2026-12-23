import { useState } from 'react';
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
      'White label Qurban & Aqiqah booking storefront (/book/d3-amanah-sg) connected to live 1/7 Cow Share Pooling (POOL-ID-001) with hard quota caps and zero overselling.',
    callout: 'Live multi country storefront & 1/7 share pooling (Zero Overselling)',
    image: '/images/amanah-storefront.png',
    alt: 'Live D3 Amanah white label Qurban and Aqiqah booking storefront',
    secondaryImage: '/images/amanah-quotas-live.png',
    primaryLabel: 'Booking Storefront',
    secondaryLabel: '1/7 Share Pooling (POOL-ID-001)',
    icon: Globe,
  },
  {
    id: 'payments',
    step: '02',
    shortTitle: 'Payment Dashboard',
    title: 'Payment Dashboard',
    description:
      'Direct PayNow UEN merchant settlement ledger with verified collections, SG Community Charity Meat Stock tracking, and 1 click Accounting CSV Export.',
    callout: 'Direct PayNow Settlement Ledger & Accounting CSV Export',
    image: '/images/amanah-payments.png',
    alt: 'Live D3 Amanah Direct PayNow Settlement Ledger and Accounting CSV Export',
    icon: CreditCard,
  },
  {
    id: 'whatsapp',
    step: '03',
    shortTitle: 'WhatsApp Automation',
    title: 'WhatsApp Automation',
    description:
      'Official WhatsApp Business API utility alerts, prepaid wallet architecture, and HMAC-SHA256 website sync webhooks sending verified payment and slaughter updates automatically.',
    callout: 'Official WhatsApp Business API & HMAC-SHA256 Website Sync',
    image: '/images/amanah-whatsapp.png',
    alt: 'Live D3 Amanah WhatsApp Business Utility Registry and HMAC-SHA256 Webhook Sync',
    icon: MessageSquare,
  },
  {
    id: 'portal',
    step: '04',
    shortTitle: 'Participant Portal',
    title: 'Participant Portal',
    description:
      'Mobile first self serve Participant Portal with a 5 step live order tracker, Niyah confirmation, livestock health logs, and Farm Partner PWA proof gallery.',
    callout: '24/7 self serve 5 step tracker & Farm Partner PWA proof gallery',
    image: '/images/amanah-portal.png',
    alt: 'Live D3 Amanah self serve Participant Portal showing 5 step tracker and livestock logs',
    icon: Smartphone,
  },
  {
    id: 'certificates',
    step: '05',
    shortTitle: 'QR Certificates',
    title: 'QR Certificates',
    description:
      'White label tamper proof QR Digital Certificates auto generated from Farm Partner PWA slaughter logs with instant public verification (/verify/:code) and WhatsApp dispatch.',
    callout: 'Tamper proof QR Digital Certificates with instant /verify/:code check',
    image: '/images/amanah-certificate.png',
    alt: 'Live D3 Amanah Instant QR Digital Certificates with scannable verification code',
    icon: QrCode,
  },
];

const workflowCards = [
  {
    icon: Layers,
    title: '1/7 Cow Share Pooling & Hard Quota Caps',
    body: 'Visual 7 slot cattle batching (POOL-ID-001) and real time quota caps across Indonesia, Australia, Cambodia, and Palestine so you never oversell a single head or share.',
  },
  {
    icon: CreditCard,
    title: 'Direct PayNow Settlement & Charity Stock',
    body: 'Funds settle straight into your agency PayNow UEN or Stripe account, with live tracking for SG Community Charity Meat Stock (retained 1/3 & 2/3 portions) and 1 click Accounting CSV exports.',
  },
  {
    icon: Truck,
    title: 'SG Cold Chain Dispatch & Farm Partner PWA',
    body: 'Coordinate 5 zone Singapore cold chain delivery alongside an installable Farm Partner PWA that lets overseas field teams upload ear tag and slaughter proof in seconds.',
  },
  {
    icon: QrCode,
    title: '80% Fewer Support DMs & Instant QR PDFs',
    body: 'Every participant tracks all 5 milestones inside their self serve Participant Portal and receives a verified, tamper proof QR Digital Certificate automatically via WhatsApp.',
  },
];

const automatedSideItems = [
  {
    icon: Globe,
    title: 'White Label Storefront & 1/7 Pooling',
    body: 'Branded booking website with multi country programmes, whole animals, 1/7 cow share pooling, multi name Niyah capture, and fast walk in order entry.',
  },
  {
    icon: CreditCard,
    title: 'Direct PayNow Settlement Ledger',
    body: 'Track verified PayNow UEN, card, and bank transfers in one live ledger with SG Community Charity Meat Stock allocation and instant Accounting CSV export.',
  },
  {
    icon: MessageSquare,
    title: 'Official WhatsApp Business Alerts',
    body: 'Trigger automated payment confirmations, slaughter milestones, and QR certificate delivery directly from your verified agency WhatsApp Business number.',
  },
  {
    icon: Smartphone,
    title: 'Self Serve Participant Portal & Farm PWA',
    body: '5 step live tracking for every participant plus an installable Farm Partner PWA for overseas slaughter proof and instant QR certificate generation.',
  },
];

const comparisonRows = [
  {
    task: 'Taking Bookings',
    oldWay: 'Lost DMs, clunky forms, and zero 1/7 share pool logic',
    d3Lead: '24/7 white label storefront',
    d3Rest: '+ 1/7 cow share pooling & fast walk in entry',
  },
  {
    task: 'Payments & Accounting',
    oldWay: 'Late night PayNow screenshot matching & manual Excel sheets',
    d3Lead: 'Direct PayNow settlement ledger',
    d3Rest: 'with 1 click Accounting CSV export',
  },
  {
    task: 'Customer Updates',
    oldWay: 'Staff buried under "Any update?" WhatsApp messages',
    d3Lead: '80% fewer DMs',
    d3Rest: 'via automated WhatsApp alerts & 5 step Participant Portal',
  },
  {
    task: 'Stock, Quotas & Dispatch',
    oldWay: 'Risk of overselling shares and messy cold chain delivery sheets',
    d3Lead: 'Zero overselling',
    d3Rest: 'with hard quota caps & SG 5 zone cold chain dispatch',
  },
  {
    task: 'Certificates',
    oldWay: 'Days of post Raya Canva edits, typos, and manual emails',
    d3Lead: 'Instant QR Digital Certificates',
    d3Rest: 'auto generated from Farm PWA with /verify/:code check',
  },
];

interface PricingTier {
  name: string;
  badge?: string;
  monthlyPrice: string;
  setupText: string;
  annualNote: string;
  sharesCap: string;
  whatsappPool: string;
  highlight?: boolean;
  features: string[];
}

const v2PricingTiers: PricingTier[] = [
  {
    name: 'Starter',
    monthlyPrice: 'S$149',
    setupText: 'Setup S$800 -> S$0 on annual billing',
    annualNote: 'Billed annually (Setup fee waived)',
    sharesCap: 'Up to 250 shares / yr',
    whatsappPool: 'Basic WhatsApp alerts (1,250 / yr pool)',
    features: [
      'Hosted white label booking storefront & Participant Portal',
      'Direct PayNow UEN settlement ledger & Accounting CSV export',
      'Admin manual photo upload -> Auto QR Digital PDF certificate',
      'Basic WhatsApp Business milestone alerts (1,250 / yr pool)',
      'Singapore Phase 1 Cloud | PDPA compliant',
    ],
  },
  {
    name: 'Growth',
    badge: 'MOST POPULAR',
    monthlyPrice: 'S$349',
    setupText: 'Setup S$1,500 -> S$0 on annual billing',
    annualNote: 'Billed annually (Setup fee waived)',
    sharesCap: 'Up to 1,500 shares / yr',
    whatsappPool: 'Full WhatsApp alerts (7,500 / yr pool)',
    highlight: true,
    features: [
      'Everything in Starter + Custom Domain white label storefront',
      '1/7 Cow Share Pooling (POOL-ID-001) & hard quota caps',
      'SG Cold Chain 5 Zone Dispatch & Charity Meat Stock tracking',
      'Installable Farm Partner PWA for overseas slaughter proof',
      'Full WhatsApp Business automation (7,500 / yr utility pool)',
    ],
  },
  {
    name: 'Enterprise',
    monthlyPrice: 'S$699',
    setupText: 'Custom white glove onboarding',
    annualNote: 'Billed annually for high volume agencies',
    sharesCap: 'Unlimited shares / yr',
    whatsappPool: 'BYO WABA (Direct Meta Billing)',
    features: [
      'Everything in Growth with Unlimited annual shares',
      'Multi brand storefronts & dedicated tenant isolation',
      'HMAC-SHA256 Website Sync & custom API webhooks',
      'Bring Your Own WhatsApp Business Account (BYO WABA)',
      'Dedicated priority Dhul Hijjah launch support',
    ],
  },
];

const WHATSAPP_DEMO_URL = `${contact.whatsapp}?text=${encodeURIComponent(
  'Hi Daredevil Digital, I would like to book a 15 min live walkthrough of D3 Amanah for our Qurban & Aqiqah operations (2027 Cohort).'
)}`;

const LIVE_PLATFORM_URL = 'https://d3amanah.com';

export default function D3AmanahPage() {
  const [activeTab, setActiveTab] = useState<TabId>('storefront');
  const [storefrontView, setStorefrontView] = useState<'primary' | 'secondary'>('primary');
  const [shareVolume, setShareVolume] = useState<number>(400);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string; caption: string } | null>(null);

  const currentTab = platformTabs.find((t) => t.id === activeTab) || platformTabs[0];
  const activeTabImage =
    currentTab.id === 'storefront' && storefrontView === 'secondary' && currentTab.secondaryImage
      ? currentTab.secondaryImage
      : currentTab.image;

  // Live impact calculator figures with transparent SG peak season admin cost backing (S$22/hr)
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
        title="D3 Amanah | Islamic Operations Cloud for Qurban & Aqiqah Agencies"
        description="Branded booking website, live PayNow & quota dashboards, 1/7 share pooling, automated WhatsApp Business alerts, Participant Portal, and instant QR certificates all in one platform."
        canonicalUrl="https://www.daredevildigital.com/d3-amanah"
        noIndex
      />

      {/* HERO SECTION */}
      <section className="relative bg-brand-navy text-white pt-8 pb-12 lg:pt-12 lg:pb-14 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 20%, #F5C400 0%, transparent 45%), radial-gradient(circle at 15% 85%, #6F2420 0%, transparent 45%)',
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
              {/* Official D3 Amanah Horizontal Logo + Phase 1 Cloud Tag */}
              <div className="flex flex-wrap items-center gap-3 mb-5">
                <div className="inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-md">
                  <img
                    src="/d3-amanah-logo.png"
                    alt="D3 Amanah Islamic Operations Cloud by Daredevil Digital"
                    className="h-8 sm:h-9 w-auto object-contain"
                  />
                </div>
                <span className="inline-flex items-center rounded-full border border-brand-yellow/40 bg-brand-yellow/10 px-3.5 py-1.5 text-[11px] font-bold tracking-wider uppercase text-brand-yellow">
                  Singapore Phase 1 Cloud | Qurban 1448H
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-brand-purewhite leading-[1.1]">
                Automate Your Qurban & Aqiqah Operations{' '}
                <span className="text-brand-yellow">Before May 2027.</span>
              </h1>

              <p className="mt-5 text-lg md:text-xl text-brand-offwhite/85 leading-relaxed max-w-xl">
                Branded booking website, live PayNow & quota dashboards, 1/7 share pooling, automated WhatsApp Business alerts, Participant Portal, and instant QR certificates all in one platform.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <motion.button
                  type="button"
                  onClick={scrollToDemo}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center justify-center text-center gap-2 rounded-full bg-brand-yellow px-6 py-3.5 text-sm sm:text-[15px] font-bold text-brand-navy shadow-lg hover:bg-white transition-colors cursor-pointer sm:whitespace-nowrap"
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
                  className="inline-flex items-center justify-center text-center gap-2 rounded-full border-2 border-white/40 px-6 py-3.5 text-sm sm:text-[15px] font-bold text-white hover:border-brand-yellow hover:text-brand-yellow transition-colors sm:whitespace-nowrap"
                >
                  <span>Explore Live Platform (d3amanah.com)</span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </motion.a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/80">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-yellow shrink-0" /> Built in Singapore by D3
                </span>
                <span className="flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-brand-yellow shrink-0" /> PDPA Compliant Cloud
                </span>
                <span className="flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-brand-yellow shrink-0" /> 100% White Label Ready
                </span>
              </div>
            </motion.div>

            {/* Hero Visual: Real Live Production D3 Amanah Executive Dashboard */}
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
                    alt: 'Live D3 Amanah Executive Operations Dashboard from d3amanah.com',
                    caption: 'Live D3 Amanah Executive Operations Dashboard (d3amanah.com)',
                  })
                }
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                className="group relative block w-full rounded-2xl overflow-hidden border-2 border-white/15 bg-white shadow-2xl cursor-zoom-in text-left"
                aria-label="Inspect full size live D3 Amanah Executive Operations Dashboard"
              >
                <img
                  src="/images/amanah-hero-dashboard.png"
                  alt="Live D3 Amanah Executive Operations Dashboard showing Direct PayNow Settlement, Active Shares, and QR Certificates"
                  className="w-full h-auto block object-cover"
                />
                <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-brand-navy/95 px-3.5 py-1.5 text-[11px] font-bold text-brand-yellow shadow-md opacity-95 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Click to Expand</span>
                </div>
              </motion.button>

              {/* Real V2 Executive KPI Highlights Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-white/90 font-semibold">
                  Direct PayNow Settlement
                </div>
                <div className="rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-white/90 font-semibold">
                  SG Charity Meat Stock (1/3 & 2/3)
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-brand-yellow font-semibold">
                  Zero Overselling Quotas
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 1: BUILT FOR QURBAN FULFILMENT */}
      <section className="py-10 lg:py-14 bg-brand-purewhite">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-3">
              PURPOSE BUILT FOR SINGAPORE AGENCIES
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.1]">
              Built for Qurban Fulfilment. Not Generic E Commerce.
            </h2>
            <p className="mt-4 text-lg md:text-xl text-brand-charcoal/80 leading-relaxed">
              Spreadsheets and standard online stores break when managing multi country quotas, 1/7 cow share pooling, SG cold chain delivery, and overseas slaughter proof. D3 Amanah handles the exact workflows your team runs today:
            </p>
          </motion.div>

          <div className="mt-9 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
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
                    <div className="h-12 w-12 rounded-xl bg-brand-burgundy/10 text-brand-burgundy flex items-center justify-center shrink-0">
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

      {/* SECTION 2: EVERYTHING AUTOMATED, FROM BOOKING TO CERTIFICATE */}
      <section className="py-10 lg:py-12 bg-brand-navy text-brand-offwhite">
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
                <p className="text-xs font-bold uppercase tracking-widest text-brand-yellow mb-4">
                  COMPLETE FULFILMENT ENGINE
                </p>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-purewhite tracking-tight leading-[1.1]">
                  Everything Automated, From Booking to Certificate.
                </h2>
                <p className="mt-6 text-lg text-brand-offwhite/85 leading-relaxed">
                  Need a dedicated white label booking storefront or want to plug our powerhouse backend straight into your existing agency website via HMAC-SHA256 webhooks? D3 Amanah runs your entire operation end to end.
                </p>
                <div className="mt-6">
                  <a
                    href={LIVE_PLATFORM_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-brand-yellow hover:text-white transition-colors"
                  >
                    <span>Try the 1 Click Agency Admin Demo on d3amanah.com</span>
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
                        <p className="text-sm text-brand-offwhite/80 mt-1 leading-relaxed">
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

      {/* SECTION 3: INTERACTIVE 5 TAB LIVE PLATFORM SHOWCASE */}
      <section className="py-10 lg:py-14 bg-brand-offwhite">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-3">
              LIVE PRODUCTION PLATFORM SCREENS
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.1]">
              One Platform. From First Booking to Verified QR Certificate.
            </h2>
            <p className="mt-4 text-lg md:text-xl text-brand-charcoal/80 leading-relaxed">
              Explore real production screens captured directly from our live D3 Amanah SaaS platform at d3amanah.com:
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
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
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
                          className={`text-[11px] font-bold uppercase tracking-wider ${
                            isSelected ? 'text-brand-yellow' : 'text-brand-burgundy'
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

            {/* Right Column: Live Production Screen + Callout Badge */}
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
                    <div className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-1.5 text-xs font-extrabold text-brand-navy shadow-sm">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{currentTab.callout}</span>
                    </div>

                    {currentTab.secondaryImage && (
                      <div className="inline-flex rounded-full bg-white p-1 border border-brand-navy/15 shadow-sm">
                        <button
                          type="button"
                          onClick={() => setStorefrontView('primary')}
                          className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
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
                          className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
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
                        caption: `${currentTab.step}. ${currentTab.title} (Live on d3amanah.com)`,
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
                    <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-brand-navy/95 px-3.5 py-1.5 text-[11px] font-bold text-brand-yellow shadow-md">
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

      {/* INTERACTIVE SEASONAL IMPACT & COST BURN ESTIMATOR */}
      <section className="py-10 lg:py-12 bg-brand-purewhite border-t border-brand-charcoal/5">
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
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-yellow mb-2">
                  <Sliders className="h-4 w-4" />
                  <span>INTERACTIVE SEASONAL IMPACT & COST ESTIMATOR</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-brand-purewhite tracking-tight leading-[1.15]">
                  See How Much Peak Season Admin & Cost You Eliminate
                </h2>
                <p className="mt-2 text-base text-brand-offwhite/80">
                  Slide to match your agency's annual Qurban & Aqiqah share volume.
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 px-5 py-3 text-center shrink-0">
                <p className="text-[11px] uppercase tracking-wider text-white/70 font-bold">
                  Annual Shares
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
                aria-label="Annual Qurban and Aqiqah share volume"
                className="w-full h-2.5 rounded-full appearance-none bg-white/20 accent-[#F5C400] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-semibold text-white/60 mt-2">
                <span>100 shares</span>
                <span>500 shares</span>
                <span>1,000 shares</span>
                <span>2,000 shares</span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-brand-yellow/15 border border-brand-yellow/40 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-brand-yellow flex items-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5" /> Est. Admin Cost Burned
                </p>
                <p className="font-display text-3xl font-bold text-brand-yellow mt-1">
                  S${adminCostBurnSaved.toLocaleString()}
                </p>
                <p className="text-xs text-white/80 mt-1">
                  Saved per season in staff hours
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-white/70">
                  Admin Hours Saved
                </p>
                <p className="font-display text-3xl font-bold text-white mt-1">
                  {adminHoursSaved.toLocaleString()} hrs
                </p>
                <p className="text-xs text-white/75 mt-1">
                  Zero spreadsheet & PayNow chasing
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-white/70">
                  WhatsApp DMs Eliminated
                </p>
                <p className="font-display text-3xl font-bold text-emerald-300 mt-1">
                  {whatsappDmsAvoided.toLocaleString()}+
                </p>
                <p className="text-xs text-white/75 mt-1">
                  Handled by Portal & auto alerts
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-white/70">
                  Auto QR Certificates
                </p>
                <p className="font-display text-3xl font-bold text-white mt-1">
                  {autoCertificates.toLocaleString()} PDFs
                </p>
                <p className="text-xs text-white/75 mt-1">
                  Delivered instantly with zero typos
                </p>
              </div>
            </div>

            <p className="mt-5 text-xs text-white/60 leading-relaxed">
              *Financial estimate based on S$22/hr average Singapore peak season admin & customer support cost across PayNow reconciliation, manual WhatsApp replies, and certificate formatting.
            </p>
          </motion.div>
        </div>
      </section>

      {/* SECTION 4: BEFORE VS. AFTER D3 AMANAH */}
      <section className="py-10 lg:py-14 bg-brand-offwhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center mb-8"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-3">
              BEFORE VS. AFTER D3 AMANAH
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.1]">
              Replace Peak Season Chaos With Predictable Automation
            </h2>
          </motion.div>

          {/* Desktop Comparison Table */}
          <div className="hidden md:block rounded-3xl border border-brand-navy/10 overflow-hidden shadow-lg bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-navy text-white">
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider w-[22%]">
                    Operational Task
                  </th>
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider w-[39%] text-white/80">
                    The Old Way (Manual Bottlenecks)
                  </th>
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider w-[39%] text-brand-yellow">
                    With D3 Amanah (Automated Outcomes)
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
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-rose-600">
                      The Old Way (Manual Bottlenecks)
                    </span>
                    {row.oldWay}
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-sm text-brand-navy rounded-xl bg-brand-yellow/15 p-3">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      With D3 Amanah (Automated Outcomes)
                    </span>
                    <strong className="font-bold">{row.d3Lead}</strong> {row.d3Rest}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: V2 B2B SAAS PRICING MATRIX (ANNUAL BILLING, SETUP FEE WAIVED) */}
      <section className="py-10 lg:py-14 bg-brand-purewhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center mb-10"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-3">
              SINGAPORE PHASE 1 CLOUD PRICING (QURBAN 1448H)
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.1]">
              Transparent Plans Built to Scale With Your Annual Shares
            </h2>
            <p className="mt-4 text-lg text-brand-charcoal/80 leading-relaxed">
              Annual billing waives one time setup fees for our March 2027 Founding Cohort. All participant payments settle directly into your own agency PayNow UEN or Stripe account.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
            {v2PricingTiers.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all ${
                  tier.highlight
                    ? 'bg-brand-navy text-white border-2 border-brand-yellow shadow-2xl relative'
                    : 'bg-brand-offwhite text-brand-charcoal border border-brand-navy/10 shadow-sm'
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
                      <span className="rounded-full bg-brand-yellow px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-brand-navy">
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
                    <span className={`text-sm font-semibold ${tier.highlight ? 'text-white/75' : 'text-brand-charcoal/65'}`}>
                      / month
                    </span>
                  </div>

                  <p
                    className={`mt-2 text-xs font-bold ${
                      tier.highlight ? 'text-emerald-300' : 'text-emerald-700'
                    }`}
                  >
                    {tier.setupText}
                  </p>
                  <p className={`text-xs mt-0.5 ${tier.highlight ? 'text-white/70' : 'text-brand-charcoal/60'}`}>
                    {tier.annualNote}
                  </p>

                  <div
                    className={`mt-5 rounded-xl px-4 py-3 text-xs font-bold ${
                      tier.highlight
                        ? 'bg-white/10 text-brand-yellow border border-white/15'
                        : 'bg-white text-brand-navy border border-brand-navy/10'
                    }`}
                  >
                    <div>{tier.sharesCap}</div>
                    <div className={`font-medium mt-0.5 ${tier.highlight ? 'text-white/80' : 'text-brand-charcoal/70'}`}>
                      {tier.whatsappPool}
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3 text-sm">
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
        </div>
      </section>

      {/* SECTION 6: CLOSING CTA + CUSTOM 4 CARD D3 AMANAH FORM */}
      <section
        id="amanah-demo"
        className="py-10 lg:py-14 bg-brand-offwhite border-t border-brand-charcoal/5"
      >
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl bg-brand-navy text-brand-offwhite px-6 py-10 sm:px-10 sm:py-12 text-center shadow-2xl"
          >
            <div className="inline-flex items-center rounded-xl bg-white px-4 py-2 shadow-md mb-6">
              <img
                src="/d3-amanah-logo.png"
                alt="D3 Amanah Islamic Operations Cloud by Daredevil Digital"
                className="h-8 w-auto object-contain"
              />
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] text-brand-purewhite max-w-4xl mx-auto">
              Get Ready for Hari Raya Haji{' '}
              <span className="text-brand-yellow">(May 17, 2027)</span>, Without the Chaos.
            </h2>

            <p className="mt-6 text-lg md:text-xl text-brand-offwhite/85 leading-relaxed max-w-3xl mx-auto">
              We are onboarding our Singapore Phase 1 Cohort of Qurban & Aqiqah agencies by March 2027, giving your team plenty of time for storefront setup, WhatsApp Business approval, and test runs before peak campaign launch.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <motion.a
                href={WHATSAPP_DEMO_URL}
                target="_blank"
                rel="noreferrer"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center text-center gap-2 rounded-full bg-brand-yellow px-8 py-4 text-base font-bold text-brand-navy shadow-lg hover:bg-brand-purewhite transition-colors"
              >
                <span>Schedule Your 15 Min Demo</span>
                <ArrowRight className="h-5 w-5 shrink-0" />
              </motion.a>
              <motion.a
                href={LIVE_PLATFORM_URL}
                target="_blank"
                rel="noreferrer"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center text-center gap-2 rounded-full border-2 border-white/40 px-7 py-4 text-base font-bold text-white hover:border-brand-yellow hover:text-brand-yellow transition-colors"
              >
                <span>Explore Live Platform</span>
                <ExternalLink className="h-4 w-4 shrink-0" />
              </motion.a>
            </div>
            <p className="mt-4 text-sm text-brand-offwhite/75">
              No obligation. See the live Executive Dashboard, 1/7 Share Pooling, Farm Partner PWA, and Participant Portal in action.
            </p>
          </motion.div>

          {/* Custom 4 Card D3 Amanah Walkthrough Application Form */}
          <div className="mx-auto max-w-4xl mt-10">
            <div className="text-center mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-3">
                MARCH 2027 ONBOARDING APPLICATION
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-bold text-brand-navy tracking-tight">
                Book Your 15 Min Live Walkthrough Below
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
                <span className="text-xs sm:text-sm font-bold text-brand-yellow">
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
