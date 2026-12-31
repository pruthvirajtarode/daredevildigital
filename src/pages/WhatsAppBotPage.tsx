import { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  MessageSquare,
  Settings,
  Activity,
  BookOpen,
  Plus,
  Trash2,
  Save,
  Play,
  Pause,
  CheckCircle2,
  Clock,
  RefreshCw,
  Send,
  Copy,
  Check,
  ArrowLeft,
  ShieldCheck,
  Zap,
  Smartphone,
  Power,
} from 'lucide-react';
import Logo from '../components/ui/Logo';

const SESSION_KEY_PASS = 'd3_lead_agent_pass_v1';

type FunnelKey = 'contact' | 'amanah';

interface BotSettings {
  id: string;
  bot_enabled: boolean;
  auto_pause_on_human_reply: boolean;
  notify_team_whatsapp: boolean;
  team_whatsapp_number: string;
  booking_link: string;
  approved_fact_sheet: string;
}

interface BotCadenceStep {
  id?: string;
  funnel_type: FunnelKey;
  step_order: number;
  label: string;
  delay_minutes: number;
  enabled: boolean;
  meta_template_name: string;
  message_body: string;
}

interface BotQueueRow {
  id: string;
  lead_name: string;
  business_name: string;
  phone: string;
  email: string;
  funnel_type: string;
  step_order: number;
  step_label: string;
  rendered_message: string;
  status: 'scheduled' | 'sent' | 'paused_human' | 'failed' | 'dry_run';
  scheduled_for: string;
  sent_at: string | null;
  provider_message_id: string;
  error_message: string;
  created_at: string;
}

interface PausedPhoneRow {
  phone: string;
  paused_reason: string;
  paused_at: string;
}

const DELAY_PRESETS = [
  { label: 'Instant (0 min)', minutes: 0 },
  { label: '1 hour', minutes: 60 },
  { label: '24 hours (1 day)', minutes: 1440 },
  { label: '48 hours (2 days)', minutes: 2880 },
  { label: '72 hours (3 days)', minutes: 4320 },
  { label: '7 days', minutes: 10080 },
];

const VARIABLES = ['{{firstName}}', '{{businessName}}', '{{service}}', '{{bookingLink}}'];

function formatDelay(minutes: number): string {
  if (!minutes || minutes <= 0) return 'Instant (0 min)';
  if (minutes < 60) return `After ${minutes} min`;
  if (minutes % 1440 === 0) {
    const days = minutes / 1440;
    return `After ${days} ${days === 1 ? 'day' : 'days'}`;
  }
  const hrs = Math.round((minutes / 60) * 10) / 10;
  return `After ${hrs} ${hrs === 1 ? 'hour' : 'hours'}`;
}

function previewMessage(template: string, bookingLink: string): string {
  return template
    .replace(/\{\{\s*firstName\s*\}\}/g, 'Ahmad')
    .replace(/\{\{\s*fullName\s*\}\}/g, 'Ahmad Hassan')
    .replace(/\{\{\s*businessName\s*\}\}/g, 'Al-Barakah Services')
    .replace(/\{\{\s*service\s*\}\}/g, 'D3 Amanah Walkthrough')
    .replace(/\{\{\s*bookingLink\s*\}\}/g, bookingLink || 'https://www.daredevildigital.com/contact');
}

