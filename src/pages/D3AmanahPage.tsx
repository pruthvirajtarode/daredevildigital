import { useState } from 'react';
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
  FileWarning,
  Users,
  Calendar,
  Download,
  Check,
  Building2,
  Lock,
  Layers,
} from 'lucide-react';
import SEO from '../components/ui/SEO';
import ContactForm from '../components/sections/ContactForm';
import { contact } from '../data/contact';

type TabId = 'storefront' | 'payments' | 'whatsapp' | 'portal' | 'certificates';

interface PlatformTab {
  id: TabId;
  step: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  description: string;
  callout: string;
  icon: typeof Globe;
}

const platformTabs: PlatformTab[] = [
  {
    id: 'storefront',
    step: '01',
    shortTitle: 'Website & Orders',
    title: 'Instant Agency Website & Order Creation',
    subtitle: "Don't have a website? We launch yours for you.",
    description:
      'Get a fast, mobile-first Qurban & Aqiqah storefront under your own brand, complete with multi-country packages (Indonesia, Australia, Cambodia, Palestine & more), whole animals or 1/7th shares, and multi-name Niyah capture at checkout. Walk-in or phone orders can also be logged by staff in seconds.',
    callout: 'Live multi-country stock & 1/7th share auto-locking',
    icon: Globe,
  },
  {
    id: 'payments',
    step: '02',
    shortTitle: 'Payment Dashboard',
    title: 'Payment & Installment Dashboard',
    subtitle: 'Real-time visibility into every dollar collected and pending.',
    description:
      'Track full payments and flexible installment plans in one clean ledger. See paid vs. outstanding balances at a glance, reconcile PayNow and online payments without manual spreadsheet matching, and automatically release unpaid slots before your slaughter cutoff.',
    callout: 'Auto-tracks deposits, balances & due dates',
    icon: CreditCard,
  },
  {
    id: 'whatsapp',
    step: '03',
    shortTitle: 'WhatsApp Automation',
    title: 'Official WhatsApp Business Automation',
    subtitle: 'Keep participants informed automatically from your own number.',
    description:
      'Connect your official WhatsApp Business API to send instant order confirmations, installment reminders, payment receipts, and slaughter completion alerts automatically. Zero copy-pasting. Zero missed follow-ups.',
    callout: 'Sent automatically from your verified agency WhatsApp',
    icon: MessageSquare,
  },
  {
    id: 'portal',
    step: '04',
    shortTitle: 'Participant Portal',
    title: 'Self-Serve Participant Portal',
    subtitle: 'Cut inbound support messages by up to 80%.',
    description:
      'Every participant who signs up automatically gets access to their personal Participant Portal. They can log in anytime to view their registered Niyah names, check installment balances, pay remaining dues, track livestock status, and download their official receipts and certificates.',
    callout: '24/7 self-serve tracking for every participant',
    icon: Smartphone,
  },
  {
    id: 'certificates',
    step: '05',
    shortTitle: 'QR Certificates',
    title: 'Automated Farm-to-QR Certificate Generation',
    subtitle: 'Turn overseas slaughter proof into branded PDFs in seconds.',
    description:
      "Once your field team logs the ear tag and slaughter completion, D3 Amanah automatically generates a personalized, tamper-proof QR PDF Certificate with the participant's exact Niyah details and delivers it directly to their Participant Portal and WhatsApp.",
    callout: 'Zero manual formatting, scannable QR verification',
    icon: QrCode,
  },
];

const problemCards = [
  {
    icon: Clock,
    title: 'Manual Order & Payment Chasing',
    body: 'Staff spend late nights matching PayNow bank transfers to spreadsheets, tracking partial deposits, and manually texting customers whose second installment is overdue.',
  },
  {
    icon: MessageSquare,
    title: 'Endless "Any Update?" WhatsApp Messages',
    body: 'Without a self-serve status tracker, hundreds of participants message your hotline asking if their payment cleared, which country their animal is assigned to, or when their certificate is ready.',
  },
  {
    icon: FileWarning,
    title: 'Last-Minute Certificate Bottlenecks',
    body: 'Manually typing participant Niyah names into Canva or Word templates after overseas slaughter leads to spelling mistakes, delays, and exhausted staff.',
  },
];

