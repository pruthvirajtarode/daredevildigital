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
  Clock,
  Building2,
  Lock,
  Layers,
  Maximize2,
  X,
  Sliders,
  DollarSign,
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
  icon: typeof Globe;
}

const platformTabs: PlatformTab[] = [
  {
    id: 'storefront',
    step: '01',
    shortTitle: 'Website & Orders',
    title: 'Website & Orders',
    description:
      'Branded storefront for multi route packages, fractional shares, Niyah lists, and walk in orders.',
    callout: 'Live multi route stock & fractional share auto locking',
    image: '/images/amanah-storefront.png',
    alt: 'D3 Amanah branded booking storefront and 1/7th cow share pool locking screen',
    icon: Globe,
  },
  {
    id: 'payments',
    step: '02',
    shortTitle: 'Payment Dashboard',
    title: 'Payment Dashboard',
    description:
      'Track full payments, PayNow deposits, and overdue installments in one live ledger.',
    callout: 'Auto tracks deposits, balances & due dates',
    image: '/images/amanah-payments.png',
    alt: 'D3 Amanah real time payment and installment reconciliation dashboard',
    icon: CreditCard,
  },
  {
    id: 'whatsapp',
    step: '03',
    shortTitle: 'WhatsApp Automation',
    title: 'WhatsApp Automation',
    description:
      'Send automated receipts, installment reminders, and slaughter updates from your verified number.',
    callout: 'Sent automatically from your verified agency WhatsApp',
    image: '/images/amanah-whatsapp.png',
    alt: 'D3 Amanah official WhatsApp Business automation workflow and message preview',
    icon: MessageSquare,
  },
  {
    id: 'portal',
    step: '04',
    shortTitle: 'Participant Portal',
    title: 'Participant Portal',
    description:
      'Self serve customer login to check Niyah details, pay balances, and download certificates.',
    callout: '24/7 self serve tracking for every participant',
    image: '/images/amanah-portal.png',
    alt: 'D3 Amanah self serve mobile Participant Portal showing order status and downloads',
    icon: Smartphone,
  },
  {
    id: 'certificates',
    step: '05',
    shortTitle: 'QR Certificates',
    title: 'QR Certificates',
    description:
      'Log overseas ear tags and auto deliver tamper proof QR PDF certificates in seconds.',
    callout: 'Zero manual formatting, scannable QR verification',
    image: '/images/amanah-certificate.png',
    alt: 'D3 Amanah farm slaughter verification to branded QR PDF certificate preview',
    icon: QrCode,
  },
];

const workflowCards = [
  {
    icon: Layers,
    title: 'Multi Route & Multi Tier Quota Control',
    body: 'Real time stock locking across complex origin to destination packages, livestock grades, whole animals, and fractional shares so you never oversell a single head or share.',
  },
  {
    icon: Clock,
    title: 'Zero Installment Chasing',
    body: 'Automated PayNow deposit tracking, scheduled WhatsApp balance reminders, and pre slaughter payment cutoffs.',
  },
  {
    icon: MessageSquare,
    title: '80% Fewer Support DMs',
    body: 'Participants check their Niyah details, balance due, and slaughter status 24/7 inside their own Participant Portal.',
  },
  {
    icon: QrCode,
    title: 'Instant QR PDF Certificates',
    body: 'Log overseas ear tags once and automatically generate and deliver personalized, tamper proof QR certificates to every participant via Portal and WhatsApp.',
  },
];

const automatedSideItems = [
  {
    icon: Globe,
    title: 'Website & Orders',
    body: 'Branded storefront with multi route packages, livestock grades, fractional shares, multi name Niyah capture, and fast walk in order entry.',
  },
  {
    icon: CreditCard,
    title: 'Payment Dashboard',
    body: 'Track full payments, PayNow deposits, and overdue installments in one live ledger.',
  },
  {
    icon: MessageSquare,
    title: 'WhatsApp Automation',
    body: 'Trigger instant receipts, installment reminders, and slaughter updates from your verified WhatsApp Business number.',
  },
  {
    icon: Smartphone,
    title: 'Participant Portal',
    body: 'Self serve customer login to view Niyah names, pay remaining balances, and download receipts and certificates.',
  },
];