export default function WhatsAppBotPage() {
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'cadences' | 'settings' | 'activity' | 'setup'>('cadences');
  const [activeFunnel, setActiveFunnel] = useState<FunnelKey>('contact');

  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [supabaseReady, setSupabaseReady] = useState(false);
  const [schemaReady, setSchemaReady] = useState(true);
  const [whatsappReady, setWhatsappReady] = useState(false);
  const [aiReady, setAiReady] = useState(false);

  const [settings, setSettings] = useState<BotSettings>({
    id: 'default',
    bot_enabled: true,
    auto_pause_on_human_reply: true,
    notify_team_whatsapp: true,
    team_whatsapp_number: '+65 8824 0612',
    booking_link: 'https://www.daredevildigital.com/contact',
    approved_fact_sheet: '',
  });
  const [cadences, setCadences] = useState<BotCadenceStep[]>([]);
  const [queue, setQueue] = useState<BotQueueRow[]>([]);
  const [pausedPhones, setPausedPhones] = useState<PausedPhoneRow[]>([]);

  const [editingStep, setEditingStep] = useState<BotCadenceStep | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [activityFilter, setActivityFilter] = useState<'all' | 'scheduled' | 'sent' | 'paused_human' | 'failed'>('all');

  // Test Trigger form state
  const [testFunnel, setTestFunnel] = useState<FunnelKey>('contact');
  const [testName, setTestName] = useState('Ahmad Hassan');
  const [testBusiness, setTestBusiness] = useState('Demo Agency');
  const [testPhone, setTestPhone] = useState('+65 8824 0612');
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const loadState = useCallback(async (pass: string, silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const resp = await fetch('/api/whatsapp-bot', {
        method: 'GET',
        headers: { 'x-agent-password': pass },
      });
      if (resp.status === 401) {
        sessionStorage.removeItem(SESSION_KEY_PASS);
        setIsUnlocked(false);
        if (!silent) setAuthError('Invalid internal passcode.');
        return false;
      }
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.message || 'Failed to load bot state');
      }

      sessionStorage.setItem(SESSION_KEY_PASS, pass);
      setPassword(pass);
      setIsUnlocked(true);
      setAuthError('');

      setSupabaseReady(Boolean(data.supabaseReady));
      setSchemaReady(Boolean(data.schemaReady));
      setWhatsappReady(Boolean(data.whatsappReady));
      setAiReady(Boolean(data.aiReady));
      if (data.settings) setSettings(data.settings);
      setCadences(Array.isArray(data.cadences) ? data.cadences : []);
      setQueue(Array.isArray(data.queue) ? data.queue : []);
      setPausedPhones(Array.isArray(data.pausedPhones) ? data.pausedPhones : []);
      return true;
    } catch (err) {
      if (!silent) {
        setAuthError(err instanceof Error ? err.message : 'Unable to reach bot backend.');
      }
      return false;
    } finally {
      setIsLoading(false);
      setIsAuthenticating(false);
    }
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_KEY_PASS);
    if (saved) {
      loadState(saved, true);
    }
  }, [loadState]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setAuthError('');
    await loadState(password.trim(), false);
  };

  const handleLock = () => {
    sessionStorage.removeItem(SESSION_KEY_PASS);
    setPassword('');
    setIsUnlocked(false);
  };

  const postAction = async (body: Record<string, unknown>) => {
    const resp = await fetch('/api/whatsapp-bot', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-agent-password': password,
      },
      body: JSON.stringify(body),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) {
      throw new Error(data.message || 'Action failed');
    }
    return data;
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      await postAction({ action: 'save_settings', settings });
      showToast('success', 'Bot settings and fact sheet saved.');
      await loadState(password, true);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStep) return;
    setIsSaving(true);
    try {
      await postAction({ action: 'save_cadence', step: editingStep });
      showToast('success', 'Cadence template saved.');
      setEditingStep(null);
      await loadState(password, true);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to save template.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteStep = async (id: string) => {
    if (!window.confirm('Delete this cadence step?')) return;
    try {
      await postAction({ action: 'delete_cadence', id });
      showToast('success', 'Cadence step deleted.');
      await loadState(password, true);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete step.');
    }
  };

  const handleToggleStepEnabled = async (step: BotCadenceStep) => {
    try {
      await postAction({
        action: 'save_cadence',
        step: { ...step, enabled: !step.enabled },
      });
      await loadState(password, true);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update step.');
    }
  };

  const handleTogglePausePhone = async (phone: string, pause: boolean) => {
    try {
      await postAction({ action: 'toggle_pause_phone', phone, pause });
      showToast('success', pause ? `Paused bot for +${phone}` : `Resumed bot for +${phone}`);
      await loadState(password, true);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update pause status.');
    }
  };

  const handleTestTrigger = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await postAction({
        action: 'test_trigger',
        funnelType: testFunnel,
        leadName: testName,
        businessName: testBusiness,
        phone: testPhone,
      });
      showToast(
        'success',
        `Triggered ${res.queued || 0} cadence step(s)${res.dryRun ? ' (Dry-Run preview mode)' : ''}.`
      );
      await loadState(password, true);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Test trigger failed.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRunQueueNow = async () => {
    setIsSaving(true);
    try {
      const res = await postAction({ action: 'run_queue_now' });
      showToast(
        'success',
        `Processed ${res.processed || 0} due message(s): ${res.sent || 0} sent, ${res.paused || 0} paused.`
      );
      await loadState(password, true);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Queue run failed.');
    } finally {
      setIsSaving(false);
    }
  };

  const funnelSteps = useMemo(
    () =>
      cadences
        .filter((c) => c.funnel_type === activeFunnel)
        .sort((a, b) => a.step_order - b.step_order),
    [cadences, activeFunnel]
  );

  const pausedSet = useMemo(() => new Set(pausedPhones.map((p) => p.phone)), [pausedPhones]);

  const stats = useMemo(() => {
    const activeSteps = cadences.filter((c) => c.enabled).length;
    const scheduledCount = queue.filter((q) => q.status === 'scheduled').length;
    const sentCount = queue.filter((q) => q.status === 'sent' || q.status === 'dry_run').length;
    return {
      activeSteps,
      totalSteps: cadences.length,
      scheduledCount,
      sentCount,
      pausedCount: pausedPhones.length,
    };
  }, [cadences, queue, pausedPhones]);

  const filteredQueue = useMemo(() => {
    if (activityFilter === 'all') return queue;
    if (activityFilter === 'sent') return queue.filter((q) => q.status === 'sent' || q.status === 'dry_run');
    return queue.filter((q) => q.status === activityFilter);
  }, [queue, activityFilter]);

  const handleQuickToggleBot = async () => {
    const nextSettings = { ...settings, bot_enabled: !settings.bot_enabled };
    setSettings(nextSettings);
    try {
      await postAction({ action: 'save_settings', settings: nextSettings });
      showToast('success', nextSettings.bot_enabled ? 'D3 WhatsApp Bot turned ON.' : 'D3 WhatsApp Bot paused globally.');
    } catch (err) {
      setSettings(settings);
      showToast('error', err instanceof Error ? err.message : 'Failed to toggle bot status.');
    }
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-brand-navy text-brand-offwhite flex items-center justify-center p-6">
        <Helmet>
          <title>D3 Internal | WhatsApp Bot Control Center</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>

        <div className="w-full max-w-md rounded-3xl bg-white/5 border border-white/10 p-8 sm:p-10 shadow-2xl backdrop-blur-md">
          <div className="flex flex-col items-center text-center mb-8">
            <Logo light />
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-yellow/15 border border-brand-yellow/30 px-3 py-1 text-xs font-semibold text-brand-yellow">
              <MessageSquare className="w-3.5 h-3.5" />
              Internal Workspace
            </span>
            <h1 className="mt-3 font-display text-2xl font-bold text-white">
              D3 WhatsApp Bot Console
            </h1>
            <p className="mt-2 text-sm text-brand-offwhite/75">
              Sign in with your Daredevil Digital internal passcode to edit message templates, cadences, and bot logs.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-brand-offwhite/80 mb-2">
                Internal Passcode
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-brand-navy/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter internal passcode"
                  className="w-full rounded-xl bg-white border border-white/20 pl-10 pr-11 py-3.5 text-sm text-brand-navy placeholder:text-brand-charcoal/45 focus:border-brand-yellow focus:ring-2 focus:ring-brand-yellow/40 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-brand-navy/65 hover:text-brand-navy cursor-pointer"
                  aria-label={showPass ? 'Hide passcode' : 'Show passcode'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-brand-burgundy/40 border border-red-400/30 text-xs text-red-100">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-brand-yellow" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full rounded-full bg-brand-yellow text-brand-navy hover:bg-white transition-all py-3.5 font-bold text-xs uppercase tracking-wider shadow-md cursor-pointer disabled:opacity-60"
            >
              {isAuthenticating ? 'Verifying...' : 'Unlock WhatsApp Bot Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-offwhite text-brand-charcoal flex flex-col">
      <Helmet>
        <title>D3 Internal | WhatsApp Bot Control Center</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Top Internal Header */}
      <header className="bg-brand-navy text-white border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Logo light />
            <div className="hidden sm:block border-l border-white/15 pl-4">
              <span className="block text-[11px] font-semibold text-brand-yellow">
                Internal Automation Workspace
              </span>
              <h1 className="font-display text-lg font-bold text-white leading-tight">
                D3 WhatsApp Bot &amp; Cadence Control Center
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${
                whatsappReady
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                  : 'bg-brand-yellow/15 text-brand-yellow border-brand-yellow/30'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${whatsappReady ? 'bg-emerald-400' : 'bg-brand-yellow'}`} />
              {whatsappReady ? 'Meta WhatsApp Live' : 'Dry-Run Preview Mode'}
            </span>

            <Link
              to="/internal/lead-agent"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Lead Finder CRM
            </Link>

            <button
              type="button"
              onClick={() => loadState(password, false)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 bg-white/5 hover:bg-red-500/20 text-white/85 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Live Interactive KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleQuickToggleBot}
            className={`text-left rounded-2xl p-5 border shadow-xs transition-all cursor-pointer ${
              settings.bot_enabled
                ? 'bg-brand-navy text-white border-brand-navy'
                : 'bg-white text-brand-charcoal border-brand-navy/15'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-semibold ${settings.bot_enabled ? 'text-brand-yellow' : 'text-brand-charcoal/65'}`}>
                Master Bot Engine
              </span>
              <Power className={`w-4 h-4 ${settings.bot_enabled ? 'text-emerald-400' : 'text-rose-500'}`} />
            </div>
            <div className="font-display text-2xl font-bold flex items-center gap-2">
              <span>{settings.bot_enabled ? 'Active' : 'Paused'}</span>
              <span className={`h-2.5 w-2.5 rounded-full ${settings.bot_enabled ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
            </div>
            <p className={`text-xs mt-1 ${settings.bot_enabled ? 'text-white/70' : 'text-brand-charcoal/60'}`}>
              Click to {settings.bot_enabled ? 'pause' : 'activate'} all triggers
            </p>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            onClick={() => setActiveTab('cadences')}
            className="text-left rounded-2xl bg-white p-5 border border-brand-navy/10 shadow-xs hover:border-brand-navy/30 transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-brand-charcoal/65">Active Cadence Steps</span>
              <Zap className="w-4 h-4 text-[#2563EB]" />
            </div>
            <div className="font-display text-2xl font-bold text-brand-navy">
              {stats.activeSteps} <span className="text-sm font-medium text-brand-charcoal/50">/ {stats.totalSteps}</span>
            </div>
            <p className="text-xs text-brand-charcoal/60 mt-1">Across Contact &amp; D3 Amanah forms</p>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            onClick={() => {
              setActivityFilter('scheduled');
              setActiveTab('activity');
            }}
            className="text-left rounded-2xl bg-white p-5 border border-brand-navy/10 shadow-xs hover:border-brand-navy/30 transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-brand-charcoal/65">Queued Follow-Ups</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="font-display text-2xl font-bold text-brand-navy">{stats.scheduledCount}</div>
            <p className="text-xs text-brand-charcoal/60 mt-1">Scheduled 24h / 48h / 72h touches</p>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            onClick={() => {
              setActivityFilter('all');
              setActiveTab('activity');
            }}
            className="text-left rounded-2xl bg-white p-5 border border-brand-navy/10 shadow-xs hover:border-brand-navy/30 transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-brand-charcoal/65">Triggered &amp; Paused</span>
              <Activity className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-display text-2xl font-bold text-brand-navy">
              {stats.sentCount}{' '}
              <span className="text-xs font-semibold text-brand-charcoal/55">
                ({stats.pausedCount} human paused)
              </span>
            </div>
            <p className="text-xs text-brand-charcoal/60 mt-1">Click to inspect live queue</p>
          </motion.button>
        </div>

        {/* Toast Banner */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`rounded-2xl px-4 py-3 text-sm font-semibold flex items-center gap-2.5 shadow-sm border ${
                toast.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                  : 'bg-rose-50 text-rose-900 border-rose-200'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{toast.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Schema Setup Notice (if tables not yet created in Supabase) */}
        {supabaseReady && !schemaReady && (
          <div className="rounded-2xl bg-amber-50 border border-amber-300 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display font-bold text-amber-950 text-base">
                  One-Time Database Setup Needed
                </h2>
                <p className="text-sm text-amber-900/85 mt-1">
                  Run the SQL script in <code>supabase/whatsapp_bot_schema.sql</code> inside your Supabase SQL Editor once to enable saving templates, cadences, and live trigger logs.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('setup')}
              className="rounded-full bg-brand-navy text-white px-4 py-2 text-xs font-bold shrink-0 cursor-pointer hover:bg-brand-yellow hover:text-brand-navy transition-colors"
            >
              Open Setup Guide
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-brand-navy/10 shadow-xs w-fit">
          {[
            { id: 'cadences', label: 'Cadence & Templates', icon: MessageSquare },
            { id: 'settings', label: 'Bot Settings & Fact Sheet', icon: Settings },
            { id: 'activity', label: `Live Activity & Queue (${queue.length})`, icon: Activity },
            { id: 'setup', label: 'Meta API Setup', icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-brand-navy text-brand-yellow shadow-sm'
                    : 'text-brand-navy/75 hover:text-brand-navy hover:bg-brand-offwhite'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: CADENCE & TEMPLATES */}
        {activeTab === 'cadences' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="inline-flex rounded-xl bg-white p-1 border border-brand-navy/10 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setActiveFunnel('contact')}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    activeFunnel === 'contact'
                      ? 'bg-brand-navy text-white'
                      : 'text-brand-navy/70 hover:text-brand-navy'
                  }`}
                >
                  Contact / Signal Audit Form
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFunnel('amanah')}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    activeFunnel === 'amanah'
                      ? 'bg-brand-navy text-white'
                      : 'text-brand-navy/70 hover:text-brand-navy'
                  }`}
                >
                  D3 Amanah Walkthrough Form
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  setEditingStep({
                    funnel_type: activeFunnel,
                    step_order: funnelSteps.length + 1,
                    label: `Follow-Up #${funnelSteps.length + 1}`,
                    delay_minutes: funnelSteps.length === 0 ? 0 : 1440 * funnelSteps.length,
                    enabled: true,
                    meta_template_name: '',
                    message_body:
                      'Hi {{firstName}}, following up on your enquiry for {{businessName}}. Let us know if you would like to book a quick 15-min call: {{bookingLink}}',
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-navy text-white hover:bg-brand-yellow hover:text-brand-navy px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Add Cadence Step
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Step List */}
              <div className="lg:col-span-7 space-y-4">
                {funnelSteps.length === 0 ? (
                  <div className="rounded-3xl bg-white border border-brand-navy/10 p-8 text-center">
                    <p className="text-sm text-brand-charcoal/70">
                      No cadence steps found for this form yet. Click "Add Cadence Step" or run the initial SQL seed.
                    </p>
                  </div>
                ) : (
                  funnelSteps.map((step, idx) => (
                    <motion.div
                      key={step.id || `${step.funnel_type}-${step.step_order}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: idx * 0.05 }}
                      whileHover={{ y: -2 }}
                      className={`rounded-3xl bg-white border p-6 shadow-xs hover:shadow-md transition-all ${
                        editingStep?.id && editingStep.id === step.id
                          ? 'border-brand-navy ring-2 ring-brand-navy/15'
                          : step.enabled
                          ? 'border-brand-navy/12'
                          : 'border-brand-charcoal/10 opacity-65'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center justify-center h-7 px-3 rounded-full bg-brand-navy text-brand-yellow text-xs font-bold">
                            Step {step.step_order}
                          </span>
                          <h3 className="font-display text-base font-bold text-brand-navy">
                            {step.label}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand-offwhite border border-brand-navy/10 px-3 py-1 text-xs font-semibold text-brand-navy">
                            <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                            {formatDelay(step.delay_minutes)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleStepEnabled(step)}
                            className={`rounded-full px-3 py-1 text-xs font-bold cursor-pointer transition-colors ${
                              step.enabled
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                          >
                            {step.enabled ? 'Active' : 'Paused'}
                          </button>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-[#E7F8EE] border border-emerald-200/80 p-4 text-sm text-brand-charcoal leading-relaxed whitespace-pre-wrap">
                        {step.message_body}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-brand-charcoal/65">
                        <span>
                          {step.meta_template_name
                            ? `Meta Template: ${step.meta_template_name}`
                            : 'Freeform session text (or add approved Meta template name)'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingStep(step)}
                            className="rounded-lg border border-brand-navy/20 px-3 py-1.5 font-semibold text-brand-navy hover:bg-brand-navy hover:text-white transition-colors cursor-pointer"
                          >
                            Edit Template &amp; Timing
                          </button>
                          {step.id && (
                            <button
                              type="button"
                              onClick={() => handleDeleteStep(step.id!)}
                              className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              aria-label="Delete step"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Right Column: Inline Editor + Live Phone Preview */}
              <div className="lg:col-span-5 lg:sticky lg:top-24">
                {editingStep ? (
                  <form
                    onSubmit={handleSaveStep}
                    className="rounded-3xl bg-white border-2 border-brand-navy/20 p-6 shadow-lg space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-brand-charcoal/10 pb-3">
                      <h3 className="font-display text-lg font-bold text-brand-navy">
                        {editingStep.id ? 'Edit Cadence Step' : 'New Cadence Step'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingStep(null)}
                        className="text-xs font-semibold text-brand-charcoal/60 hover:text-brand-navy cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-1">
                        <label className="block text-xs font-bold text-brand-navy mb-1">Order</label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={editingStep.step_order}
                          onChange={(e) =>
                            setEditingStep({ ...editingStep, step_order: Number(e.target.value) || 1 })
                          }
                          className="w-full rounded-xl border border-brand-charcoal/20 px-3 py-2 text-sm"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-bold text-brand-navy mb-1">Step Name</label>
                        <input
                          type="text"
                          required
                          value={editingStep.label}
                          onChange={(e) => setEditingStep({ ...editingStep, label: e.target.value })}
                          className="w-full rounded-xl border border-brand-charcoal/20 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-brand-navy mb-1.5">
                        Send Delay (Cadence Timing)
                      </label>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {DELAY_PRESETS.map((preset) => (
                          <button
                            key={preset.minutes}
                            type="button"
                            onClick={() =>
                              setEditingStep({ ...editingStep, delay_minutes: preset.minutes })
                            }
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer border transition-colors ${
                              editingStep.delay_minutes === preset.minutes
                                ? 'bg-brand-navy text-brand-yellow border-brand-navy'
                                : 'bg-brand-offwhite text-brand-navy border-brand-navy/15 hover:border-brand-navy'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        min={0}
                        value={editingStep.delay_minutes}
                        onChange={(e) =>
                          setEditingStep({ ...editingStep, delay_minutes: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full rounded-xl border border-brand-charcoal/20 px-3 py-2 text-sm"
                        placeholder="Custom delay in minutes"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-brand-navy">WhatsApp Message Template</label>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {VARIABLES.map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() =>
                              setEditingStep({
                                ...editingStep,
                                message_body: `${editingStep.message_body}${editingStep.message_body.endsWith(' ') ? '' : ' '}${v}`,
                              })
                            }
                            className="rounded-md bg-[#2563EB]/10 text-[#2563EB] px-2 py-0.5 text-[11px] font-semibold hover:bg-[#2563EB]/20 cursor-pointer"
                          >
                            + {v}
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={5}
                        required
                        value={editingStep.message_body}
                        onChange={(e) =>
                          setEditingStep({ ...editingStep, message_body: e.target.value })
                        }
                        className="w-full rounded-xl border border-brand-charcoal/20 px-3.5 py-2.5 text-sm leading-relaxed focus:border-brand-navy focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-brand-navy mb-1">
                        Meta Approved Template Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={editingStep.meta_template_name}
                        onChange={(e) =>
                          setEditingStep({ ...editingStep, meta_template_name: e.target.value })
                        }
                        placeholder="e.g. d3_lead_welcome_en (leave blank for text message)"
                        className="w-full rounded-xl border border-brand-charcoal/20 px-3 py-2 text-sm"
                      />
                    </div>

                    {/* Live WhatsApp Bubble Preview */}
                    <div className="rounded-2xl bg-[#ECE5DD] p-4 border border-black/5">
                      <span className="block text-[11px] font-bold text-brand-navy/70 mb-2">
                        Live WhatsApp Preview
                      </span>
                      <div className="rounded-2xl rounded-tl-sm bg-white p-3.5 text-xs text-brand-charcoal shadow-xs leading-relaxed whitespace-pre-wrap">
                        {previewMessage(editingStep.message_body, settings.booking_link)}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSaving}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-brand-navy text-white hover:bg-brand-yellow hover:text-brand-navy py-3 text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Saving...' : 'Save Cadence Step'}
                    </button>
                  </form>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl bg-brand-navy text-white p-6 space-y-4 shadow-lg"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-brand-yellow">
                        <Smartphone className="w-3.5 h-3.5" />
                        LIVE WHATSAPP SEQUENCE PREVIEW
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/80">
                        {activeFunnel === 'amanah' ? 'D3 Amanah' : 'Contact Form'}
                      </span>
                    </div>

                    {/* Interactive Live Phone Sequence Simulator */}
                    <div className="rounded-2xl bg-[#ECE5DD] p-4 space-y-3 max-h-[420px] overflow-y-auto">
                      {funnelSteps.filter((s) => s.enabled).length === 0 ? (
                        <p className="text-xs text-brand-charcoal/70 text-center py-6">
                          No active steps in this sequence yet.
                        </p>
                      ) : (
                        funnelSteps
                          .filter((s) => s.enabled)
                          .map((step) => (
                            <div key={step.id || step.step_order} className="space-y-1">
                              <div className="flex items-center justify-between text-[10px] font-bold text-brand-navy/65 px-1">
                                <span>Step {step.step_order}: {step.label}</span>
                                <span>{formatDelay(step.delay_minutes)}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setEditingStep(step)}
                                title="Click to edit this message"
                                className="w-full text-left rounded-2xl rounded-tl-sm bg-white hover:bg-[#F4FBF7] p-3.5 text-xs text-brand-charcoal shadow-xs leading-relaxed whitespace-pre-wrap transition-colors cursor-pointer border border-transparent hover:border-emerald-300"
                              >
                                {previewMessage(step.message_body, settings.booking_link)}
                              </button>
                            </div>
                          ))
                      )}
                    </div>

                    <p className="text-xs text-white/75 leading-relaxed">
                      Click any message bubble above or click <strong>Edit Template &amp; Timing</strong> on the left to customize copy and delays live.
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BOT SETTINGS & FACT SHEET */}
        {activeTab === 'settings' && (
          <div className="rounded-3xl bg-white border border-brand-navy/10 p-6 sm:p-8 shadow-sm max-w-4xl space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-brand-navy">
                Global Bot Settings &amp; Approved D3 Fact Sheet
              </h2>
              <p className="text-sm text-brand-charcoal/75 mt-1">
                Control master bot status, team WhatsApp alerts, booking link, and the strict facts the 24/7 AI bot is allowed to use when replying.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <label className="flex items-center justify-between gap-3 rounded-2xl border border-brand-navy/10 bg-brand-offwhite p-4 cursor-pointer">
                <div>
                  <span className="block text-sm font-bold text-brand-navy">Master Bot Active</span>
                  <span className="text-xs text-brand-charcoal/70">Enable form triggers &amp; replies</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.bot_enabled}
                  onChange={(e) => setSettings({ ...settings, bot_enabled: e.target.checked })}
                  className="h-5 w-5 accent-brand-navy cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 rounded-2xl border border-brand-navy/10 bg-brand-offwhite p-4 cursor-pointer">
                <div>
                  <span className="block text-sm font-bold text-brand-navy">Auto-Pause on Human</span>
                  <span className="text-xs text-brand-charcoal/70">Stop bot once you step in</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.auto_pause_on_human_reply}
                  onChange={(e) =>
                    setSettings({ ...settings, auto_pause_on_human_reply: e.target.checked })
                  }
                  className="h-5 w-5 accent-brand-navy cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-3 rounded-2xl border border-brand-navy/10 bg-brand-offwhite p-4 cursor-pointer">
                <div>
                  <span className="block text-sm font-bold text-brand-navy">Team WhatsApp Alert</span>
                  <span className="text-xs text-brand-charcoal/70">Ping your WhatsApp on new lead</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.notify_team_whatsapp}
                  onChange={(e) =>
                    setSettings({ ...settings, notify_team_whatsapp: e.target.checked })
                  }
                  className="h-5 w-5 accent-brand-navy cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-brand-navy mb-1.5">
                  Team Alert WhatsApp Number
                </label>
                <input
                  type="text"
                  value={settings.team_whatsapp_number}
                  onChange={(e) =>
                    setSettings({ ...settings, team_whatsapp_number: e.target.value })
                  }
                  placeholder="+65 8824 0612"
                  className="w-full rounded-xl border border-brand-charcoal/20 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-navy mb-1.5">
                  Default Booking Link (`{'{{bookingLink}}'}`)
                </label>
                <input
                  type="url"
                  value={settings.booking_link}
                  onChange={(e) => setSettings({ ...settings, booking_link: e.target.value })}
                  placeholder="https://www.daredevildigital.com/contact"
                  className="w-full rounded-xl border border-brand-charcoal/20 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-navy mb-1.5">
                Approved Daredevil Digital Fact Sheet (AI Guardrail Knowledge Base)
              </label>
              <textarea
                rows={8}
                value={settings.approved_fact_sheet}
                onChange={(e) =>
                  setSettings({ ...settings, approved_fact_sheet: e.target.value })
                }
                className="w-full rounded-xl border border-brand-charcoal/20 px-4 py-3 text-sm leading-relaxed focus:border-brand-navy focus:outline-none"
                placeholder="List approved services, office hours, booking rules, and guardrails..."
              />
              <p className="text-xs text-brand-charcoal/65 mt-1.5">
                Status: {aiReady ? 'AI reply engine connected (grounded strictly in this fact sheet).' : 'Optional OPENAI_API_KEY not yet set (cadence messages & alerts still work independently).'}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleSaveSettings}
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-full bg-brand-navy text-white hover:bg-brand-yellow hover:text-brand-navy px-7 py-3 text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Saving...' : 'Save Settings & Fact Sheet'}
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: LIVE ACTIVITY & QUEUE */}
        {activeTab === 'activity' && (
          <div className="space-y-6">
            {/* Test Trigger Bar */}
            <form
              onSubmit={handleTestTrigger}
              className="rounded-3xl bg-white border border-brand-navy/10 p-6 shadow-xs flex flex-col lg:flex-row lg:items-end gap-4"
            >
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-brand-navy mb-1">Test Form</label>
                  <select
                    value={testFunnel}
                    onChange={(e) => setTestFunnel(e.target.value as FunnelKey)}
                    className="w-full rounded-xl border border-brand-charcoal/20 px-3 py-2 text-sm bg-white"
                  >
                    <option value="contact">Contact / Audit Form</option>
                    <option value="amanah">D3 Amanah Form</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-navy mb-1">Lead Name</label>
                  <input
                    type="text"
                    value={testName}
                    onChange={(e) => setTestName(e.target.value)}
                    className="w-full rounded-xl border border-brand-charcoal/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-navy mb-1">Business</label>
                  <input
                    type="text"
                    value={testBusiness}
                    onChange={(e) => setTestBusiness(e.target.value)}
                    className="w-full rounded-xl border border-brand-charcoal/20 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-navy mb-1">WhatsApp</label>
                  <input
                    type="text"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    className="w-full rounded-xl border border-brand-charcoal/20 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-navy text-white hover:bg-brand-yellow hover:text-brand-navy px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Test Trigger
                </button>
                <button
                  type="button"
                  onClick={handleRunQueueNow}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-full border border-brand-navy/25 bg-brand-offwhite text-brand-navy hover:bg-brand-navy hover:text-white px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Run Due Queue
                </button>
              </div>
            </form>

            {/* Activity Log List */}
            <div className="rounded-3xl bg-white border border-brand-navy/10 overflow-hidden shadow-xs">
              <div className="px-6 py-4 border-b border-brand-charcoal/10 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-brand-navy">
                  Recent Bot Triggers &amp; Scheduled Follow-Ups
                </h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: `All (${queue.length})` },
                    { id: 'scheduled', label: `Scheduled (${stats.scheduledCount})` },
                    { id: 'sent', label: `Sent / Preview (${stats.sentCount})` },
                    { id: 'paused_human', label: 'Paused' },
                    { id: 'failed', label: 'Failed' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setActivityFilter(f.id as typeof activityFilter)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        activityFilter === f.id
                          ? 'bg-brand-navy text-brand-yellow'
                          : 'bg-brand-offwhite text-brand-navy/75 hover:text-brand-navy'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredQueue.length === 0 ? (
                <div className="p-10 text-center text-sm text-brand-charcoal/65">
                  No WhatsApp bot activity matching this filter yet. Submit either website form or run a Test Trigger above.
                </div>
              ) : (
                <div className="divide-y divide-brand-charcoal/10">
                  {filteredQueue.map((row) => {
                    const isPaused = pausedSet.has(row.phone);
                    return (
                      <div key={row.id} className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display font-bold text-brand-navy text-sm">
                              {row.lead_name || 'Lead'} {row.business_name ? `(${row.business_name})` : ''}
                            </span>
                            <span className="text-xs font-semibold text-brand-charcoal/65">
                              +{row.phone}
                            </span>
                            <span className="rounded-full bg-brand-navy/8 text-brand-navy px-2.5 py-0.5 text-[11px] font-bold">
                              {row.step_label || row.funnel_type}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                row.status === 'sent'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : row.status === 'scheduled'
                                  ? 'bg-blue-100 text-blue-800'
                                  : row.status === 'dry_run'
                                  ? 'bg-amber-100 text-amber-900'
                                  : row.status === 'paused_human'
                                  ? 'bg-slate-200 text-slate-700'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {row.status === 'dry_run' ? 'Preview (Dry-Run)' : row.status}
                            </span>
                          </div>
                          <p className="text-sm text-brand-charcoal/85 whitespace-pre-wrap leading-relaxed">
                            {row.rendered_message}
                          </p>
                          <div className="text-[11px] text-brand-charcoal/60 flex flex-wrap gap-3">
                            <span>Scheduled: {new Date(row.scheduled_for).toLocaleString()}</span>
                            {row.sent_at && <span>Sent: {new Date(row.sent_at).toLocaleString()}</span>}
                            {row.error_message && (
                              <span className="text-amber-700">Note: {row.error_message}</span>
                            )}
                          </div>
                        </div>

                        {row.funnel_type !== 'team_alert' && (
                          <button
                            type="button"
                            onClick={() => handleTogglePausePhone(row.phone, !isPaused)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                              isPaused
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-slate-100 text-brand-navy hover:bg-slate-200'
                            }`}
                          >
                            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                            {isPaused ? 'Resume Bot' : 'Pause Bot (Human Takeover)'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: META API SETUP */}
        {activeTab === 'setup' && (
          <div className="rounded-3xl bg-white border border-brand-navy/10 p-6 sm:p-8 shadow-sm max-w-4xl space-y-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-2xl font-bold text-brand-navy">
                  Connect Official Meta WhatsApp Cloud API (5-Min Go-Live)
                </h2>
                <p className="text-sm text-brand-charcoal/75 mt-1">
                  Your website forms, editable cadences, and queue are already wired. Add your official Meta WhatsApp Cloud API keys in Vercel to switch from Dry-Run Preview Mode to live WhatsApp delivery.
                </p>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div className="rounded-2xl bg-brand-offwhite border border-brand-navy/10 p-5 space-y-2">
                <h3 className="font-display font-bold text-brand-navy">
                  Step 1: Create the Bot Tables in Supabase (Once)
                </h3>
                <p className="text-brand-charcoal/80">
                  Open Supabase SQL Editor in your <strong>daredevil-lead-tracker</strong> project and run <code>supabase/whatsapp_bot_schema.sql</code> from the repository. This seeds both form cadences (Instant + 24h + 72h) and default settings.
                </p>
              </div>

              <div className="rounded-2xl bg-brand-offwhite border border-brand-navy/10 p-5 space-y-2">
                <h3 className="font-display font-bold text-brand-navy">
                  Step 2: Add Environment Variables in Vercel
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-brand-charcoal/85">
                  <li><code>WHATSAPP_PHONE_NUMBER_ID</code> - Your WhatsApp Business Phone Number ID from Meta Developer Portal</li>
                  <li><code>WHATSAPP_ACCESS_TOKEN</code> - Permanent System User access token from Meta Business Manager</li>
                  <li><code>WHATSAPP_VERIFY_TOKEN</code> - Any secret phrase you choose for Meta webhook verification</li>
                  <li><code>OPENAI_API_KEY</code> (Optional) - Enables 24/7 AI replies grounded in your Approved D3 Fact Sheet</li>
                </ul>
              </div>

              <div className="rounded-2xl bg-brand-offwhite border border-brand-navy/10 p-5 space-y-2">
                <h3 className="font-display font-bold text-brand-navy">
                  Step 3: Paste Webhook URL into Meta Developer Portal
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <code className="rounded-lg bg-white border border-brand-navy/15 px-3 py-2 text-xs text-brand-navy">
                    https://www.daredevildigital.com/api/whatsapp-webhook
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText('https://www.daredevildigital.com/api/whatsapp-webhook');
                      setCopiedWebhook(true);
                      setTimeout(() => setCopiedWebhook(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-brand-navy text-white px-3 py-2 text-xs font-bold cursor-pointer hover:bg-brand-yellow hover:text-brand-navy transition-colors"
                  >
                    {copiedWebhook ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedWebhook ? 'Copied' : 'Copy URL'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