const comparisonRows = [
  {
    task: 'Taking Bookings',
    oldWay: 'Google Forms, DMs, or basic store without share logic',
    d3Way: 'Branded booking website + fast staff order entry',
  },
  {
    task: 'Installments',
    oldWay: 'Manual bank statement checks & spreadsheet formulas',
    d3Way: 'Live payment dashboard with automated reminders',
  },
  {
    task: 'Customer Updates',
    oldWay: 'Staff replying to hundreds of WhatsApp DMs daily',
    d3Way: 'Automated WhatsApp Business alerts + Participant Portal',
  },
  {
    task: 'Stock & Quotas',
    oldWay: 'Risk of overselling 1/7th shares across countries',
    d3Way: 'Real-time atomic quota locking per slaughter country',
  },
  {
    task: 'Certificates',
    oldWay: 'Hours of manual editing & emailing PDFs post-Raya',
    d3Way: 'Auto-generated QR PDF certificates delivered instantly',
  },
];

const WHATSAPP_DEMO_URL = `${contact.whatsapp}?text=${encodeURIComponent(
  'Hi Daredevil Digital, I would like to book a 15-min live walkthrough of D3 Amanah for our Qurban & Aqiqah operations (2027 Cohort).'
)}`;

function MiniQrSvg({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="4" fill="#FFFFFF" />
      <rect x="3" y="3" width="10" height="10" rx="1.5" stroke="#080652" strokeWidth="2.2" />
      <rect x="6" y="6" width="4" height="4" fill="#080652" />
      <rect x="23" y="3" width="10" height="10" rx="1.5" stroke="#080652" strokeWidth="2.2" />
      <rect x="26" y="6" width="4" height="4" fill="#080652" />
      <rect x="3" y="23" width="10" height="10" rx="1.5" stroke="#080652" strokeWidth="2.2" />
      <rect x="6" y="26" width="4" height="4" fill="#080652" />
      <rect x="16" y="4" width="3" height="3" fill="#080652" />
      <rect x="16" y="10" width="3" height="6" fill="#080652" />
      <rect x="4" y="16" width="6" height="3" fill="#080652" />
      <rect x="13" y="16" width="6" height="3" fill="#080652" />
      <rect x="22" y="16" width="4" height="4" fill="#080652" />
      <rect x="29" y="16" width="4" height="3" fill="#080652" />
      <rect x="16" y="22" width="3" height="4" fill="#080652" />
      <rect x="22" y="23" width="5" height="3" fill="#080652" />
      <rect x="30" y="22" width="3" height="6" fill="#080652" />
      <rect x="16" y="29" width="6" height="4" fill="#080652" />
      <rect x="25" y="29" width="8" height="4" fill="#080652" />
    </svg>
  );
}

