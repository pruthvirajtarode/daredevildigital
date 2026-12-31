import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import {
  Lock,
  LogOut,
  Search,
  Upload,
  Download,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Globe,
  RefreshCw,
  Trash2,
  Eye,
  EyeOff,
  Cloud,
  LayoutGrid,
  List,
  UserCheck,
  GripVertical,
  Phone,
  Mail,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import Logo from '../components/ui/Logo';

type OutreachStatus =
  | 'LEAD_LANDED'
  | 'WHATSAPP_EMAIL_SENT'
  | 'REPLIED'
  | 'CALLED_NO_ANSWER'
  | 'STRATEGY_CALL_BOOKED'
  | 'STRATEGY_CALL_SET'
  | 'CLOSING_NURTURE'
  | 'DEPOSIT_SENT'
  | 'PAID'
  | 'ONBOARDING_BOOKED'
  | 'ONBOARDING_COMPLETE'
  | 'NO_SHOW'
  | 'LOST'
  // Legacy aliases kept for backward compatibility with existing Supabase rows
  | 'NEW'
  | 'CALLED'
  | 'EMAILED'
  | 'WHATSAPP'
  | 'FOLLOW_UP'
  | 'WON'
  | 'NOT_INTERESTED';

type PipelineStage =
  | 'LEAD_LANDED'
  | 'WHATSAPP_EMAIL_SENT'
  | 'REPLIED'
  | 'CALLED_NO_ANSWER'
  | 'STRATEGY_CALL_BOOKED'
  | 'STRATEGY_CALL_SET'
  | 'CLOSING_NURTURE'
  | 'DEPOSIT_SENT'
  | 'PAID'
  | 'ONBOARDING_BOOKED'
  | 'ONBOARDING_COMPLETE'
  | 'NO_SHOW'
  | 'LOST';

type EnrichedLead = {
  id: string;
  niche: string;
  companyName: string;
  website: string;
  email: string;
  phone: string;
  rating: string;
  address: string;
  services: string;
  siteStatus: string;
  metaPixel: string;
  googleTag: string;
  whatsappWidget: string;
  facebookUrl?: string;
  facebookHandle?: string;
  facebookPageId?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  metaAdSearchMode?: 'page_id' | 'fb_handle' | 'brand_exact';
  priority: 'HOT (AUDIT)' | 'HOT (CATALYST)' | 'WARM (CATALYST)' | 'REVIEW';
  recommendedOffer: string;
  pitchNote: string;
  metaAdLibraryUrl: string;
  // Outreach CRM Tracker fields
  outreachStatus?: OutreachStatus;
  lastContactedAt?: string;
  notes?: string;
  discoveredAt?: string;
};

const OUTREACH_OPTIONS: Array<{ value: PipelineStage; label: string; style: string; accent: string }> = [
  { value: 'LEAD_LANDED', label: 'Leads Landed', style: 'bg-brand-offwhite text-brand-navy border-brand-charcoal/20', accent: 'border-t-brand-navy' },
  { value: 'WHATSAPP_EMAIL_SENT', label: 'WhatsApp / Email Sent', style: 'bg-cyan-50 text-cyan-800 border-cyan-200', accent: 'border-t-cyan-600' },
  { value: 'REPLIED', label: 'Replied', style: 'bg-purple-50 text-purple-800 border-purple-200', accent: 'border-t-purple-600' },
  { value: 'CALLED_NO_ANSWER', label: 'Called NO ANSWER', style: 'bg-blue-50 text-blue-800 border-blue-200', accent: 'border-t-blue-500' },
  { value: 'STRATEGY_CALL_BOOKED', label: 'Strategy Call Booked', style: 'bg-sky-50 text-sky-800 border-sky-200', accent: 'border-t-sky-600' },
  { value: 'STRATEGY_CALL_SET', label: 'Strategy Call Set', style: 'bg-indigo-50 text-indigo-800 border-indigo-200', accent: 'border-t-indigo-600' },
  { value: 'CLOSING_NURTURE', label: 'Closing Nurture', style: 'bg-amber-50 text-amber-800 border-amber-300', accent: 'border-t-amber-500' },
  { value: 'DEPOSIT_SENT', label: 'Deposit Sent', style: 'bg-teal-50 text-teal-800 border-teal-200', accent: 'border-t-teal-600' },
  { value: 'PAID', label: 'Paid', style: 'bg-emerald-50 text-emerald-800 border-emerald-300', accent: 'border-t-emerald-600' },
  { value: 'ONBOARDING_BOOKED', label: 'Onboarding Booked', style: 'bg-lime-50 text-lime-800 border-lime-300', accent: 'border-t-lime-600' },
  { value: 'ONBOARDING_COMPLETE', label: 'Onboarding Complete', style: 'bg-brand-yellow text-brand-navy border-brand-navy/20', accent: 'border-t-brand-yellow' },
  { value: 'NO_SHOW', label: 'Call Canceled / No Show', style: 'bg-orange-50 text-orange-800 border-orange-200', accent: 'border-t-orange-500' },
  { value: 'LOST', label: 'Lost (Not Ready)', style: 'bg-brand-charcoal/10 text-brand-charcoal/65 border-brand-charcoal/15', accent: 'border-t-brand-charcoal/40' }
];

function normalizeStage(status?: OutreachStatus): PipelineStage {
  if (!status || status === 'NEW' || status === 'LEAD_LANDED') return 'LEAD_LANDED';
  if (status === 'EMAILED' || status === 'WHATSAPP' || status === 'WHATSAPP_EMAIL_SENT') {
    return 'WHATSAPP_EMAIL_SENT';
  }
  if (status === 'CALLED' || status === 'CALLED_NO_ANSWER') {
    return 'CALLED_NO_ANSWER';
  }
  if (status === 'FOLLOW_UP' || status === 'CLOSING_NURTURE') return 'CLOSING_NURTURE';
  if (status === 'WON' || status === 'PAID') return 'PAID';
  if (status === 'NOT_INTERESTED' || status === 'LOST') return 'LOST';
  const valid = OUTREACH_OPTIONS.find((o) => o.value === status);
  return valid ? valid.value : 'LEAD_LANDED';
}

function estimateLeadValue(lead: EnrichedLead): number {
  if (lead.priority === 'HOT (AUDIT)') return 799;
  if (lead.priority === 'HOT (CATALYST)' || lead.priority === 'WARM (CATALYST)') return 699;
  return 0;
}

const APOLLO_MONTHLY_FREE_LIMIT = 100;
const APOLLO_REMINDER_THRESHOLD = 80;
const getApolloStorageKey = () => `d3_apollo_credits_${new Date().toISOString().slice(0, 7)}`;

const GENERIC_NON_WEBSITE_HOSTS = new Set([
  'wa.me',
  'api.whatsapp.com',
  'whatsapp.com',
  'facebook.com',
  'fb.com',
  'instagram.com',
  'linktr.ee',
  'bit.ly',
  't.me',
  'goo.gl',
  'maps.google.com'
]);

function normalizeLeadKey(lead: { website?: string; companyName?: string }): string {
  if (lead.website) {
    try {
      const parsed = new URL(lead.website.startsWith('http') ? lead.website : `https://${lead.website}`);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
      if (host && host.includes('.') && !GENERIC_NON_WEBSITE_HOSTS.has(host)) {
        return `host:${host}`;
      }
    } catch {
      // Fallback to company name
    }
  }
  return `name:${(lead.companyName || '').toLowerCase().replace(/[^a-z0-9]/g, '')}`;
}

function deduplicateLeads(items: EnrichedLead[]): EnrichedLead[] {
  const seen = new Map<string, EnrichedLead>();
  for (const item of items) {
    const key = normalizeLeadKey(item);
    if (!key || key === 'name:') continue;
    const existing = seen.get(key);
    if (!existing) {
      seen.set(key, { ...item, id: key });
    } else if ((existing.outreachStatus || 'NEW') === 'NEW' && item.outreachStatus && item.outreachStatus !== 'NEW') {
      seen.set(key, { ...item, id: key });
    }
  }
  return [...seen.values()];
}

const COUNTRY_LABELS: Record<string, string> = {
  SG: 'Singapore (SG)',
  MY: 'Malaysia (MY)',
  ID: 'Indonesia (ID)',
  AU: 'Australia (AU)',
  IN: 'India (IN)',
  NZ: 'New Zealand (NZ)',
  OTHER: 'Other'
};

function detectLeadCountry(lead: EnrichedLead): string {
  const addr = (lead.address || '').toLowerCase();
  const phone = (lead.phone || '').replace(/\s+/g, '');
  const web = (lead.website || '').toLowerCase();
  const adUrl = lead.metaAdLibraryUrl || '';

  if (addr.includes('singapore') || phone.startsWith('+65') || /\.sg(\/|$)/i.test(web)) return 'SG';
  if (addr.includes('malaysia') || phone.startsWith('+60') || /\.my(\/|$)/i.test(web)) return 'MY';
  if (
    addr.includes('indonesia') ||
    /\b(jakarta|bali|surabaya|bandung|medan)\b/i.test(addr) ||
    phone.startsWith('+62') ||
    /\.id(\/|$)/i.test(web)
  ) {
    return 'ID';
  }
  if (
    addr.includes('new zealand') ||
    /\b(auckland|wellington|christchurch|hamilton|tauranga)\b/i.test(addr) ||
    phone.startsWith('+64') ||
    /\.nz(\/|$)/i.test(web)
  ) {
    return 'NZ';
  }
  if (
    addr.includes('australia') ||
    /\b(nsw|vic|qld|wa|sa|tas|act|sydney|melbourne|brisbane|perth|adelaide)\b/i.test(addr) ||
    phone.startsWith('+61') ||
    /\.au(\/|$)/i.test(web)
  ) {
    return 'AU';
  }
  if (addr.includes('india') || phone.startsWith('+91') || /\.in(\/|$)/i.test(web)) return 'IN';

  const adCountryMatch = adUrl.match(/[?&]country=([A-Z]{2})(?:&|$)/);
  if (adCountryMatch?.[1] && COUNTRY_LABELS[adCountryMatch[1]]) {
    return adCountryMatch[1];
  }
  return 'OTHER';
}

function formatShortDate(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' });
  } catch {
    return '';
  }
}

type InputLead = {
  companyName: string;
  website: string;
  niche?: string;
  email?: string;
  phone?: string;
  services?: string;
};