const comparisonRows = [
  {
    task: 'Taking Bookings',
    oldWay: 'Lost DMs, clunky forms, and zero share pool logic',
    d3Lead: '24/7 branded storefront',
    d3Rest: '+ 10 second walk in order entry',
  },
  {
    task: 'Installments',
    oldWay: 'Late night PayNow screenshot matching & missed balances',
    d3Lead: 'Live payment ledger',
    d3Rest: 'with auto reminders & cutoff rules',
  },
  {
    task: 'Customer Updates',
    oldWay: 'Staff buried under "Any update?" WhatsApp messages',
    d3Lead: '80% fewer DMs',
    d3Rest: 'via automated alerts & Participant Portal',
  },
  {
    task: 'Stock & Quotas',
    oldWay: 'Risk of overselling routes, grades, or fractional shares',
    d3Lead: 'Zero overselling',
    d3Rest: 'with real time atomic stock locking',
  },
  {
    task: 'Certificates',
    oldWay: 'Days of post Raya Canva edits, typos, and manual emails',
    d3Lead: 'Instant QR PDF certificates',
    d3Rest: 'delivered right after slaughter',
  },
];

const tierRows = [
  {
    component: 'One Time Setup',
    blurred: true,
    growth: 'S$800 (waived on annual)',
    scale: 'S$1,500 (custom storefront)',
    enterprise: 'S$2,500+ (white glove)',
  },
  {
    component: 'Platform Subscription',
    blurred: true,
    growth: 'S$149 / mo (billed annually)',
    scale: 'S$299 / mo (billed annually)',
    enterprise: 'S$599 / mo (billed annually)',
  },
  {
    component: 'Included Orders',
    blurred: false,
    growth: 'Up to 500 orders / yr',
    scale: 'Up to 2,000 orders / yr',
    enterprise: 'Up to 6,000 orders / yr',
  },
  {
    component: 'Order Overage Fee',
    blurred: true,
    growth: 'S$2.00 per extra order',
    scale: 'S$1.50 per extra order',
    enterprise: 'S$1.00 per extra order',
  },
  {
    component: 'WhatsApp Cloud API',
    blurred: false,
    growth: 'Utility alerts included + prepaid wallet',
    scale: 'Higher utility pool + lower msg rate',
    enterprise: 'Direct Meta Billing (BYO WABA)',
  },
  {
    component: 'Web & Portal',
    blurred: false,
    growth: 'Hosted subdomain + Participant Portal',
    scale: 'Custom domain + Storefront + Portal',
    enterprise: 'Multi brand storefronts + Custom webhooks',
  },
];

const WHATSAPP_DEMO_URL = `${contact.whatsapp}?text=${encodeURIComponent(
  'Hi Daredevil Digital, I would like to book a 15 min live walkthrough of D3 Amanah for our Qurban & Aqiqah operations (2027 Cohort).'
)}`;