function TabVisualPreview({ activeTab }: { activeTab: TabId }) {
  if (activeTab === 'storefront') {
    return (
      <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-xl overflow-hidden">
        <div className="bg-brand-navy px-4 py-3 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-yellow" />
            <span className="text-xs font-bold tracking-wider uppercase">
              Agency Booking Storefront · Live Stock
            </span>
          </div>
          <span className="text-[11px] font-semibold bg-white/10 px-2.5 py-0.5 rounded-full text-brand-yellow">
            Atomic Lock Active
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal/50 mb-2.5">
              1. Select Slaughter Country & Package
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { country: 'Indonesia', pkg: '1/7th Cow Share', price: 'S$295', slots: '8 slots left', active: true },
                { country: 'Australia', pkg: 'Whole Sheep', price: 'S$380', slots: '12 slots left', active: false },
                { country: 'Cambodia', pkg: '1/7th Cow Share', price: 'S$245', slots: '6 slots left', active: false },
                { country: 'Palestine', pkg: 'Emergency Qurban', price: 'S$450', slots: '4 slots left', active: false },
              ].map((item) => (
                <div
                  key={item.country}
                  className={`rounded-xl p-3 border text-left transition-all ${
                    item.active
                      ? 'border-brand-navy bg-brand-navy/5 ring-1 ring-brand-navy'
                      : 'border-brand-charcoal/10 bg-brand-offwhite/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-brand-navy">{item.country}</span>
                    <span className="text-xs font-extrabold text-brand-navy">{item.price}</span>
                  </div>
                  <p className="text-[11px] text-brand-charcoal/70 mt-0.5">{item.pkg}</p>
                  <span className="inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {item.slots}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-brand-offwhite p-4 border border-brand-charcoal/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-brand-navy">Cow Pool #ID-042 (1/7th Shares)</span>
              <span className="text-[11px] font-semibold text-emerald-700">5 / 7 Locked</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((slot) => (
                <div
                  key={slot}
                  className={`h-7 rounded-md flex items-center justify-center text-[11px] font-bold ${
                    slot <= 4
                      ? 'bg-brand-navy text-white'
                      : slot === 5
                      ? 'bg-brand-yellow text-brand-navy ring-2 ring-brand-navy'
                      : 'bg-white border border-dashed border-brand-charcoal/25 text-brand-charcoal/40'
                  }`}
                >
                  {slot <= 5 ? `S${slot}` : '+'}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal/50">
              2. Multi-Name Niyah Capture
            </p>
            <div className="rounded-lg border border-brand-charcoal/10 bg-white px-3 py-2 flex items-center justify-between text-xs">
              <span className="font-medium text-brand-charcoal">1. Ahmad bin Hassan</span>
              <span className="text-[11px] text-brand-navy font-semibold">Qurban · Full Payment</span>
            </div>
            <div className="rounded-lg border border-brand-charcoal/10 bg-white px-3 py-2 flex items-center justify-between text-xs">
              <span className="font-medium text-brand-charcoal">2. Siti Aminah binte Yusof</span>
              <span className="text-[11px] text-brand-burgundy font-semibold">Qurban · 2x Installment</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'payments') {
    return (
      <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-xl overflow-hidden">
        <div className="bg-brand-navy px-4 py-3 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-yellow" />
            <span className="text-xs font-bold tracking-wider uppercase">
              Payment & Installment Ledger
            </span>
          </div>
          <span className="text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full">
            PayNow Reconciled
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-brand-navy p-3.5 text-white">
              <p className="text-[10px] uppercase tracking-wider text-white/60">Collected</p>
              <p className="text-base sm:text-lg font-extrabold text-brand-yellow mt-0.5">S$148,450</p>
              <p className="text-[10px] text-emerald-300 mt-0.5">94% reconciled</p>
            </div>
            <div className="rounded-xl bg-brand-offwhite p-3.5 border border-brand-charcoal/10">
              <p className="text-[10px] uppercase tracking-wider text-brand-charcoal/50">Pending Dues</p>
              <p className="text-base sm:text-lg font-extrabold text-brand-navy mt-0.5">S$9,680</p>
              <p className="text-[10px] text-brand-burgundy mt-0.5">18 due in 5 days</p>
            </div>
            <div className="rounded-xl bg-brand-offwhite p-3.5 border border-brand-charcoal/10">
              <p className="text-[10px] uppercase tracking-wider text-brand-charcoal/50">Cutoff Lock</p>
              <p className="text-base sm:text-lg font-extrabold text-brand-navy mt-0.5">Auto</p>
              <p className="text-[10px] text-brand-charcoal/60 mt-0.5">7 days pre-Raya</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {[
              {
                id: '#AMN-418',
                name: 'Ahmad bin Hassan',
                plan: 'Full Payment · PayNow',
                amount: 'S$590 / S$590',
                status: 'Paid in Full',
                tone: 'bg-emerald-100 text-emerald-800',
              },
              {
                id: '#AMN-421',
                name: 'Nurul Huda binte Ali',
                plan: 'Installment 2 of 2 · Auto-Reminder Sent',
                amount: 'S$190 / S$380',
                status: 'Due 12 Apr',
                tone: 'bg-amber-100 text-amber-800',
              },
              {
                id: '#AMN-429',
                name: 'Hafizuddin Rahman',
                plan: 'Walk-in Order · Logged by Staff',
                amount: 'S$295 / S$295',
                status: 'Verified',
                tone: 'bg-emerald-100 text-emerald-800',
              },
              {
                id: '#AMN-434',
                name: 'Faridah Salleh',
                plan: 'Unpaid Hold · Releases in 24h',
                amount: 'S$0 / S$245',
                status: 'Auto-Release',
                tone: 'bg-rose-100 text-rose-800',
              },
            ].map((row) => (
              <div
                key={row.id}
                className="rounded-xl border border-brand-charcoal/10 p-3 flex flex-wrap items-center justify-between gap-2 bg-white"
              >
                <div>
                  <p className="text-xs font-bold text-brand-navy">
                    {row.id} · {row.name}
                  </p>
                  <p className="text-[11px] text-brand-charcoal/60">{row.plan}</p>
                </div>
                <div className="text-right flex items-center gap-2.5">
                  <span className="text-xs font-bold text-brand-charcoal">{row.amount}</span>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${row.tone}`}>
                    {row.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'whatsapp') {
    return (
      <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-xl overflow-hidden">
        <div className="bg-brand-navy px-4 py-3 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#25D366]" />
            <span className="text-xs font-bold tracking-wider uppercase">
              Official WhatsApp Business API Flow
            </span>
          </div>
          <span className="text-[11px] font-semibold bg-white/10 text-emerald-300 px-2.5 py-0.5 rounded-full">
            Verified Sender
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-3 gap-2">
            {[
              { step: 'Trigger 1', label: 'Order & Receipt' },
              { step: 'Trigger 2', label: 'Installment Due' },
              { step: 'Trigger 3', label: 'Slaughter + QR' },
            ].map((item, idx) => (
              <div
                key={item.step}
                className={`rounded-xl p-2.5 text-center border ${
                  idx === 2
                    ? 'border-[#25D366] bg-emerald-50'
                    : 'border-brand-charcoal/10 bg-brand-offwhite'
                }`}
              >
                <p className="text-[10px] font-bold uppercase text-brand-charcoal/50">{item.step}</p>
                <p className="text-xs font-bold text-brand-navy mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#ECE5DD] p-4 border border-brand-charcoal/10 space-y-3">
            <div className="flex items-center gap-2.5 bg-[#075E54] text-white px-3.5 py-2.5 rounded-xl">
              <div className="h-7 w-7 rounded-full bg-brand-yellow text-brand-navy font-extrabold text-xs flex items-center justify-center shrink-0">
                QA
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold truncate flex items-center gap-1">
                  Your Agency Official <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                </p>
                <p className="text-[10px] text-white/75">Official Business Account</p>
              </div>
            </div>

            <div className="bg-white rounded-xl rounded-tl-none p-3.5 shadow-sm text-xs text-brand-charcoal space-y-2 max-w-[92%]">
              <p className="font-bold text-brand-navy">
                Assalamualaikum En. Ahmad,
              </p>
              <p className="leading-relaxed">
                Alhamdulillah, your Qurban for <span className="font-semibold">Ahmad bin Hassan</span>{' '}
                (Indonesia 1/7 Cow Share, Tag <span className="font-semibold">#ID-JKT-0482</span>) has been completed on 10 Dhul Hijjah.
              </p>
              <div className="rounded-lg bg-brand-offwhite border border-brand-navy/10 px-3 py-2 flex items-center justify-between">
                <span className="font-semibold text-brand-navy text-[11px]">
                  Qurban_Cert_AMN418.pdf
                </span>
                <span className="text-[10px] font-bold text-emerald-700">QR Verified</span>
              </div>
              <p className="text-[10px] text-brand-charcoal/45 text-right">11:42 AM · Delivered automatically</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'portal') {
    return (
      <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-xl overflow-hidden">
        <div className="bg-brand-navy px-4 py-3 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-yellow" />
            <span className="text-xs font-bold tracking-wider uppercase">
              Self-Serve Participant Portal
            </span>
          </div>
          <span className="text-[11px] font-semibold bg-white/10 text-brand-yellow px-2.5 py-0.5 rounded-full">
            Zero Login Friction
          </span>
        </div>

        <div className="p-5 sm:p-6 bg-brand-offwhite/60">
          <div className="mx-auto max-w-sm rounded-[28px] border-4 border-brand-navy bg-white shadow-lg overflow-hidden">
            <div className="bg-brand-navy px-5 py-4 text-white">
              <div className="flex items-center justify-between text-[11px] text-white/70">
                <span>Order #AMN-2027-418</span>
                <span className="font-semibold text-brand-yellow">Paid in Full</span>
              </div>
              <p className="text-sm font-bold mt-1">Ahmad bin Hassan</p>
              <p className="text-[11px] text-white/75">Indonesia · 1/7th Cow Share</p>
            </div>

            <div className="p-4 space-y-3.5">
              <div className="space-y-2">
                {[
                  { label: 'Booking & Niyah Confirmed', done: true },
                  { label: 'Payment Cleared (S$295.00)', done: true },
                  { label: 'Animal Assigned · Tag #ID-JKT-0482', done: true },
                  { label: 'Slaughter Completed · 10 Dhul Hijjah', done: true },
                ].map((step) => (
                  <div key={step.label} className="flex items-center gap-2.5 text-xs">
                    <span className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="font-medium text-brand-charcoal">{step.label}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-brand-charcoal/10">
                <div className="rounded-xl bg-brand-offwhite px-3 py-2.5 text-center">
                  <p className="text-[10px] text-brand-charcoal/55 uppercase font-bold">Receipt</p>
                  <p className="text-xs font-bold text-brand-navy mt-0.5">View PDF</p>
                </div>
                <div className="rounded-xl bg-brand-yellow px-3 py-2.5 text-center">
                  <p className="text-[10px] text-brand-navy/70 uppercase font-bold">Certificate</p>
                  <p className="text-xs font-extrabold text-brand-navy mt-0.5 flex items-center justify-center gap-1">
                    <Download className="h-3 w-3" /> QR PDF
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-xl overflow-hidden">
      <div className="bg-brand-navy px-4 py-3 flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-yellow" />
          <span className="text-xs font-bold tracking-wider uppercase">
            Farm Status to Branded QR Certificate
          </span>
        </div>
        <span className="text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full">
          Auto-Generated PDF
        </span>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        <div className="rounded-xl border border-brand-charcoal/10 bg-brand-offwhite p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">
              Field Team Log · Indonesia Farm
            </p>
            <p className="text-xs font-bold text-brand-navy mt-0.5">
              Ear Tag #ID-JKT-0482 · 7/7 Niyah Shares Logged
            </p>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
            Slaughter Verified
          </span>
        </div>

        <div className="flex justify-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-navy bg-brand-yellow/40 px-3 py-1 rounded-full">
            Instant PDF & WhatsApp Dispatch
          </span>
        </div>

        <div className="rounded-2xl border-2 border-brand-navy/20 bg-gradient-to-br from-brand-offwhite via-white to-brand-yellow/10 p-5 relative">
          <div className="flex items-start justify-between gap-4 border-b border-brand-navy/10 pb-3.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-brand-burgundy">
                Official Qurban Completion Certificate
              </p>
              <h4 className="font-heading text-lg font-extrabold text-brand-navy mt-1">
                Ahmad bin Hassan
              </h4>
              <p className="text-xs text-brand-charcoal/70 mt-0.5">
                1/7th Cow Share · East Java, Indonesia · 10 Dhul Hijjah 1448H
              </p>
            </div>
            <div className="rounded-xl border border-brand-navy/15 bg-white p-1.5 shadow-sm shrink-0">
              <MiniQrSvg className="w-14 h-14" />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold text-brand-navy">
              Cert ID: AMN-2027-ID-0482
            </span>
            <span className="font-semibold text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" /> Scannable Tamper-Proof Verification
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function D3AmanahPage() {
  const [activeTab, setActiveTab] = useState<TabId>('storefront');
  const currentTab = platformTabs.find((t) => t.id === activeTab) || platformTabs[0];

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
        description="D3 Amanah gives Singapore and Malaysia Qurban & Aqiqah agencies a branded booking website, automated WhatsApp Business alerts, live payment & quota dashboards, instant QR certificates, and a self-serve Participant Portal."
        canonicalUrl="https://www.daredevildigital.com/d3-amanah"
      />

      {/* HERO SECTION */}
      <section className="relative bg-brand-navy text-white pt-12 pb-16 lg:pt-20 lg:pb-24 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 20%, #F8CE1B 0%, transparent 45%), radial-gradient(circle at 15% 85%, #800E36 0%, transparent 45%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-yellow/40 bg-brand-yellow/10 px-4 py-1.5 text-[11px] sm:text-xs font-bold tracking-widest uppercase text-brand-yellow mb-6">
                <span className="h-2 w-2 rounded-full bg-brand-yellow" />
                FOR SINGAPORE & MALAYSIA QURBAN & AQIQAH PROVIDERS · 2027 COHORT
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                Stop Drowning in Qurban Admin.{' '}
                <span className="text-brand-yellow">
                  Run Your Entire Operation on Autopilot.
                </span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
                D3 Amanah gives your agency a conversion-ready booking website, automated WhatsApp Business alerts, live payment & quota dashboards, instant QR certificates, and a self-serve Participant Portal, built to get you fully operational by March 2027 ahead of Hari Raya Haji.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
                <button
                  type="button"
                  onClick={scrollToDemo}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-yellow px-7 py-4 text-sm sm:text-base font-bold text-brand-navy shadow-lg hover:bg-white transition-all cursor-pointer"
                >
                  Book a 15-Min Live Walkthrough
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={WHATSAPP_DEMO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/40 px-7 py-4 text-sm sm:text-base font-bold text-white hover:border-brand-yellow hover:text-brand-yellow transition-all"
                >
                  Apply for March 2027 Onboarding
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/70">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-yellow" /> Built in Singapore by D3
                </span>
                <span className="flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-brand-yellow" /> PDPA-Compliant Cloud
                </span>
                <span className="flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-brand-yellow" /> 100% White-Label Ready
                </span>
              </div>
            </div>

            {/* Hero Visual Split Preview: Admin Dashboard + Overlapping Mobile Participant Portal */}
            <div className="lg:col-span-6 relative">
              <div className="relative pb-6 sm:pb-10 lg:pr-10">
                {/* Browser Frame: Admin Payment & Quota Dashboard */}
                <div className="rounded-2xl border border-white/15 bg-white text-brand-charcoal shadow-2xl overflow-hidden">
                  {/* Browser Bar */}
                  <div className="bg-[#05043A] px-4 py-2.5 flex items-center justify-between border-b border-white/10">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-brand-yellow" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <div className="rounded-md bg-white/10 px-3 py-0.5 text-[10px] font-mono text-white/80">
                      admin.d3amanah.com/dashboard
                    </div>
                    <span className="text-[10px] font-bold text-emerald-300">LIVE</span>
                  </div>

                  {/* Dashboard Body */}
                  <div className="p-4 sm:p-5 bg-brand-offwhite space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">
                          D3 Amanah Admin Suite
                        </p>
                        <p className="text-sm font-extrabold text-brand-navy">
                          2027 Qurban Payment & Quota Overview
                        </p>
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-brand-navy text-brand-yellow">
                        1448H Cohort
                      </span>
                    </div>

                    {/* KPI Row */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl bg-brand-navy p-3 text-white">
                        <p className="text-[10px] text-white/65">Collected</p>
                        <p className="text-sm sm:text-base font-extrabold text-brand-yellow mt-0.5">
                          S$148,450
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-brand-charcoal/10">
                        <p className="text-[10px] text-brand-charcoal/55">Active Orders</p>
                        <p className="text-sm sm:text-base font-extrabold text-brand-navy mt-0.5">
                          412 Shares
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-brand-charcoal/10">
                        <p className="text-[10px] text-brand-charcoal/55">QR Certs Sent</p>
                        <p className="text-sm sm:text-base font-extrabold text-emerald-700 mt-0.5">
                          398 / 412
                        </p>
                      </div>
                    </div>

                    {/* Live Quota Progress */}
                    <div className="rounded-xl bg-white p-3.5 border border-brand-charcoal/10 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-brand-navy">
                          Live Country Quotas
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-700">
                          1/7th Auto-Lock On
                        </span>
                      </div>
                      {[
                        { label: 'Indonesia (1/7 Cow Shares)', pct: '94%', count: '142 / 150' },
                        { label: 'Australia (Whole Sheep)', pct: '88%', count: '88 / 100' },
                        { label: 'Cambodia (1/7 Cow Shares)', pct: '91%', count: '64 / 70' },
                      ].map((q) => (
                        <div key={q.label} className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="font-medium text-brand-charcoal">{q.label}</span>
                            <span className="font-bold text-brand-navy">{q.count}</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-brand-navy/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-brand-navy"
                              style={{ width: q.pct }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Overlapping Mobile Frame: Participant Portal */}
                <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-4 sm:right-0 w-full sm:w-[255px] rounded-[24px] border-4 border-brand-navy bg-white text-brand-charcoal shadow-2xl overflow-hidden">
                  <div className="bg-brand-navy px-4 py-2.5 text-white flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-wider uppercase text-brand-yellow">
                      Participant Portal
                    </span>
                    <span className="text-[10px] text-white/70">#AMN-418</span>
                  </div>
                  <div className="p-3.5 space-y-2.5">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                      Status: Slaughter Completed
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-brand-navy truncate">
                          Ahmad bin Hassan
                        </p>
                        <p className="text-[10px] text-brand-charcoal/65">
                          Indonesia · Tag #ID-JKT-0482
                        </p>
                      </div>
                      <MiniQrSvg className="w-10 h-10 shrink-0 border border-brand-navy/15 rounded-md p-0.5" />
                    </div>
                    <div className="rounded-lg bg-brand-yellow px-3 py-2 text-center text-[11px] font-extrabold text-brand-navy flex items-center justify-center gap-1.5">
                      <Download className="h-3.5 w-3.5" />
                      Download QR Certificate
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: THE PROBLEM */}
      <section className="py-16 lg:py-24 bg-brand-purewhite">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-3">
              THE PROBLEM
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight">
              Every Dhul Hijjah, Growth Breaks Your Back Office
            </h2>
            <p className="mt-4 text-base sm:text-lg text-brand-charcoal/80 leading-relaxed">
              Your demand grows every year, but if you are still running bookings through Google Forms, PayNow screenshot verification, and manual WhatsApp replies, peak season turns into an administrative nightmare.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {problemCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-brand-charcoal/10 bg-brand-offwhite p-7 flex flex-col"
                >
                  <div className="h-12 w-12 rounded-xl bg-brand-burgundy/10 text-brand-burgundy flex items-center justify-center mb-5">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-heading text-xl font-bold text-brand-navy mb-3">
                    {card.title}
                  </h3>
                  <p className="text-sm sm:text-base text-brand-charcoal/80 leading-relaxed">
                    {card.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2: THE GAP */}
      <section className="py-16 lg:py-20 bg-brand-navy text-white">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 sm:p-12 lg:p-14">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-yellow mb-3">
              THE GAP
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight max-w-3xl">
              Why Generic Websites & Spreadsheets Fail Qurban Agencies
            </h2>
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-4 text-base sm:text-lg text-white/85 leading-relaxed">
                <p>
                  Standard e-commerce builders and generic CRMs were not built for Islamic fulfilment. They do not understand 1/7th cow share pooling, multi-name Niyah lists, installment cutoffs before slaughter day, or overseas farm ear-tag verification.
                </p>
                <p>
                  And if your agency does not even have a dedicated booking website yet, patching together social media links, forms, and manual bank transfers caps how much volume you can safely handle.
                </p>
              </div>
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {[
                  { icon: Layers, text: '1/7th cow share pooling & atomic stock locking' },
                  { icon: Users, text: 'Multi-name Niyah lists captured cleanly at checkout' },
                  { icon: Calendar, text: 'Automated installment cutoffs before slaughter day' },
                  { icon: ShieldCheck, text: 'Overseas farm ear-tag verification to QR PDF' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.text}
                      className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium text-white"
                    >
                      <Icon className="h-5 w-5 text-brand-yellow shrink-0" />
                      <span>{item.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: THE SOLUTION - INTERACTIVE 5-TAB SHOWCASE */}
      <section className="py-16 lg:py-24 bg-brand-offwhite">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-3">
              THE END-TO-END PLATFORM
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight">
              One Platform. From First Website Click to Verified QR Certificate.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-brand-charcoal/80 leading-relaxed">
              Whether you need a complete booking website launched from scratch or want to plug a powerhouse backend into your existing brand, D3 Amanah automates the entire lifecycle.
            </p>
          </div>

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
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={isSelected}
                    className={`w-full text-left rounded-2xl p-5 transition-all border cursor-pointer ${
                      isSelected
                        ? 'bg-brand-navy text-white border-brand-navy shadow-lg'
                        : 'bg-white text-brand-charcoal border-brand-charcoal/10 hover:border-brand-navy/35'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-brand-yellow text-brand-navy'
                            : 'bg-brand-navy/5 text-brand-navy'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-bold uppercase tracking-wider ${
                              isSelected ? 'text-brand-yellow' : 'text-brand-burgundy'
                            }`}
                          >
                            Module {tab.step}
                          </span>
                        </div>
                        <h3
                          className={`font-heading text-base sm:text-lg font-bold mt-0.5 ${
                            isSelected ? 'text-white' : 'text-brand-navy'
                          }`}
                        >
                          {tab.title}
                        </h3>
                        {isSelected && (
                          <div className="mt-2.5 space-y-1.5">
                            <p className="text-xs sm:text-sm font-semibold text-brand-yellow">
                              {tab.subtitle}
                            </p>
                            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                              {tab.description}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Column: Dynamic Visual Preview + Callout Badge */}
            <div className="lg:col-span-7 lg:sticky lg:top-28 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-1.5 text-xs font-extrabold text-brand-navy shadow-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {currentTab.callout}
              </div>

              <TabVisualPreview activeTab={activeTab} />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: AT-A-GLANCE COMPARISON */}
      <section className="py-16 lg:py-24 bg-brand-purewhite border-t border-brand-charcoal/5">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy mb-3">
              AT-A-GLANCE COMPARISON
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight">
              Before vs. After D3 Amanah
            </h2>
          </div>

          {/* Desktop Comparison Table */}
          <div className="hidden md:block rounded-2xl border border-brand-navy/10 overflow-hidden shadow-sm bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-navy text-white">
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider w-[22%]">
                    Operational Task
                  </th>
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider w-[39%] text-white/80">
                    The Old Way (Manual Admin)
                  </th>
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider w-[39%] text-brand-yellow">
                    With D3 Amanah
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-charcoal/10">
                {comparisonRows.map((row) => (
                  <tr key={row.task} className="hover:bg-brand-offwhite/60 transition-colors">
                    <td className="py-5 px-6 font-heading font-bold text-brand-navy text-sm">
                      {row.task}
                    </td>
                    <td className="py-5 px-6 text-sm text-brand-charcoal/75">
                      <div className="flex items-start gap-2.5">
                        <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                        <span>{row.oldWay}</span>
                      </div>
                    </td>
                    <td className="py-5 px-6 text-sm font-semibold text-brand-navy bg-brand-yellow/10">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{row.d3Way}</span>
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
                <h3 className="font-heading text-base font-extrabold text-brand-navy">
                  {row.task}
                </h3>
                <div className="flex items-start gap-2.5 text-sm text-brand-charcoal/75">
                  <XCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-rose-600">
                      The Old Way
                    </span>
                    {row.oldWay}
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-sm font-semibold text-brand-navy rounded-xl bg-brand-yellow/15 p-3">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      With D3 Amanah
                    </span>
                    {row.d3Way}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: SINGAPORE TRUST & URGENCY CLOSER + DEMO FORM */}
      <section
        id="amanah-demo"
        className="py-16 lg:py-24 bg-brand-navy text-white relative overflow-hidden"
      >
        <div className="mx-auto max-w-5xl px-6 lg:px-8 text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs font-semibold text-white/90 mb-8">
            <span>Built in Singapore by Daredevil Digital (D3)</span>
            <span className="text-brand-yellow">·</span>
            <span>PDPA-Compliant Multi-Tenant Cloud</span>
            <span className="text-brand-yellow">·</span>
            <span>White-Label Ready</span>
          </div>

          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
            Get Ready for Hari Raya Haji{' '}
            <span className="text-brand-yellow">(May 17, 2027)</span>, Without the Chaos.
          </h2>

          <p className="mt-5 text-base sm:text-lg text-white/85 leading-relaxed max-w-3xl mx-auto">
            We are onboarding a select group of Singapore & Malaysia Qurban & Aqiqah agencies by March 2027, giving your team plenty of time for website setup, WhatsApp Business approval, and test runs before peak campaign launch.
          </p>

          <div className="mt-8 flex flex-col items-center">
            <a
              href={WHATSAPP_DEMO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-yellow px-8 py-4 text-base font-extrabold text-brand-navy shadow-lg hover:bg-white transition-all"
            >
              Schedule Your 15-Min Demo
              <ArrowRight className="h-5 w-5" />
            </a>
            <p className="mt-3 text-xs sm:text-sm text-white/70">
              No obligation. See the live admin dashboard, WhatsApp automation, and Participant Portal in action.
            </p>
          </div>
        </div>

        {/* Embedded Demo Intake Form */}
        <div className="mx-auto max-w-4xl px-6 lg:px-8 mt-14">
          <div className="rounded-3xl bg-brand-offwhite text-brand-charcoal p-4 sm:p-8 shadow-2xl">
            <div className="text-center mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-brand-burgundy">
                MARCH 2027 ONBOARDING APPLICATION
              </p>
              <h3 className="font-heading text-2xl font-extrabold text-brand-navy mt-1">
                Prefer Email? Request Your Live Walkthrough Below
              </h3>
            </div>
            <ContactForm funnel="amanah" />
          </div>
        </div>
      </section>
    </div>
  );
}