const QUICK_PRESETS = [
  { label: 'Aircon · SG', niche: 'Aircon servicing', location: 'Singapore', country: 'SG' },
  { label: 'Plumbing · SG', niche: 'Plumbing services', location: 'Singapore', country: 'SG' },
  { label: 'Waterproofing · SG', niche: 'Waterproofing contractor', location: 'Singapore', country: 'SG' },
  { label: 'Dental · SG', niche: 'Dental clinic', location: 'Singapore', country: 'SG' },
  { label: 'Interior Design · SG', niche: 'Interior design', location: 'Singapore', country: 'SG' },
  { label: 'Plumbing · AU', niche: 'Plumber', location: 'Sydney', country: 'AU' }
];

const STORAGE_KEY_RESULTS = 'd3_lead_agent_results_v1';
const SESSION_KEY_PASS = 'd3_lead_agent_pass_v1';

function parseSimpleCSV(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows
    .slice(1)
    .filter((r) => r.some((c) => c.trim() !== ''))
    .map((r) => {
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => {
        obj[h] = (r[i] ?? '').trim();
      });
      return obj;
    });
}

function escapeCSV(val: unknown): string {
  const str = String(val ?? '');
  if (/[",\r\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export default function LeadAgentPage() {
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [googlePlacesConfigured, setGooglePlacesConfigured] = useState<boolean | null>(null);
  const [supabaseConfigured, setSupabaseConfigured] = useState<boolean>(false);
  const [apolloConfigured, setApolloConfigured] = useState<boolean>(false);
  const [enrichProvider, setEnrichProvider] = useState<'hunter' | 'apollo' | null>(null);
  const [apolloCreditsUsed, setApolloCreditsUsed] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(getApolloStorageKey()) || '0') || 0;
    } catch {
      return 0;
    }
  });
  const [enrichingId, setEnrichingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<PipelineStage | null>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [hideEmptyStages, setHideEmptyStages] = useState<boolean>(false);
  const [columnLimits, setColumnLimits] = useState<Record<string, number>>({});
  const boardScrollRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const noteTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Active workspace tab
  const [activeTab, setActiveTab] = useState<'discover' | 'audit'>('discover');

  // Discover form state
  const [niche, setNiche] = useState('Aircon servicing');
  const [location, setLocation] = useState('Singapore');
  const [country, setCountry] = useState('SG');
  const [limit, setLimit] = useState(15);

  // Manual URL / CSV Audit state
  const [manualNiche, setManualNiche] = useState('Aircon');
  const [manualText, setManualText] = useState(
    'Airmaxx Aircon, https://airmaxxaircon.com\nLetscool Aircon, https://letscoolaircon.com.sg\nKiasu Plumber, https://kiasuplumber.com'
  );
  const [csvFileName, setCsvFileName] = useState('');
  const [uploadedRows, setUploadedRows] = useState<InputLead[]>([]);

  // Run state & results
  const [isRunning, setIsRunning] = useState(false);
  const [runStatus, setRunStatus] = useState('');
  const [runError, setRunError] = useState('');
  const [leads, setLeads] = useState<EnrichedLead[]>([]);

  // Filtering
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [outreachFilter, setOutreachFilter] = useState<string>('ALL');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [locationFilter, setLocationFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [latestBatchKeys, setLatestBatchKeys] = useState<string[]>([]);
  const [showLatestOnly, setShowLatestOnly] = useState(false);

  // Load saved results & check existing session
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RESULTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setLeads(deduplicateLeads(parsed));
      }
    } catch {
      // Ignore malformed storage
    }

    const savedPass = sessionStorage.getItem(SESSION_KEY_PASS);
    if (savedPass) {
      verifyAndUnlock(savedPass, true);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RESULTS, JSON.stringify(leads));
    } catch {
      // Ignore storage quota errors
    }
  }, [leads]);

  const pullFromSupabase = async (activePass: string) => {
    setIsSyncing(true);
    try {
      const resp = await fetch('/api/lead-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'list', password: activePass })
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setRunError(data.message || 'Could not sync with Supabase.');
        return;
      }
      if (data.supabaseConfigured && Array.isArray(data.leads)) {
        const cloudLeads: EnrichedLead[] = deduplicateLeads(data.leads);
        // Read latest local leads from storage so we can upload any local-only leads outside setState
        let localSnapshot: EnrichedLead[] = [];
        try {
          const raw = localStorage.getItem(STORAGE_KEY_RESULTS);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) localSnapshot = deduplicateLeads(parsed);
          }
        } catch {
          // Ignore malformed local cache
        }

        const merged = new Map<string, EnrichedLead>();
        for (const item of cloudLeads) {
          const k = normalizeLeadKey(item);
          merged.set(k, { ...item, id: k });
        }

        const localOnly: EnrichedLead[] = [];
        for (const item of localSnapshot) {
          const k = normalizeLeadKey(item);
          if (!merged.has(k)) {
            const normalizedItem = { ...item, id: k };
            merged.set(k, normalizedItem);
            localOnly.push(normalizedItem);
          }
        }

        setLeads([...merged.values()]);

        if (localOnly.length > 0) {
          const upResp = await fetch('/api/lead-agent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'upsert', password: activePass, leads: localOnly })
          });
          const upData = await upResp.json();
          if (!upResp.ok || !upData.success) {
            setRunError(upData.message || 'Failed to upload local leads to Supabase.');
          }
        }
      }
    } catch {
      // Keep local cache if offline
    } finally {
      setIsSyncing(false);
    }
  };

  const pushUpsertToSupabase = async (items: EnrichedLead[], activePass: string) => {
    if (!supabaseConfigured || items.length === 0) return;
    setIsSyncing(true);
    try {
      const resp = await fetch('/api/lead-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'upsert', password: activePass, leads: items })
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setRunError(data.message || 'Failed to sync new leads to Supabase.');
      }
    } catch {
      // Non-blocking
    } finally {
      setIsSyncing(false);
    }
  };

  const verifyAndUnlock = async (passToCheck: string, silent = false) => {
    if (!passToCheck.trim()) return;
    if (!silent) {
      setIsAuthenticating(true);
      setAuthError('');
    }
    try {
      const resp = await fetch('/api/lead-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', password: passToCheck.trim() })
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        if (!silent) setAuthError(data.message || 'Invalid access passcode.');
        sessionStorage.removeItem(SESSION_KEY_PASS);
        setIsUnlocked(false);
        return;
      }
      const cleanPass = passToCheck.trim();
      setPassword(cleanPass);
      sessionStorage.setItem(SESSION_KEY_PASS, cleanPass);
      setGooglePlacesConfigured(Boolean(data.googlePlacesConfigured));
      const hasSupabase = Boolean(data.supabaseConfigured);
      setSupabaseConfigured(hasSupabase);
      setApolloConfigured(Boolean(data.apolloConfigured));
      setEnrichProvider(data.enrichProvider || null);
      setIsUnlocked(true);
      if (!data.googlePlacesConfigured) {
        setActiveTab('audit');
      }
      if (hasSupabase) {
        void pullFromSupabase(cleanPass);
      }
    } catch {
      if (!silent) setAuthError('Could not connect to the D3 Lead Agent API. Make sure this is running on Vercel.');
    } finally {
      if (!silent) setIsAuthenticating(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyAndUnlock(password, false);
  };

  const handleSignOut = () => {
    sessionStorage.removeItem(SESSION_KEY_PASS);
    setPassword('');
    setIsUnlocked(false);
    setAuthError('');
  };

  const mergeLeads = (incoming: EnrichedLead[]) => {
    const nowIso = new Date().toISOString();
    const dedupedIncoming = deduplicateLeads(incoming);
    const cleanPrev = deduplicateLeads(leads);
    const existingByKey = new Map<string, EnrichedLead>();
    for (const item of cleanPrev) {
      existingByKey.set(normalizeLeadKey(item), item);
    }

    let addedCount = 0;
    let existingCount = 0;
    let alreadyContactedCount = 0;
    const fresh: EnrichedLead[] = [];
    const updatedMap = new Map<string, EnrichedLead>(existingByKey);

    for (const item of dedupedIncoming) {
      const key = normalizeLeadKey(item);
      const existing = existingByKey.get(key);
      if (existing) {
        existingCount++;
        const stage = normalizeStage(existing.outreachStatus);
        if (stage !== 'LEAD_LANDED') alreadyContactedCount++;
        // Preserve outreach stage, lastContactedAt, and notes while refreshing latest audit/FB/IG/LI links
        updatedMap.set(key, {
          ...item,
          id: key,
          outreachStatus: stage,
          lastContactedAt: existing.lastContactedAt,
          notes: existing.notes,
          discoveredAt: existing.discoveredAt || nowIso
        });
      } else {
        addedCount++;
        fresh.push({
          ...item,
          id: key,
          outreachStatus: 'LEAD_LANDED',
          notes: '',
          discoveredAt: nowIso
        });
      }
    }

    const refreshedPrev = cleanPrev.map((p) => updatedMap.get(normalizeLeadKey(p)) || p);
    setLeads([...fresh, ...refreshedPrev]);
    setLatestBatchKeys(dedupedIncoming.map((item) => normalizeLeadKey(item)));
    setShowLatestOnly(dedupedIncoming.length > 0);

    if (dedupedIncoming.length > 0) {
      void pushUpsertToSupabase(dedupedIncoming, password);
    }

    return { addedCount, existingCount, alreadyContactedCount };
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 3200);
  };

  const scrollBoard = (dir: 'left' | 'right') => {
    if (!boardScrollRef.current) return;
    boardScrollRef.current.scrollBy({ left: dir === 'left' ? -340 : 340, behavior: 'smooth' });
  };

  const selectedLead = useMemo(
    () => (selectedLeadId ? leads.find((l) => l.id === selectedLeadId) || null : null),
    [leads, selectedLeadId]
  );

  const updateLeadOutreach = (id: string, status: PipelineStage) => {
    const nowIso = new Date().toISOString();
    const lastContactedAt = status === 'LEAD_LANDED' ? undefined : nowIso;
    const targetLead = leads.find((l) => l.id === id);
    const stageLabel = OUTREACH_OPTIONS.find((o) => o.value === status)?.label || status;
    setLeads((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              outreachStatus: status,
              lastContactedAt
            }
          : l
      )
    );
    if (targetLead) {
      showToast(`Moved "${targetLead.companyName}" -> ${stageLabel}${supabaseConfigured ? ' (Synced)' : ''}`);
    }
    if (supabaseConfigured && password) {
      void fetch('/api/lead-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          password,
          leadKey: id,
          outreachStatus: status,
          lastContactedAt: lastContactedAt || null
        })
      }).catch(() => {});
    }
  };

  const monthlyCreditLimit = enrichProvider === 'hunter' ? 50 : APOLLO_MONTHLY_FREE_LIMIT;
  const reminderThreshold = enrichProvider === 'hunter' ? 40 : APOLLO_REMINDER_THRESHOLD;
  const providerLabel = enrichProvider === 'hunter' ? 'Hunter Free' : 'Apollo Free';

  const handleEnrichDecisionMaker = async (lead: EnrichedLead) => {
    if (apolloCreditsUsed >= monthlyCreditLimit) {
      setRunError(
        `Monthly ${providerLabel} limit (${apolloCreditsUsed}/${monthlyCreditLimit}) reached. Staying $0 until credits reset next month!`
      );
      return;
    }

    setEnrichingId(lead.id);
    setRunError('');
    try {
      const resp = await fetch('/api/lead-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'enrich',
          password,
          website: lead.website,
          companyName: lead.companyName
        })
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setRunError(data.message || 'Could not enrich decision maker right now.');
        return;
      }

      if (!data.found) {
        setRunStatus(`${lead.companyName}: ${data.message}`);
        return;
      }

      if (data.creditUsed) {
        const nextCount = apolloCreditsUsed + 1;
        setApolloCreditsUsed(nextCount);
        try {
          localStorage.setItem(getApolloStorageKey(), String(nextCount));
        } catch {
          // Ignore storage error
        }
      }

      const dmTag = `DM: ${data.decisionMakerName} (${data.decisionMakerTitle})`;
      const nextNotes = lead.notes?.includes(dmTag)
        ? lead.notes
        : [dmTag, lead.notes].filter(Boolean).join(' | ');
      const nextEmail = data.personalEmail || lead.email;
      const nextPhone = data.directPhone || lead.phone;
      const nextLinkedin = data.linkedinUrl || lead.linkedinUrl;

      setLeads((prev) =>
        prev.map((l) =>
          l.id === lead.id
            ? {
                ...l,
                email: nextEmail,
                phone: nextPhone,
                linkedinUrl: nextLinkedin,
                notes: nextNotes
              }
            : l
        )
      );

      if (supabaseConfigured && password) {
        void fetch('/api/lead-agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update',
            password,
            leadKey: lead.id,
            email: nextEmail,
            phone: nextPhone,
            notes: nextNotes
          })
        }).catch(() => {});
      }

      setRunStatus(
        `Enriched ${lead.companyName}: ${data.decisionMakerName} (${data.decisionMakerTitle})${
          data.personalEmail ? ` -> ${data.personalEmail}` : ' (no direct email unlocked)'
        }`
      );
    } catch {
      setRunError('Network error while enriching via Apollo.');
    } finally {
      setEnrichingId(null);
    }
  };

  const updateLeadNotes = (id: string, notes: string) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, notes } : l)));
    if (supabaseConfigured && password) {
      if (noteTimersRef.current[id]) clearTimeout(noteTimersRef.current[id]);
      noteTimersRef.current[id] = setTimeout(() => {
        void fetch('/api/lead-agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update',
            password,
            leadKey: id,
            notes
          })
        }).catch(() => {});
      }, 600);
    }
  };

  const handleRunDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRunning(true);
    setRunError('');
    setRunStatus(`Discovering up to ${limit} "${niche}" businesses in ${location} & running Signal Pre-Audit...`);

    try {
      const resp = await fetch('/api/lead-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'discover',
          password,
          niche,
          location,
          country,
          limit
        })
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setRunError(data.message || 'Failed to discover leads.');
        return;
      }
      const incoming: EnrichedLead[] = data.leads || [];
      const summary = mergeLeads(incoming);
      if (summary.existingCount > 0) {
        setRunStatus(
          `Found ${incoming.length} leads: ${summary.addedCount} new added, ${summary.existingCount} already in tracker (${summary.alreadyContactedCount} previously contacted, statuses preserved).`
        );
      } else {
        setRunStatus(`Added ${summary.addedCount} audited leads to your pipeline.`);
      }
    } catch {
      setRunError('Request failed. Check your connection and try again.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const rows = parseSimpleCSV(text);
      const parsed: InputLead[] = rows
        .map((r) => ({
          companyName: r['company name'] || r['company'] || r['name'] || '',
          website: r['official website'] || r['website'] || r['url'] || '',
          niche: r['niche'] || manualNiche,
          email: r['public business email'] || r['email'] || '',
          phone: r['public phone / whatsapp'] || r['phone'] || r['whatsapp'] || '',
          services: r['core services'] || r['services'] || ''
        }))
        .filter((r) => r.companyName || r.website);
      setUploadedRows(parsed);
      setRunError('');
      setRunStatus(`Loaded ${parsed.length} rows from ${file.name}. Click "Run Signal Pre-Audit" to scan.`);
    };
    reader.readAsText(file);
  };

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunError('');

    let rowsToAudit: InputLead[] = [];
    if (uploadedRows.length > 0) {
      rowsToAudit = uploadedRows;
    } else {
      rowsToAudit = manualText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const parts = line.split(',').map((p) => p.trim());
          if (parts.length >= 2) {
            return { companyName: parts[0], website: parts[1], niche: manualNiche };
          }
          return { companyName: parts[0].replace(/^https?:\/\/(www\.)?/i, '').split('/')[0], website: parts[0], niche: manualNiche };
        });
    }

    if (rowsToAudit.length === 0) {
      setRunError('Please upload a CSV or paste at least one website URL.');
      return;
    }

    setIsRunning(true);
    const batchSize = 15;
    let processed = 0;

    try {
      for (let i = 0; i < rowsToAudit.length; i += batchSize) {
        const batch = rowsToAudit.slice(i, i + batchSize);
        setRunStatus(
          `Auditing batch ${Math.floor(i / batchSize) + 1} of ${Math.ceil(rowsToAudit.length / batchSize)} (${processed}/${rowsToAudit.length} done)...`
        );
        const resp = await fetch('/api/lead-agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'audit',
            password,
            country,
            leads: batch
          })
        });
        const data = await resp.json();
        if (!resp.ok || !data.success) {
          setRunError(data.message || 'Audit batch failed.');
          break;
        }
        mergeLeads(data.leads || []);
        processed += batch.length;
      }
      setRunStatus(`Completed Signal Pre-Audit on ${processed} leads! Previously tracked outreach statuses were preserved.`);
      setUploadedRows([]);
      setCsvFileName('');
    } catch {
      setRunError('Network error during audit. Please try again.');
    } finally {
      setIsRunning(false);
    }
  };

  const availableCountries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of leads) {
      const code = detectLeadCountry(l);
      counts.set(code, (counts.get(code) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const latestSet = showLatestOnly && latestBatchKeys.length > 0 ? new Set(latestBatchKeys) : null;
    return leads.filter((l) => {
      if (latestSet && !latestSet.has(normalizeLeadKey(l))) return false;
      if (priorityFilter !== 'ALL' && l.priority !== priorityFilter) return false;
      const stage = normalizeStage(l.outreachStatus);
      if (outreachFilter === 'NEW' && stage !== 'LEAD_LANDED') return false;
      if (outreachFilter === 'CONTACTED' && stage === 'LEAD_LANDED') return false;
      if (outreachFilter === 'FOLLOW_UP' && stage !== 'CLOSING_NURTURE' && stage !== 'CALLED_NO_ANSWER') return false;
      if (
        outreachFilter === 'REPLIED_WON' &&
        stage !== 'REPLIED' &&
        stage !== 'STRATEGY_CALL_BOOKED' &&
        stage !== 'STRATEGY_CALL_SET' &&
        stage !== 'DEPOSIT_SENT' &&
        stage !== 'PAID' &&
        stage !== 'ONBOARDING_BOOKED' &&
        stage !== 'ONBOARDING_COMPLETE'
      ) {
        return false;
      }
      if (countryFilter !== 'ALL' && detectLeadCountry(l) !== countryFilter) return false;
      if (locationFilter.trim()) {
        const loc = locationFilter.trim().toLowerCase();
        const addrMatch = (l.address || '').toLowerCase().includes(loc);
        const nameMatch = (l.companyName || '').toLowerCase().includes(loc);
        if (!addrMatch && !nameMatch) return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        return (
          l.companyName.toLowerCase().includes(q) ||
          l.niche.toLowerCase().includes(q) ||
          l.website.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q) ||
          (l.address || '').toLowerCase().includes(q) ||
          (l.notes || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [leads, priorityFilter, outreachFilter, countryFilter, locationFilter, searchTerm, showLatestOnly, latestBatchKeys]);

  const stats = useMemo(() => {
    const contacted = leads.filter((l) => normalizeStage(l.outreachStatus) !== 'LEAD_LANDED').length;
    return {
      total: leads.length,
      contacted,
      hotAudit: leads.filter((l) => l.priority === 'HOT (AUDIT)').length,
      hotCatalyst: leads.filter((l) => l.priority === 'HOT (CATALYST)').length,
      emails: leads.filter((l) => l.email && !l.email.toLowerCase().startsWith('via ')).length
    };
  }, [leads]);

  const handleDownloadCSV = () => {
    const headers = [
      'Niche',
      'Company Name',
      'Outreach Status',
      'Last Contacted',
      'Outreach Notes',
      'Lead Priority',
      'Meta Pixel',
      'Google Tag',
      'WhatsApp Widget',
      'Site Status',
      'Recommended D3 Offer',
      'Official Website',
      'Facebook Page URL',
      'Instagram URL',
      'LinkedIn URL',
      'Public Business Email',
      'Public Phone / WhatsApp',
      'Google Rating',
      'Meta Ad Library Link',
      'Auto Signal Pitch Note',
      'Address'
    ];
    const lines = [headers.map(escapeCSV).join(',')];
    for (const l of filteredLeads) {
      lines.push(
        [
          l.niche,
          l.companyName,
          l.outreachStatus || 'NEW',
          l.lastContactedAt ? formatShortDate(l.lastContactedAt) : '',
          l.notes || '',
          l.priority,
          l.metaPixel,
          l.googleTag,
          l.whatsappWidget,
          l.siteStatus,
          l.recommendedOffer,
          l.website,
          l.facebookUrl || '',
          l.instagramUrl || '',
          l.linkedinUrl || '',
          l.email,
          l.phone,
          l.rating,
          l.metaAdLibraryUrl,
          l.pitchNote,
          l.address
        ]
          .map(escapeCSV)
          .join(',')
      );
    }
    const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `D3_Lead_Tracker_Export_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-brand-navy text-brand-offwhite flex items-center justify-center px-6 py-12 relative overflow-hidden">
        <Helmet>
          <title>D3 Internal | Lead Finder Agent</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>

        {/* Subtle grid background */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />

        <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl relative z-10">
          <div className="flex flex-col items-center text-center mb-8">
            <Logo light className="mb-6" />
            <span className="font-mono text-[10px] font-bold tracking-[0.22em] text-brand-yellow uppercase px-3 py-1 rounded-full bg-brand-yellow/10 border border-brand-yellow/25 mb-3">
              INTERNAL TOOL · PRIVATE ACCESS
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-brand-purewhite">
              D3 Lead Finder Agent
            </h1>
            <p className="text-xs text-brand-offwhite/65 mt-2">
              Enter your internal Daredevil Digital passcode to discover &amp; pre-audit prospect websites.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <label className="block font-mono text-[10px] font-bold tracking-widest uppercase text-brand-yellow mb-2">
                Access Passcode
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-brand-navy/50 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter internal passcode"
                  className="w-full rounded-xl bg-brand-purewhite border border-white/20 pl-11 pr-12 py-3.5 text-sm text-brand-navy placeholder:text-brand-charcoal/45 focus:border-brand-yellow focus:ring-2 focus:ring-brand-yellow/40 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-lg text-brand-navy/65 hover:text-brand-navy hover:bg-brand-navy/10 transition-colors cursor-pointer"
                  aria-label={showPass ? 'Hide passcode' : 'Show passcode'}
                  title={showPass ? 'Hide passcode' : 'Show passcode'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-brand-burgundy/40 border border-red-400/30 text-xs text-red-100 leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-brand-yellow" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full rounded-full bg-brand-yellow text-brand-navy hover:bg-brand-purewhite transition-all py-3.5 font-bold text-xs uppercase tracking-widest shadow-md cursor-pointer disabled:opacity-60"
            >
              {isAuthenticating ? 'VERIFYING...' : 'UNLOCK LEAD AGENT →'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-offwhite text-brand-charcoal flex flex-col">
      <Helmet>
        <title>D3 Internal | Lead Finder Agent</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Top Internal Header */}
      <header className="bg-brand-navy text-brand-offwhite border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Logo light />
            <div className="hidden sm:block border-l border-white/15 pl-4">
              <span className="block font-mono text-[10px] font-bold tracking-[0.2em] text-brand-yellow uppercase">
                INTERNAL WORKSPACE
              </span>
              <h1 className="font-display text-lg font-bold text-brand-purewhite leading-tight">
                D3 Lead Finder &amp; Signal Pre-Audit Agent
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border ${
                googlePlacesConfigured
                  ? 'bg-[#22C55E]/15 text-[#4ADE80] border-[#22C55E]/30'
                  : 'bg-brand-yellow/15 text-brand-yellow border-brand-yellow/30'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  googlePlacesConfigured ? 'bg-[#4ADE80]' : 'bg-brand-yellow'
                }`}
              />
              {googlePlacesConfigured ? 'Google Places Connected' : 'URL / CSV Mode Ready'}
            </span>
            {supabaseConfigured ? (
              <button
                type="button"
                onClick={() => pullFromSupabase(password)}
                disabled={isSyncing}
                title="Refresh shared team tracker from Supabase"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border bg-[#22C55E]/15 text-[#4ADE80] border-[#22C55E]/30 hover:bg-[#22C55E]/25 transition-all cursor-pointer"
              >
                <Cloud className={`w-3.5 h-3.5 ${isSyncing ? 'animate-pulse' : ''}`} />
                {isSyncing ? 'Syncing...' : 'Team Sync Live'}
              </button>
            ) : (
              <span
                title="Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel to sync across devices"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border bg-white/5 text-brand-offwhite/70 border-white/15"
              >
                <Cloud className="w-3.5 h-3.5" /> Local Browser Only
              </span>
            )}
            <span
              title={
                apolloConfigured
                  ? `${providerLabel} Tier: ${apolloCreditsUsed} of ${monthlyCreditLimit} monthly email credits used`
                  : 'Add free HUNTER_API_KEY in Vercel to unlock 25 free decision-maker enrichments/month'
              }
              className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border ${
                !apolloConfigured
                  ? 'bg-white/5 text-brand-offwhite/65 border-white/15'
                  : apolloCreditsUsed >= reminderThreshold
                    ? 'bg-brand-yellow/20 text-brand-yellow border-brand-yellow/50'
                    : 'bg-[#22C55E]/15 text-[#4ADE80] border-[#22C55E]/30'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              {apolloConfigured
                ? `${providerLabel}: ${apolloCreditsUsed}/${monthlyCreditLimit}`
                : 'Enrich Key Not Set'}
            </span>
            <Link
              to="/internal/whatsapp-bot"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-yellow/40 bg-brand-yellow/15 px-3.5 py-1.5 text-xs font-semibold text-brand-yellow hover:bg-brand-yellow hover:text-brand-navy transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Bot
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-brand-offwhite hover:border-brand-yellow hover:text-brand-yellow transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Lock
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Control Panel */}
        <section className="bg-brand-purewhite rounded-3xl p-6 sm:p-8 shadow-sm border border-brand-charcoal/10">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-brand-charcoal/10 pb-5 mb-6">
            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'discover'
                  ? 'bg-brand-navy text-brand-purewhite shadow-sm'
                  : 'bg-brand-offwhite text-brand-charcoal/70 hover:text-brand-navy'
              }`}
            >
              <Search className="w-3.5 h-3.5" /> 1. Discover by Niche &amp; Country
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('audit')}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'audit'
                  ? 'bg-brand-navy text-brand-purewhite shadow-sm'
                  : 'bg-brand-offwhite text-brand-charcoal/70 hover:text-brand-navy'
              }`}
            >
              <Upload className="w-3.5 h-3.5" /> 2. Audit Websites / Upload CSV
            </button>
          </div>

          {activeTab === 'discover' ? (
            <form onSubmit={handleRunDiscover} className="space-y-5">
              {!googlePlacesConfigured && (
                <div className="p-4 rounded-2xl bg-brand-yellow/15 border border-brand-yellow/40 text-xs text-brand-navy flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 text-brand-burgundy shrink-0 mt-0.5" />
                  <div>
                    <strong className="block mb-0.5">Google Places API Key Not Added Yet</strong>
                    Add <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded">GOOGLE_PLACES_API_KEY</code> in{' '}
                    <strong>Vercel → Settings → Environment Variables</strong> (and redeploy) to unlock automatic Google discovery. Until then, you can use the{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('audit')}
                      className="underline font-bold text-brand-burgundy cursor-pointer"
                    >
                      Audit Websites / Upload CSV
                    </button>{' '}
                    tab right away!
                  </div>
                </div>
              )}

              {/* Quick Preset Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-brand-charcoal/50 mr-1">
                  Quick Presets:
                </span>
                {QUICK_PRESETS.map((p) => {
                  const isActivePreset =
                    niche.toLowerCase() === p.niche.toLowerCase() &&
                    location.toLowerCase() === p.location.toLowerCase();
                  return (
                    <motion.button
                      key={p.label}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        setNiche(p.niche);
                        setLocation(p.location);
                        setCountry(p.country);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                        isActivePreset
                          ? 'bg-brand-navy text-brand-yellow border-brand-navy shadow-xs'
                          : 'bg-brand-offwhite hover:bg-brand-yellow/30 text-brand-navy border-brand-charcoal/10'
                      }`}
                    >
                      {p.label}
                    </motion.button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
                <div className="lg:col-span-4">
                  <label className="block text-xs font-bold text-brand-navy uppercase tracking-wider mb-1.5">
                    Target Niche / Keyword
                  </label>
                  <input
                    required
                    type="text"
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    placeholder="e.g. Aircon servicing, Plumbing"
                    className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-offwhite/50 px-4 py-3 text-sm focus:border-brand-navy focus:outline-none"
                  />
                </div>
                <div className="lg:col-span-3">
                  <label className="block text-xs font-bold text-brand-navy uppercase tracking-wider mb-1.5">
                    City / Location
                  </label>
                  <input
                    required
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Singapore, Sydney"
                    className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-offwhite/50 px-4 py-3 text-sm focus:border-brand-navy focus:outline-none"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-bold text-brand-navy uppercase tracking-wider mb-1.5">
                    Country (Ad Lib)
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-offwhite/50 px-3 py-3 text-sm focus:border-brand-navy focus:outline-none"
                  >
                    <option value="SG">Singapore (SG)</option>
                    <option value="MY">Malaysia (MY)</option>
                    <option value="ID">Indonesia (ID)</option>
                    <option value="AU">Australia (AU)</option>
                    <option value="IN">India (IN)</option>
                    <option value="NZ">New Zealand (NZ)</option>
                  </select>
                </div>
                <div className="lg:col-span-1">
                  <label className="block text-xs font-bold text-brand-navy uppercase tracking-wider mb-1.5">
                    Limit
                  </label>
                  <select
                    value={limit}
                    onChange={(e) => setLimit(Number(e.target.value))}
                    className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-offwhite/50 px-3 py-3 text-sm focus:border-brand-navy focus:outline-none"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                    <option value={20}>20</option>
                  </select>
                </div>
                <div className="lg:col-span-2">
                  <button
                    type="submit"
                    disabled={isRunning}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand-yellow text-brand-navy hover:bg-brand-navy hover:text-brand-purewhite transition-all px-5 py-3 text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {isRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    {isRunning ? 'Running...' : 'Find Leads'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRunAudit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-navy uppercase tracking-wider mb-1.5">
                    Niche Tag
                  </label>
                  <input
                    type="text"
                    value={manualNiche}
                    onChange={(e) => setManualNiche(e.target.value)}
                    placeholder="e.g. Aircon, Plumbing"
                    className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-offwhite/50 px-4 py-2.5 text-sm focus:border-brand-navy focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-navy uppercase tracking-wider mb-1.5">
                    Country (For Meta Ad Library Link)
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-offwhite/50 px-3 py-2.5 text-sm focus:border-brand-navy focus:outline-none"
                  >
                    <option value="SG">Singapore (SG)</option>
                    <option value="MY">Malaysia (MY)</option>
                    <option value="ID">Indonesia (ID)</option>
                    <option value="AU">Australia (AU)</option>
                    <option value="IN">India (IN)</option>
                    <option value="NZ">New Zealand (NZ)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-navy uppercase tracking-wider mb-1.5">
                    Or Upload Any Leads CSV
                  </label>
                  <label className="flex items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed border-brand-navy/25 bg-brand-offwhite/50 hover:border-brand-navy px-4 py-2 text-xs font-bold text-brand-navy cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" />
                    <span className="truncate">{csvFileName || 'Choose CSV file...'}</span>
                    <input type="file" accept=".csv" onChange={handleCsvFileChange} className="sr-only" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-navy uppercase tracking-wider mb-1.5">
                  Paste Business Websites (one per line: <span className="font-mono font-normal">Company Name, https://website.com</span>)
                </label>
                <textarea
                  rows={4}
                  value={manualText}
                  onChange={(e) => {
                    setManualText(e.target.value);
                    setUploadedRows([]);
                    setCsvFileName('');
                  }}
                  className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-offwhite/50 px-4 py-3 font-mono text-xs focus:border-brand-navy focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-brand-charcoal/60">
                  Checks each site live for Meta Pixel ID, GTM/GA4, WhatsApp widget, public emails, and generates a 1-click Meta Ad Library link.
                </p>
                <button
                  type="submit"
                  disabled={isRunning}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-yellow text-brand-navy hover:bg-brand-navy hover:text-brand-purewhite transition-all px-7 py-3 text-xs font-bold uppercase tracking-wider shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  {isRunning ? 'Scanning Websites...' : 'Run D3 Signal Pre-Audit'}
                </button>
              </div>
            </form>
          )}

          {runStatus && !runError && (
            <div className="mt-5 flex items-center gap-2.5 text-xs font-medium text-brand-navy bg-brand-navy/5 border border-brand-navy/10 rounded-xl px-4 py-3">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span>{runStatus}</span>
            </div>
          )}

          {runError && (
            <div className="mt-5 flex items-center gap-2.5 text-xs font-medium text-brand-burgundy bg-brand-burgundy/10 border border-brand-burgundy/25 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{runError}</span>
            </div>
          )}
        </section>

        {/* Interactive Dynamic KPI Bar (Click any KPI card to filter leads live) */}
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setPriorityFilter('ALL');
              setOutreachFilter('ALL');
            }}
            className={`text-left bg-brand-navy text-brand-purewhite rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all cursor-pointer border-2 ${
              priorityFilter === 'ALL' && outreachFilter === 'ALL'
                ? 'border-brand-yellow'
                : 'border-transparent'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-[10px] uppercase tracking-widest text-brand-yellow">
                Total Leads Saved
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <span className="font-display text-3xl font-bold block">{stats.total}</span>
            <span className="text-[11px] text-white/65 mt-1 block">Click to view all leads</span>
          </motion.button>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() =>
              setOutreachFilter((prev) => (prev === 'CONTACTED' ? 'ALL' : 'CONTACTED'))
            }
            className={`text-left bg-brand-purewhite rounded-2xl p-5 border-2 shadow-sm hover:shadow-md transition-all cursor-pointer ${
              outreachFilter === 'CONTACTED'
                ? 'border-emerald-500 ring-2 ring-emerald-500/15'
                : 'border-emerald-500/25'
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-700 block mb-1">
              Contacted / Tracked
            </span>
            <span className="font-display text-3xl font-bold text-brand-navy block">
              {stats.contacted}
              <span className="text-sm font-mono font-normal text-brand-charcoal/50"> / {stats.total}</span>
            </span>
            <div className="mt-2 h-1.5 w-full rounded-full bg-emerald-100 overflow-hidden">
              <motion.div
                className="h-full bg-emerald-500 rounded-full"
                initial={{ width: 0 }}
                animate={{
                  width: `${stats.total > 0 ? Math.min(100, Math.round((stats.contacted / stats.total) * 100)) : 0}%`,
                }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </motion.button>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() =>
              setPriorityFilter((prev) => (prev === 'HOT (AUDIT)' ? 'ALL' : 'HOT (AUDIT)'))
            }
            className={`text-left bg-brand-purewhite rounded-2xl p-5 border-2 shadow-sm hover:shadow-md transition-all cursor-pointer ${
              priorityFilter === 'HOT (AUDIT)'
                ? 'border-brand-burgundy ring-2 ring-brand-burgundy/15'
                : 'border-brand-charcoal/10'
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-brand-burgundy block mb-1">
              HOT Audit (Live Pixel)
            </span>
            <span className="font-display text-3xl font-bold text-brand-navy block">{stats.hotAudit}</span>
            <div className="mt-2 h-1.5 w-full rounded-full bg-rose-100 overflow-hidden">
              <motion.div
                className="h-full bg-brand-burgundy rounded-full"
                initial={{ width: 0 }}
                animate={{
                  width: `${stats.total > 0 ? Math.min(100, Math.round((stats.hotAudit / stats.total) * 100)) : 0}%`,
                }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </motion.button>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() =>
              setPriorityFilter((prev) => (prev === 'HOT (CATALYST)' ? 'ALL' : 'HOT (CATALYST)'))
            }
            className={`text-left bg-brand-purewhite rounded-2xl p-5 border-2 shadow-sm hover:shadow-md transition-all cursor-pointer ${
              priorityFilter === 'HOT (CATALYST)'
                ? 'border-brand-navy ring-2 ring-brand-navy/15'
                : 'border-brand-charcoal/10'
            }`}
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-brand-charcoal/55 block mb-1">
              HOT Catalyst (No Pixel)
            </span>
            <span className="font-display text-3xl font-bold text-brand-navy block">{stats.hotCatalyst}</span>
            <div className="mt-2 h-1.5 w-full rounded-full bg-brand-navy/10 overflow-hidden">
              <motion.div
                className="h-full bg-brand-navy rounded-full"
                initial={{ width: 0 }}
                animate={{
                  width: `${stats.total > 0 ? Math.min(100, Math.round((stats.hotCatalyst / stats.total) * 100)) : 0}%`,
                }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </motion.button>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setPriorityFilter('ALL');
              setOutreachFilter('ALL');
            }}
            className="text-left bg-brand-purewhite rounded-2xl p-5 border-2 border-brand-charcoal/10 hover:border-[#16A34A]/50 shadow-sm hover:shadow-md transition-all cursor-pointer col-span-2 lg:col-span-1"
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#16A34A] block mb-1">
              Public Emails Ready
            </span>
            <span className="font-display text-3xl font-bold text-brand-navy block">{stats.emails}</span>
            <div className="mt-2 h-1.5 w-full rounded-full bg-emerald-100 overflow-hidden">
              <motion.div
                className="h-full bg-[#16A34A] rounded-full"
                initial={{ width: 0 }}
                animate={{
                  width: `${stats.total > 0 ? Math.min(100, Math.round((stats.emails / stats.total) * 100)) : 0}%`,
                }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </motion.button>
        </section>

        {/* Results & Outreach Tracker Table */}
        <section className="bg-brand-purewhite rounded-3xl shadow-sm border border-brand-charcoal/10 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-brand-charcoal/10 space-y-3">
            {latestBatchKeys.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-brand-charcoal/5">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50 mr-1">
                  View:
                </span>
                <button
                  type="button"
                  onClick={() => setShowLatestOnly(true)}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                    showLatestOnly
                      ? 'bg-brand-yellow text-brand-navy border-brand-navy/20 shadow-xs'
                      : 'bg-brand-purewhite text-brand-charcoal/70 border-brand-charcoal/15 hover:border-brand-navy'
                  }`}
                >
                  Latest Search ({latestBatchKeys.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShowLatestOnly(false)}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                    !showLatestOnly
                      ? 'bg-brand-navy text-brand-purewhite border-brand-navy'
                      : 'bg-brand-purewhite text-brand-charcoal/70 border-brand-charcoal/15 hover:border-brand-navy'
                  }`}
                >
                  All Saved Tracker ({leads.length})
                </button>
              </div>
            )}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {['ALL', 'HOT (AUDIT)', 'HOT (CATALYST)', 'WARM (CATALYST)', 'REVIEW'].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setPriorityFilter(filter)}
                    className={`px-3.5 py-1.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      priorityFilter === filter
                        ? 'bg-brand-navy text-brand-yellow'
                        : 'bg-brand-offwhite text-brand-charcoal/70 hover:text-brand-navy'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* GHL-style Board / List View Switcher */}
                <div className="inline-flex items-center rounded-full border border-brand-charcoal/15 bg-brand-offwhite p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('board')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      viewMode === 'board'
                        ? 'bg-brand-navy text-brand-yellow shadow-xs'
                        : 'text-brand-charcoal/70 hover:text-brand-navy'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" /> Board
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-brand-navy text-brand-yellow shadow-xs'
                        : 'text-brand-charcoal/70 hover:text-brand-navy'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" /> Table
                  </button>
                </div>

                <div className="relative flex-1 sm:flex-none">
                  <Search className="w-3.5 h-3.5 text-brand-charcoal/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter company, niche, notes..."
                    className="w-full sm:w-52 rounded-full border border-brand-charcoal/15 bg-brand-offwhite/60 pl-9 pr-4 py-1.5 text-xs focus:border-brand-navy focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleDownloadCSV}
                  disabled={filteredLeads.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-navy text-brand-purewhite hover:bg-brand-yellow hover:text-brand-navy transition-all px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-40"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV ({filteredLeads.length})
                </button>

                {leads.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Clear all saved leads and outreach history?')) {
                        setLeads([]);
                        if (supabaseConfigured && password) {
                          void fetch('/api/lead-agent', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ action: 'clear', password })
                          }).catch(() => {});
                        }
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-brand-charcoal/15 text-brand-charcoal/60 hover:text-brand-burgundy hover:border-brand-burgundy px-3 py-2 text-xs font-semibold cursor-pointer"
                    title="Clear saved leads"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Outreach Tracker Status Filters */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-brand-charcoal/5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50 mr-1">
                Outreach:
              </span>
              {[
                { key: 'ALL', label: 'All Leads' },
                { key: 'NEW', label: 'Not Contacted Yet' },
                { key: 'CONTACTED', label: 'Already Contacted' },
                { key: 'FOLLOW_UP', label: 'Follow-Up Needed' },
                { key: 'REPLIED_WON', label: 'Replied / Won' }
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setOutreachFilter(item.key)}
                  className={`px-3 py-1 rounded-full font-mono text-[10px] font-semibold transition-all cursor-pointer border ${
                    outreachFilter === item.key
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-brand-purewhite text-brand-charcoal/70 border-brand-charcoal/15 hover:border-brand-navy'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Country & Location Filter Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-brand-charcoal/5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50 mr-1">
                Country / Location:
              </span>
              <button
                type="button"
                onClick={() => setCountryFilter('ALL')}
                className={`px-3 py-1 rounded-full font-mono text-[10px] font-semibold transition-all cursor-pointer border ${
                  countryFilter === 'ALL'
                    ? 'bg-brand-navy text-brand-yellow border-brand-navy'
                    : 'bg-brand-purewhite text-brand-charcoal/70 border-brand-charcoal/15 hover:border-brand-navy'
                }`}
              >
                All Countries ({leads.length})
              </button>
              {availableCountries.map(([code, count]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCountryFilter(code)}
                  className={`px-3 py-1 rounded-full font-mono text-[10px] font-semibold transition-all cursor-pointer border ${
                    countryFilter === code
                      ? 'bg-brand-navy text-brand-yellow border-brand-navy'
                      : 'bg-brand-purewhite text-brand-charcoal/70 border-brand-charcoal/15 hover:border-brand-navy'
                  }`}
                >
                  {COUNTRY_LABELS[code] || code} ({count})
                </button>
              ))}
              <input
                type="text"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="Filter city / suburb (e.g. Sydney, Orchard)..."
                className="ml-auto w-full sm:w-64 rounded-full border border-brand-charcoal/15 bg-brand-offwhite/60 px-3.5 py-1 text-xs focus:border-brand-navy focus:outline-none"
              />
            </div>

            {/* Priority Legend */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-brand-charcoal/5 text-[11px] text-brand-charcoal/65">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">
                Legend:
              </span>
              <span>
                <strong className="text-brand-navy">HOT (AUDIT)</strong> = Live Meta Pixel detected
              </span>
              <span>
                <strong className="text-brand-burgundy">HOT (CATALYST)</strong> = Google tags live, no Meta Pixel
              </span>
              <span>
                <strong className="text-brand-navy">WARM (CATALYST)</strong> = Active site, no ad tags yet
              </span>
              <span>
                <strong className="text-brand-charcoal/70">REVIEW</strong> = Site blocked scan or no website
              </span>
            </div>
            {/* Monthly Free-Credit Reminder */}
            {apolloConfigured && apolloCreditsUsed >= reminderThreshold && (
              <div className="flex items-center gap-2.5 text-xs font-medium text-amber-900 bg-amber-50 border border-amber-300 rounded-xl px-4 py-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {apolloCreditsUsed >= monthlyCreditLimit
                    ? `${providerLabel} limit reached (${apolloCreditsUsed}/${monthlyCreditLimit} credits this month). Enrich is paused so you stay $0 until the 1st of next month.`
                    : `${providerLabel} Reminder: ${apolloCreditsUsed}/${monthlyCreditLimit} credits used this month (${monthlyCreditLimit - apolloCreditsUsed} left). Stick to top HOT leads to stay free!`}
                </span>
              </div>
            )}
          </div>

          {filteredLeads.length === 0 ? (
            <div className="p-12 text-center">
              <Globe className="w-10 h-10 text-brand-navy/25 mx-auto mb-3" />
              <p className="font-display font-bold text-lg text-brand-navy">No leads match this filter</p>
              <p className="text-xs text-brand-charcoal/60 mt-1 max-w-md mx-auto">
                Run a niche search above or switch filters to view your saved outreach pipeline.
              </p>
            </div>
          ) : viewMode === 'board' ? (
            /* GoHighLevel-Style Dynamic Opportunities Kanban Pipeline Board */
            <div className="bg-brand-offwhite/60">
              {/* Board Navigation & Controls Bar */}
              <div className="px-4 sm:px-5 pt-4 pb-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-navy/70">
                    Drag cards between stages or click any company for full details
                  </span>
                  <button
                    type="button"
                    onClick={() => setHideEmptyStages((v) => !v)}
                    className={`px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                      hideEmptyStages
                        ? 'bg-brand-navy text-brand-yellow border-brand-navy'
                        : 'bg-white text-brand-charcoal/70 border-brand-charcoal/15 hover:border-brand-navy'
                    }`}
                  >
                    {hideEmptyStages ? 'Showing Active Stages Only' : 'Hide Empty Stages'}
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollBoard('left')}
                    aria-label="Scroll pipeline left"
                    className="p-1.5 rounded-full bg-white border border-brand-charcoal/15 text-brand-navy hover:bg-brand-navy hover:text-brand-yellow transition-all cursor-pointer shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollBoard('right')}
                    aria-label="Scroll pipeline right"
                    className="p-1.5 rounded-full bg-white border border-brand-charcoal/15 text-brand-navy hover:bg-brand-navy hover:text-brand-yellow transition-all cursor-pointer shadow-xs"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div ref={boardScrollRef} className="px-4 sm:px-5 pb-5 pt-2 overflow-x-auto scroll-smooth">
                <div className="flex items-start gap-4 min-w-max pb-2">
                  {OUTREACH_OPTIONS.map((stage) => {
                    const stageLeads = filteredLeads.filter((l) => normalizeStage(l.outreachStatus) === stage.value);
                    if (hideEmptyStages && stageLeads.length === 0 && !draggedLeadId) return null;
                    const stageValue = stageLeads.reduce((sum, l) => sum + estimateLeadValue(l), 0);
                    const isDropTarget = dragOverStage === stage.value;
                    const visibleLimit = columnLimits[stage.value] || 25;
                    const visibleLeads = stageLeads.slice(0, visibleLimit);
                    const remainingCount = stageLeads.length - visibleLeads.length;

                    return (
                      <div
                        key={stage.value}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragOverStage !== stage.value) setDragOverStage(stage.value);
                        }}
                        onDragLeave={() => {
                          if (dragOverStage === stage.value) setDragOverStage(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const droppedId = e.dataTransfer.getData('text/plain') || draggedLeadId;
                          if (droppedId) {
                            updateLeadOutreach(droppedId, stage.value);
                          }
                          setDraggedLeadId(null);
                          setDragOverStage(null);
                        }}
                        className={`w-[310px] shrink-0 rounded-2xl border-t-4 border bg-brand-purewhite/95 flex flex-col transition-all duration-200 ${stage.accent} ${
                          isDropTarget
                            ? 'border-brand-yellow ring-2 ring-brand-yellow/70 bg-brand-yellow/5 scale-[1.01] shadow-lg'
                            : 'border-brand-charcoal/10 shadow-xs'
                        }`}
                      >
                        {/* Stage Column Header */}
                        <div className="p-3.5 border-b border-brand-charcoal/10 bg-brand-purewhite rounded-t-xl">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display font-bold text-sm text-brand-navy truncate">
                              {stage.label}
                            </h3>
                            <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-brand-navy text-brand-yellow">
                              {stageLeads.length}
                            </span>
                          </div>
                          <div className="flex items-center justify-between mt-1.5 font-mono text-[10px] text-brand-charcoal/55">
                            <span>
                              {stageLeads.length} {stageLeads.length === 1 ? 'opportunity' : 'opportunities'}
                            </span>
                            <span className="font-bold text-brand-navy">
                              S${stageValue.toLocaleString('en-SG')}
                            </span>
                          </div>
                        </div>

                        {/* Stage Cards */}
                        <div className="p-2.5 space-y-2.5 max-h-[68vh] overflow-y-auto min-h-[140px]">
                          {stageLeads.length === 0 ? (
                            <div className="border-2 border-dashed border-brand-charcoal/10 rounded-xl p-6 text-center text-[11px] text-brand-charcoal/40">
                              Drop a company card here
                            </div>
                          ) : (
                            <>
                              {visibleLeads.map((lead) => {
                                const isEnriching = enrichingId === lead.id;
                                const cleanPhoneDigits = (lead.phone || '').replace(/[^\d]/g, '');
                                const hasDirectEmail = lead.email && !lead.email.toLowerCase().startsWith('via ');

                                return (
                                  <div
                                    key={lead.id}
                                    draggable
                                    onDragStart={(e) => {
                                      setDraggedLeadId(lead.id);
                                      e.dataTransfer.setData('text/plain', lead.id);
                                      e.dataTransfer.effectAllowed = 'move';
                                    }}
                                    onDragEnd={() => {
                                      setDraggedLeadId(null);
                                      setDragOverStage(null);
                                    }}
                                    className={`group rounded-xl border border-brand-charcoal/12 bg-brand-purewhite p-3.5 shadow-xs hover:-translate-y-0.5 hover:border-brand-navy/35 hover:shadow-md transition-all duration-200 cursor-grab active:cursor-grabbing ${
                                      draggedLeadId === lead.id ? 'opacity-45 scale-[0.97]' : ''
                                    }`}
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <button
                                        type="button"
                                        onClick={() => setSelectedLeadId(lead.id)}
                                        className="min-w-0 text-left cursor-pointer"
                                      >
                                        <div className="font-bold text-brand-navy group-hover:text-brand-burgundy transition-colors text-xs leading-snug break-words">
                                          {lead.companyName}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                          <span
                                            className={`font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                                              lead.priority === 'HOT (AUDIT)'
                                                ? 'bg-brand-yellow text-brand-navy'
                                                : lead.priority === 'HOT (CATALYST)'
                                                  ? 'bg-brand-burgundy/10 text-brand-burgundy'
                                                  : lead.priority === 'WARM (CATALYST)'
                                                    ? 'bg-brand-navy/10 text-brand-navy'
                                                    : 'bg-brand-charcoal/10 text-brand-charcoal/65'
                                            }`}
                                          >
                                            {lead.priority}
                                          </span>
                                          <span className="font-mono text-[9px] font-bold uppercase bg-brand-yellow/25 text-brand-navy px-1.5 py-0.5 rounded">
                                            {detectLeadCountry(lead)}
                                          </span>
                                          <span className="font-mono text-[9px] uppercase bg-brand-navy/5 text-brand-navy px-1.5 py-0.5 rounded truncate max-w-[105px]">
                                            {lead.niche}
                                          </span>
                                        </div>
                                      </button>
                                      <GripVertical className="w-4 h-4 text-brand-charcoal/25 group-hover:text-brand-navy/60 shrink-0 mt-0.5 transition-colors" />
                                    </div>

                                    {/* Contact & Value Row */}
                                    <div className="mt-2.5 space-y-1 text-[11px] border-t border-brand-charcoal/5 pt-2">
                                      {lead.website && (
                                        <a
                                          href={lead.website}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex items-center gap-1 font-mono text-[10px] text-brand-burgundy hover:underline break-all"
                                        >
                                          {lead.website.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '').slice(0, 34)}
                                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                        </a>
                                      )}
                                      <div className="font-mono text-[10px] text-brand-navy break-all">
                                        {lead.email}
                                      </div>
                                      {lead.phone && (
                                        <div className="font-mono text-[10px] text-brand-charcoal/70">{lead.phone}</div>
                                      )}
                                      <div className="flex items-center justify-between font-mono text-[10px] text-brand-charcoal/60 pt-0.5">
                                        <span>
                                          Pixel:{' '}
                                          <strong className={lead.metaPixel.startsWith('YES') ? 'text-[#16A34A]' : 'text-brand-burgundy'}>
                                            {lead.metaPixel.startsWith('YES') ? 'YES' : lead.metaPixel}
                                          </strong>
                                        </span>
                                        <span className="font-bold text-brand-navy">
                                          {estimateLeadValue(lead) > 0 ? `S$${estimateLeadValue(lead)}` : 'Review'}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Quick Stage Move + Inline Note */}
                                    <div className="mt-2.5 space-y-1.5">
                                      <select
                                        value={normalizeStage(lead.outreachStatus)}
                                        onChange={(e) => updateLeadOutreach(lead.id, e.target.value as PipelineStage)}
                                        aria-label={`Move ${lead.companyName} to stage`}
                                        className="w-full rounded-lg border border-brand-charcoal/15 bg-brand-offwhite/70 px-2 py-1 font-mono text-[10px] font-bold text-brand-navy cursor-pointer focus:border-brand-navy focus:outline-none"
                                      >
                                        {OUTREACH_OPTIONS.map((opt) => (
                                          <option key={opt.value} value={opt.value}>
                                            Stage: {opt.label}
                                          </option>
                                        ))}
                                      </select>
                                      <input
                                        type="text"
                                        value={lead.notes || ''}
                                        onChange={(e) => updateLeadNotes(lead.id, e.target.value)}
                                        placeholder="Add call / email note..."
                                        className="w-full rounded-lg border border-brand-charcoal/15 bg-white px-2 py-1 text-[10px] text-brand-charcoal placeholder:text-brand-charcoal/40 focus:border-brand-navy focus:outline-none"
                                      />
                                    </div>

                                    {/* GHL-Style Quick Action Icon Bar */}
                                    <div className="mt-2.5 pt-2 border-t border-brand-charcoal/5 flex flex-wrap items-center justify-between gap-1.5">
                                      <div className="flex items-center gap-1">
                                        {lead.phone && (
                                          <a
                                            href={`tel:${lead.phone}`}
                                            title={`Call ${lead.phone}`}
                                            className="p-1 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-700 hover:text-white transition-colors"
                                          >
                                            <Phone className="w-3 h-3" />
                                          </a>
                                        )}
                                        {cleanPhoneDigits.length >= 8 && (
                                          <a
                                            href={`https://wa.me/${cleanPhoneDigits}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            title="Open WhatsApp chat"
                                            className="p-1 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-colors"
                                          >
                                            <MessageCircle className="w-3 h-3" />
                                          </a>
                                        )}
                                        {hasDirectEmail && (
                                          <a
                                            href={`mailto:${lead.email}`}
                                            title={`Email ${lead.email}`}
                                            className="p-1 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-700 hover:text-white transition-colors"
                                          >
                                            <Mail className="w-3 h-3" />
                                          </a>
                                        )}
                                        {lead.facebookUrl && (
                                          <a
                                            href={lead.facebookUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="rounded-full bg-[#1877F2]/10 text-[#1877F2] px-1.5 py-0.5 font-mono text-[9px] font-bold hover:bg-[#1877F2] hover:text-white transition-colors"
                                          >
                                            FB
                                          </a>
                                        )}
                                        {lead.instagramUrl && (
                                          <a
                                            href={lead.instagramUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="rounded-full bg-[#E1306C]/10 text-[#E1306C] px-1.5 py-0.5 font-mono text-[9px] font-bold hover:bg-[#E1306C] hover:text-white transition-colors"
                                          >
                                            IG
                                          </a>
                                        )}
                                        {lead.linkedinUrl && (
                                          <a
                                            href={lead.linkedinUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="rounded-full bg-[#0A66C2]/10 text-[#0A66C2] px-1.5 py-0.5 font-mono text-[9px] font-bold hover:bg-[#0A66C2] hover:text-white transition-colors"
                                          >
                                            LI
                                          </a>
                                        )}
                                        <a
                                          href={lead.metaAdLibraryUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="rounded-full bg-brand-navy text-brand-purewhite hover:bg-brand-yellow hover:text-brand-navy px-2 py-0.5 font-mono text-[9px] font-bold transition-colors"
                                        >
                                          Ads ↗
                                        </a>
                                      </div>
                                      <button
                                        type="button"
                                        disabled={isEnriching || apolloCreditsUsed >= monthlyCreditLimit}
                                        onClick={() => handleEnrichDecisionMaker(lead)}
                                        title={`Use 1 free ${providerLabel} credit to find Founder/Director personal email & LinkedIn`}
                                        className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-700 hover:text-white px-2 py-0.5 font-mono text-[9px] font-bold uppercase transition-colors cursor-pointer disabled:opacity-45"
                                      >
                                        <UserCheck className="w-2.5 h-2.5" />
                                        {isEnriching ? '...' : 'Enrich DM'}
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                              {remainingCount > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setColumnLimits((prev) => ({
                                      ...prev,
                                      [stage.value]: (prev[stage.value] || 25) + 25
                                    }))
                                  }
                                  className="w-full rounded-xl border border-brand-navy/20 bg-brand-offwhite hover:bg-brand-navy hover:text-brand-yellow text-brand-navy font-mono text-[10px] font-bold uppercase tracking-wider py-2 transition-all cursor-pointer"
                                >
                                  Load 25 More ({remainingCount} remaining)
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-brand-offwhite border-b border-brand-charcoal/10 font-mono text-[10px] font-bold uppercase tracking-wider text-brand-navy">
                    <th className="py-3.5 px-4">Company &amp; Niche</th>
                    <th className="py-3.5 px-4">Opportunity Stage</th>
                    <th className="py-3.5 px-4">Priority</th>
                    <th className="py-3.5 px-4">Meta Pixel / Tags</th>
                    <th className="py-3.5 px-4">Contact</th>
                    <th className="py-3.5 px-4">Recommended Pitch</th>
                    <th className="py-3.5 px-4 text-right">Socials &amp; Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-charcoal/10 text-xs">
                  {filteredLeads.map((lead) => {
                    const status = normalizeStage(lead.outreachStatus);
                    const isContacted = status !== 'LEAD_LANDED';
                    const statusMeta = OUTREACH_OPTIONS.find((o) => o.value === status) || OUTREACH_OPTIONS[0];
                    const adModeLabel =
                      lead.metaAdSearchMode === 'page_id'
                        ? 'Exact Page ID'
                        : lead.metaAdSearchMode === 'fb_handle'
                          ? 'FB Handle Match'
                          : 'Exact Brand';

                    return (
                      <tr
                        key={lead.id}
                        className={`transition-colors ${
                          isContacted ? 'bg-emerald-50/35 hover:bg-emerald-50/60' : 'hover:bg-brand-offwhite/50'
                        }`}
                      >
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-brand-navy text-sm">{lead.companyName}</span>
                            {isContacted && (
                              <span className="font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                                Contacted
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className="font-mono text-[10px] uppercase bg-brand-navy/5 text-brand-navy px-2 py-0.5 rounded">
                              {lead.niche}
                            </span>
                            <span className="font-mono text-[10px] font-bold uppercase bg-brand-yellow/25 text-brand-navy px-2 py-0.5 rounded">
                              {detectLeadCountry(lead)}
                            </span>
                            {lead.rating && (
                              <span className="text-[11px] text-brand-charcoal/60">★ {lead.rating}</span>
                            )}
                          </div>
                          {lead.address && (
                            <div className="text-[10px] text-brand-charcoal/55 mt-1 line-clamp-1" title={lead.address}>
                              {lead.address}
                            </div>
                          )}
                          {lead.website && (
                            <a
                              href={lead.website}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-[11px] text-brand-burgundy hover:underline mt-1 break-all"
                            >
                              {lead.website.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')}
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          )}
                        </td>

                        <td className="py-3.5 px-4 align-top min-w-[195px] space-y-1.5">
                          <select
                            value={status}
                            onChange={(e) => updateLeadOutreach(lead.id, e.target.value as PipelineStage)}
                            aria-label={`Outreach status for ${lead.companyName}`}
                            className={`w-full rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-navy/20 ${statusMeta.style}`}
                          >
                            {OUTREACH_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value} className="bg-white text-brand-navy font-sans normal-case">
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          {lead.lastContactedAt && (
                            <div className="font-mono text-[10px] text-emerald-700">
                              Updated: {formatShortDate(lead.lastContactedAt)}
                            </div>
                          )}
                          <input
                            type="text"
                            value={lead.notes || ''}
                            onChange={(e) => updateLeadNotes(lead.id, e.target.value)}
                            placeholder="Add call / email note..."
                            aria-label={`Notes for ${lead.companyName}`}
                            className="w-full rounded-lg border border-brand-charcoal/15 bg-white/90 px-2.5 py-1 text-[11px] text-brand-charcoal placeholder:text-brand-charcoal/40 focus:border-brand-navy focus:outline-none"
                          />
                        </td>

                        <td className="py-3.5 px-4 align-top whitespace-nowrap">
                          <span
                            className={`inline-block font-mono text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                              lead.priority === 'HOT (AUDIT)'
                                ? 'bg-brand-yellow text-brand-navy'
                                : lead.priority === 'HOT (CATALYST)'
                                  ? 'bg-brand-burgundy/10 text-brand-burgundy border border-brand-burgundy/25'
                                  : lead.priority === 'WARM (CATALYST)'
                                    ? 'bg-brand-navy/10 text-brand-navy'
                                    : 'bg-brand-charcoal/10 text-brand-charcoal/70'
                            }`}
                          >
                            {lead.priority}
                          </span>
                          <div className="text-[10px] text-brand-charcoal/50 mt-1">{lead.siteStatus}</div>
                        </td>

                        <td className="py-3.5 px-4 align-top font-mono text-[11px] space-y-1">
                          <div>
                            <span className="text-brand-charcoal/50">Pixel: </span>
                            <span
                              className={
                                lead.metaPixel.startsWith('YES')
                                  ? 'font-bold text-[#16A34A]'
                                  : lead.metaPixel === 'NO'
                                    ? 'font-bold text-brand-burgundy'
                                    : 'text-brand-charcoal/60'
                              }
                            >
                              {lead.metaPixel}
                            </span>
                          </div>
                          <div>
                            <span className="text-brand-charcoal/50">Google: </span>
                            <span className="text-brand-navy">{lead.googleTag}</span>
                          </div>
                          <div>
                            <span className="text-brand-charcoal/50">WA: </span>
                            <span className="text-brand-navy">{lead.whatsappWidget}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 align-top space-y-1">
                          <div className="font-mono text-[11px] text-brand-navy break-all">{lead.email}</div>
                          {lead.phone && <div className="text-[11px] text-brand-charcoal/70">{lead.phone}</div>}
                        </td>

                        <td className="py-3.5 px-4 align-top max-w-xs">
                          <div className="font-bold text-brand-navy text-[11px] mb-0.5">
                            {lead.recommendedOffer}
                          </div>
                          <p className="text-[11px] text-brand-charcoal/70 leading-relaxed">{lead.pitchNote}</p>
                        </td>

                        <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                          <div className="flex flex-col items-end gap-1.5">
                            {(lead.facebookUrl || lead.instagramUrl || lead.linkedinUrl) && (
                              <div className="flex items-center justify-end gap-1.5">
                                {lead.facebookUrl && (
                                  <a
                                    href={lead.facebookUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    title="Verified Facebook Page found on business site"
                                    className="inline-flex items-center gap-1 rounded-full bg-[#1877F2]/10 text-[#1877F2] border border-[#1877F2]/25 hover:bg-[#1877F2] hover:text-white transition-all px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider"
                                  >
                                    FB <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                )}
                                {lead.instagramUrl && (
                                  <a
                                    href={lead.instagramUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    title="Verified Instagram profile found on business site"
                                    className="inline-flex items-center gap-1 rounded-full bg-[#E1306C]/10 text-[#E1306C] border border-[#E1306C]/25 hover:bg-[#E1306C] hover:text-white transition-all px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider"
                                  >
                                    IG <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                )}
                                {lead.linkedinUrl && (
                                  <a
                                    href={lead.linkedinUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    title="Verified LinkedIn page found on business site"
                                    className="inline-flex items-center gap-1 rounded-full bg-[#0A66C2]/10 text-[#0A66C2] border border-[#0A66C2]/25 hover:bg-[#0A66C2] hover:text-white transition-all px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider"
                                  >
                                    LI <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                )}
                              </div>
                            )}
                            <a
                              href={lead.metaAdLibraryUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-full bg-brand-navy text-brand-purewhite hover:bg-brand-yellow hover:text-brand-navy transition-all px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider"
                            >
                              Meta Ads <ExternalLink className="w-3 h-3" />
                            </a>
                            <button
                              type="button"
                              disabled={enrichingId === lead.id || apolloCreditsUsed >= monthlyCreditLimit}
                              onClick={() => handleEnrichDecisionMaker(lead)}
                              title={`Use 1 free ${providerLabel} credit to find Founder/Director personal email & LinkedIn`}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-700 hover:text-white transition-all px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer disabled:opacity-45"
                            >
                              <UserCheck className="w-3 h-3" />
                              {enrichingId === lead.id ? 'Enriching...' : 'Enrich DM'}
                            </button>
                            <span className="font-mono text-[9px] text-brand-charcoal/45">
                              {adModeLabel}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Live Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-brand-navy text-brand-purewhite border border-brand-yellow/40 px-4 py-2.5 text-xs font-medium shadow-xl">
          <CheckCircle2 className="w-4 h-4 text-brand-yellow shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Opportunity Detail Slide-Over Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-brand-navy/45 backdrop-blur-xs">
          <div className="w-full max-w-md bg-brand-purewhite h-full shadow-2xl border-l border-brand-charcoal/10 flex flex-col overflow-hidden">
            <div className="p-5 bg-brand-navy text-brand-purewhite flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-brand-yellow text-brand-navy">
                    {selectedLead.priority}
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white/15 text-brand-purewhite">
                    {detectLeadCountry(selectedLead)}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold leading-snug break-words">
                  {selectedLead.companyName}
                </h2>
                <p className="text-xs text-brand-offwhite/70 mt-0.5">{selectedLead.niche}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLeadId(null)}
                aria-label="Close opportunity details"
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* Stage Selector */}
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/55 mb-1.5">
                  Opportunity Stage
                </label>
                <select
                  value={normalizeStage(selectedLead.outreachStatus)}
                  onChange={(e) => updateLeadOutreach(selectedLead.id, e.target.value as PipelineStage)}
                  className="w-full rounded-xl border border-brand-charcoal/20 bg-brand-offwhite/60 px-3 py-2.5 font-mono text-xs font-bold text-brand-navy cursor-pointer focus:border-brand-navy focus:outline-none"
                >
                  {OUTREACH_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {selectedLead.lastContactedAt && (
                  <p className="font-mono text-[10px] text-emerald-700 mt-1">
                    Last updated: {formatShortDate(selectedLead.lastContactedAt)}
                  </p>
                )}
              </div>

              {/* 1-Click Outreach Actions */}
              <div className="grid grid-cols-3 gap-2">
                {selectedLead.phone && (
                  <a
                    href={`tel:${selectedLead.phone}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-700 hover:text-white py-2 font-bold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call
                  </a>
                )}
                {selectedLead.phone && selectedLead.phone.replace(/[^\d]/g, '').length >= 8 && (
                  <a
                    href={`https://wa.me/${selectedLead.phone.replace(/[^\d]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-600 hover:text-white py-2 font-bold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                )}
                {selectedLead.email && !selectedLead.email.toLowerCase().startsWith('via ') && (
                  <a
                    href={`mailto:${selectedLead.email}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-700 hover:text-white py-2 font-bold transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" /> Email
                  </a>
                )}
              </div>

              {/* Contact & Signal Summary */}
              <div className="rounded-2xl bg-brand-offwhite/70 border border-brand-charcoal/10 p-4 space-y-2">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-brand-navy">
                  Contact &amp; Signal Pre-Audit
                </div>
                {selectedLead.website && (
                  <div>
                    <span className="text-brand-charcoal/55">Website: </span>
                    <a href={selectedLead.website} target="_blank" rel="noreferrer" className="font-mono text-brand-burgundy hover:underline break-all">
                      {selectedLead.website}
                    </a>
                  </div>
                )}
                <div>
                  <span className="text-brand-charcoal/55">Email: </span>
                  <span className="font-mono text-brand-navy break-all">{selectedLead.email}</span>
                </div>
                {selectedLead.phone && (
                  <div>
                    <span className="text-brand-charcoal/55">Phone: </span>
                    <span className="font-mono text-brand-navy">{selectedLead.phone}</span>
                  </div>
                )}
                {selectedLead.address && (
                  <div>
                    <span className="text-brand-charcoal/55">Address: </span>
                    <span className="text-brand-charcoal/80">{selectedLead.address}</span>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-brand-charcoal/10 font-mono text-[10px]">
                  <div>
                    <span className="block text-brand-charcoal/50">Meta Pixel</span>
                    <strong className={selectedLead.metaPixel.startsWith('YES') ? 'text-[#16A34A]' : 'text-brand-burgundy'}>
                      {selectedLead.metaPixel}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-brand-charcoal/50">Google</span>
                    <strong className="text-brand-navy">{selectedLead.googleTag}</strong>
                  </div>
                  <div>
                    <span className="block text-brand-charcoal/50">WhatsApp</span>
                    <strong className="text-brand-navy">{selectedLead.whatsappWidget}</strong>
                  </div>
                </div>
              </div>

              {/* Recommended Pitch */}
              <div className="rounded-2xl bg-brand-navy/5 border border-brand-navy/10 p-4 space-y-1.5">
                <div className="font-bold text-brand-navy">{selectedLead.recommendedOffer}</div>
                <p className="text-brand-charcoal/75 leading-relaxed">{selectedLead.pitchNote}</p>
              </div>

              {/* Notes */}
              <div>
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/55 mb-1.5">
                  Outreach Notes (Auto-Synced)
                </label>
                <textarea
                  rows={4}
                  value={selectedLead.notes || ''}
                  onChange={(e) => updateLeadNotes(selectedLead.id, e.target.value)}
                  placeholder="Log call summary, decision maker name, follow-up date..."
                  className="w-full rounded-xl border border-brand-charcoal/15 bg-white p-3 text-xs text-brand-charcoal focus:border-brand-navy focus:outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 pt-2">
                <a
                  href={selectedLead.metaAdLibraryUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-brand-navy text-brand-purewhite hover:bg-brand-yellow hover:text-brand-navy py-2.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all"
                >
                  Open Meta Ads <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  disabled={enrichingId === selectedLead.id || apolloCreditsUsed >= monthlyCreditLimit}
                  onClick={() => handleEnrichDecisionMaker(selectedLead)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-700 text-white hover:bg-emerald-800 py-2.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-45"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  {enrichingId === selectedLead.id ? 'Enriching...' : `Enrich DM (${providerLabel})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