export default function D3AmanahPage() {
  const [activeTab, setActiveTab] = useState<TabId>('storefront');
  const [shareVolume, setShareVolume] = useState<number>(400);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string; caption: string } | null>(null);

  const currentTab = platformTabs.find((t) => t.id === activeTab) || platformTabs[0];

  // Live impact calculator figures with transparent SG peak-season admin cost backing (S$22/hr)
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
        title="D3 Amanah | Qurban & Aqiqah Operations Platform"
        description="Automate your Qurban & Aqiqah operations before May 2027. Booking website, payment & installment tracking, automated WhatsApp Business alerts, Participant Portal, and instant QR certificates all in one platform."
        canonicalUrl="https://www.daredevildigital.com/d3-amanah"
        noIndex
      />

      {/* HERO SECTION */}
      <section className="relative bg-brand-navy text-white pt-12 pb-16 lg:pt-20 lg:pb-24 overflow-hidden">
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
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-brand-purewhite leading-[1.1]">
                Automate Your Qurban & Aqiqah Operations{' '}
                <span className="text-brand-yellow">Before May 2027.</span>
              </h1>

              <p className="mt-6 text-lg md:text-xl text-brand-offwhite/85 leading-relaxed max-w-xl">
                Booking website, Payment / Installment tracking, automated WhatsApp Business alerts, Participant Portal, and instant QR certificates all in one platform.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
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
                  href={WHATSAPP_DEMO_URL}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center justify-center text-center rounded-full border-2 border-white/40 px-6 py-3.5 text-sm sm:text-[15px] font-bold text-white hover:border-brand-yellow hover:text-brand-yellow transition-colors sm:whitespace-nowrap"
                >
                  Apply for March 2027 Onboarding
                </motion.a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/75">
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

            {/* Hero Visual: Real D3 Amanah Retina Dashboard Screenshot */}
            <motion.div
              className="lg:col-span-6"
              initial={{ opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.12, ease: 'easeOut' }}
            >
              <motion.button
                type="button"
                onClick={() =>
                  setLightboxImage({
                    src: '/images/amanah-hero-dashboard.png',
                    alt: 'D3 Amanah Admin Payment & Quota Dashboard with Participant Portal',
                    caption: 'D3 Amanah Admin Suite & Live Participant Portal',
                  })
                }
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                className="group relative block w-full rounded-2xl overflow-hidden border-2 border-white/15 bg-white shadow-2xl cursor-zoom-in text-left"
                aria-label="Inspect full size D3 Amanah dashboard"
              >
                <img
                  src="/images/amanah-hero-dashboard.png"
                  alt="D3 Amanah Admin Payment & Quota Dashboard and Participant Portal"
                  className="w-full h-auto block object-cover"
                />
                <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-brand-navy/90 px-3 py-1.5 text-[11px] font-bold text-brand-yellow shadow-md opacity-90 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Click to Expand</span>
                </div>
              </motion.button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 1: BUILT FOR QURBAN FULFILMENT */}
      <section className="py-16 lg:py-24 bg-brand-purewhite">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-4">
              PURPOSE BUILT FOR AGENCIES
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.1]">
              Built for Qurban Fulfilment. Not Generic E Commerce.
            </h2>
            <p className="mt-6 text-lg md:text-xl text-brand-charcoal/80 leading-relaxed">
              Spreadsheets and standard online stores break when managing multi country quotas, logistics routes, and split payments. D3 Amanah handles the exact workflows your team manages manually today:
            </p>
          </motion.div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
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
      <section className="py-16 lg:py-20 bg-brand-navy text-brand-offwhite">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl border border-white/10 bg-white/5 p-8 sm:p-12 lg:p-14"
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
                  Don't have a website or need help driving traffic through social media management? We can launch and grow your presence for you or plug our backend straight into your existing site.
                </p>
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

      {/* SECTION 3: INTERACTIVE 5 TAB PLATFORM SHOWCASE */}
      <section className="py-16 lg:py-24 bg-brand-offwhite">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-4">
              END TO END PLATFORM
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.1]">
              One Platform. From First Booking to Verified QR Certificate.
            </h2>
            <p className="mt-6 text-lg md:text-xl text-brand-charcoal/80 leading-relaxed">
              Need a booking website and social media growth, or just a powerhouse backend for your existing brand? D3 Amanah automates every step below:
            </p>
          </motion.div>

          {/* Mobile Quick Pill Bar */}
          <div className="mt-10 flex flex-wrap justify-center gap-2 lg:hidden">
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

          <div className="mt-8 lg:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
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

            {/* Right Column: Dynamic D3 Amanah Retina Visual + Callout Badge */}
            <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTab.id}
                  initial={{ opacity: 0, y: 14, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.985 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="space-y-4"
                >
                  <div className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-1.5 text-xs font-extrabold text-brand-navy shadow-sm">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{currentTab.callout}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        src: currentTab.image,
                        alt: currentTab.alt,
                        caption: `${currentTab.step}. ${currentTab.title}`,
                      })
                    }
                    className="group relative block w-full rounded-2xl overflow-hidden border border-brand-navy/15 bg-white shadow-2xl cursor-zoom-in text-left"
                    aria-label={`Expand ${currentTab.title} preview`}
                  >
                    <img
                      src={currentTab.image}
                      alt={currentTab.alt}
                      className="w-full h-auto block object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                    />
                    <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-brand-navy/90 px-3 py-1.5 text-[11px] font-bold text-brand-yellow shadow-md">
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
      <section className="py-14 lg:py-20 bg-brand-purewhite border-t border-brand-charcoal/5">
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
      <section className="py-16 lg:py-24 bg-brand-offwhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center mb-12"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-4">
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

      {/* SECTION 5: TIERED PLANS STRUCTURE (PRICING BLURRED UNTIL WALKTHROUGH) */}
      <section className="py-16 lg:py-24 bg-brand-purewhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            className="max-w-3xl mx-auto text-center mb-12"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-4">
              FLEXIBLE AGENCY TIERS
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-brand-navy tracking-tight leading-[1.1]">
              Plans Built to Scale With Your Annual Volume
            </h2>
            <p className="mt-5 text-lg text-brand-charcoal/80 leading-relaxed">
              Every tier includes annual season protection and dedicated onboarding. Complete the quick walkthrough form below to unlock your exact Founding Cohort pricing.
            </p>
          </motion.div>

          {/* Desktop Tiered Table with Blurred Pricing */}
          <div className="hidden md:block rounded-3xl border border-brand-navy/10 overflow-hidden shadow-lg bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-navy text-white">
                  <th className="py-5 px-6 text-xs font-bold uppercase tracking-wider w-[22%]">
                    Component
                  </th>
                  <th className="py-5 px-6 text-sm font-display font-bold w-[26%]">
                    Tier 1: Growth
                  </th>
                  <th className="py-5 px-6 text-sm font-display font-bold w-[26%] text-brand-yellow bg-white/5">
                    Tier 2: Scale
                  </th>
                  <th className="py-5 px-6 text-sm font-display font-bold w-[26%]">
                    Tier 3: Enterprise
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-charcoal/10">
                {tierRows.map((row) => (
                  <tr key={row.component} className="hover:bg-brand-offwhite/60 transition-colors">
                    <td className="py-4 px-6 font-display font-bold text-brand-navy text-sm">
                      {row.component}
                    </td>
                    {[row.growth, row.scale, row.enterprise].map((val, colIdx) => (
                      <td
                        key={`${row.component}-${colIdx}`}
                        className={`py-4 px-6 text-sm ${
                          colIdx === 1 ? 'bg-brand-yellow/10 font-semibold text-brand-navy' : 'text-brand-charcoal/85'
                        }`}
                      >
                        {row.blurred ? (
                          <div className="inline-flex items-center gap-2">
                            <span
                              className="blur-[6px] select-none pointer-events-none font-bold text-brand-navy"
                              aria-hidden="true"
                            >
                              {val}
                            </span>
                            <Lock className="h-3.5 w-3.5 text-brand-navy/45 shrink-0" />
                          </div>
                        ) : (
                          <span>{val}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Tier Cards with Blurred Pricing */}
          <div className="md:hidden space-y-4">
            {[
              { name: 'Tier 1: Growth', key: 'growth' as const, highlight: false },
              { name: 'Tier 2: Scale', key: 'scale' as const, highlight: true },
              { name: 'Tier 3: Enterprise', key: 'enterprise' as const, highlight: false },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`rounded-2xl border p-5 shadow-sm space-y-3 ${
                  tier.highlight
                    ? 'border-brand-navy bg-brand-yellow/10'
                    : 'border-brand-navy/10 bg-white'
                }`}
              >
                <div className="flex items-center justify-between border-b border-brand-navy/10 pb-3">
                  <h3 className="font-display text-lg font-bold text-brand-navy">{tier.name}</h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-navy/10 px-2.5 py-1 text-[10px] font-bold text-brand-navy">
                    <Lock className="h-3 w-3" /> Pricing on Demo
                  </span>
                </div>
                <div className="space-y-2.5">
                  {tierRows.map((row) => (
                    <div key={row.component} className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-bold text-brand-navy/80">{row.component}</span>
                      {row.blurred ? (
                        <span
                          className="blur-[6px] select-none pointer-events-none font-bold text-brand-navy text-right"
                          aria-hidden="true"
                        >
                          {row[tier.key]}
                        </span>
                      ) : (
                        <span className="text-brand-charcoal/85 text-right">{row[tier.key]}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={scrollToDemo}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-navy px-7 py-3.5 text-sm font-bold text-brand-yellow hover:bg-brand-yellow hover:text-brand-navy transition-colors shadow-md cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              <span>Unlock Your Tier Pricing on a 15 Min Walkthrough</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 6: CLOSING CTA + CUSTOM 4 CARD D3 AMANAH FORM (Light off-white section contrasts cleanly with Navy Footer) */}
      <section
        id="amanah-demo"
        className="py-16 lg:py-24 bg-brand-offwhite border-t border-brand-charcoal/5"
      >
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl bg-brand-navy text-brand-offwhite px-6 py-12 sm:px-12 sm:py-16 text-center shadow-2xl"
          >
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] text-brand-purewhite max-w-4xl mx-auto">
              Get Ready for Hari Raya Haji{' '}
              <span className="text-brand-yellow">(May 17, 2027)</span>, Without the Chaos.
            </h2>

            <p className="mt-6 text-lg md:text-xl text-brand-offwhite/85 leading-relaxed max-w-3xl mx-auto">
              We are onboarding a select group of Singapore & Malaysia Qurban & Aqiqah agencies by March 2027, giving your team plenty of time for website setup, WhatsApp Business approval, and test runs before peak campaign launch.
            </p>

            <div className="mt-8 flex flex-col items-center">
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
              <p className="mt-4 text-sm text-brand-offwhite/75">
                No obligation. See the live admin dashboard, WhatsApp automation, and Participant Portal in action.
              </p>
            </div>
          </motion.div>

          {/* Custom 4 Card D3 Amanah Walkthrough Application Form */}
          <div className="mx-auto max-w-4xl mt-14">
            <div className="text-center mb-8">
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
