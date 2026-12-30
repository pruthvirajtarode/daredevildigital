export type FunnelKey = 'contact' | 'amanah';

export interface BotSettings {
  id: string;
  bot_enabled: boolean;
  auto_pause_on_human_reply: boolean;
  notify_team_whatsapp: boolean;
  team_whatsapp_number: string;
  booking_link: string;
  approved_fact_sheet: string;
  updated_at?: string;
}

export interface BotCadenceStep {
  id: string;
  funnel_type: FunnelKey;
  step_order: number;
  label: string;
  delay_minutes: number;
  enabled: boolean;
  meta_template_name: string;
  message_body: string;
  updated_at?: string;
}

export interface BotQueueRow {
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

export const DEFAULT_SETTINGS: BotSettings = {
  id: 'default',
  bot_enabled: true,
  auto_pause_on_human_reply: true,
  notify_team_whatsapp: true,
  team_whatsapp_number: '+65 8824 0612',
  booking_link: 'https://www.daredevildigital.com/contact',
  approved_fact_sheet: [
    'Daredevil Digital is a performance marketing, CRM automation, and growth engineering agency.',
    'Services: Performance Marketing (Meta & Google Ads with server-side CAPI tracking), CRM & Automation Builds, D3 Amanah (Campaign & Operations Cloud for Qurban, Aqiqah, Badal, food packs & community drives), Website Development, Social Media Management & Coaching.',
    'Booking: Always invite qualified leads to book a 15-min live walkthrough or strategy call using the booking link.',
    'Rule: Never invent pricing or promises not listed here. If unsure, offer to connect them directly with the founder.',
  ].join('\n'),
};

export function normalizeWhatsAppPhone(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  // Local 8-digit Singapore numbers default to +65
  if (digits.length === 8) return `65${digits}`;
  return digits;
}

export function renderBotTemplate(
  template: string,
  vars: {
    firstName?: string;
    fullName?: string;
    businessName?: string;
    service?: string;
    bookingLink?: string;
  }
): string {
  const map: Record<string, string> = {
    firstName: vars.firstName || 'there',
    fullName: vars.fullName || vars.firstName || 'there',
    businessName: vars.businessName || 'your business',
    service: vars.service || 'your enquiry',
    bookingLink: vars.bookingLink || 'https://www.daredevildigital.com/contact',
  };
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => map[key] ?? '');
}

export function getSupabaseConfig(): { url: string; key: string } | null {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  return { url, key };
}

export async function botSupabaseRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error('SUPABASE_NOT_CONFIGURED');
  const resp = await fetch(`${cfg.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Supabase ${resp.status}: ${errText.slice(0, 220)}`);
  }
  if (resp.status === 204) return undefined as T;
  const text = await resp.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export function isWhatsAppCloudConfigured(): boolean {
  return Boolean(
    (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim() &&
      (process.env.WHATSAPP_ACCESS_TOKEN || '').trim()
  );
}

/**
 * Send a WhatsApp message via Official Meta WhatsApp Business Cloud API.
 * If WABA credentials are not configured yet, returns dry_run so the backend
 * can still log and test cadences safely without breaking forms.
 */
export async function sendWhatsAppMessage(params: {
  toPhone: string;
  body: string;
  metaTemplateName?: string;
}): Promise<{
  status: 'sent' | 'dry_run' | 'failed';
  providerMessageId: string;
  errorMessage: string;
}> {
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const accessToken = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const apiVersion = (process.env.META_GRAPH_API_VERSION || 'v25.0').trim();
  const to = normalizeWhatsAppPhone(params.toPhone);

  if (!to) {
    return { status: 'failed', providerMessageId: '', errorMessage: 'Missing valid WhatsApp phone number.' };
  }

  if (!phoneNumberId || !accessToken) {
    return {
      status: 'dry_run',
      providerMessageId: `dryrun_${Date.now()}`,
      errorMessage: 'Meta WhatsApp Cloud API credentials not yet added in Vercel env vars.',
    };
  }

  const endpoint = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

  const payload = params.metaTemplateName?.trim()
    ? {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: params.metaTemplateName.trim(),
          language: { code: 'en' },
        },
      }
    : {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: {
          preview_url: true,
          body: params.body,
        },
      };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const json = (await resp.json().catch(() => ({}))) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string };
    };

    if (!resp.ok) {
      return {
        status: 'failed',
        providerMessageId: '',
        errorMessage: json?.error?.message || `Meta API HTTP ${resp.status}`,
      };
    }

    return {
      status: 'sent',
      providerMessageId: json?.messages?.[0]?.id || '',
      errorMessage: '',
    };
  } catch (err) {
    return {
      status: 'failed',
      providerMessageId: '',
      errorMessage: err instanceof Error ? err.message : 'WhatsApp send failed',
    };
  }
}

export async function getBotSettings(): Promise<BotSettings> {
  try {
    const rows = await botSupabaseRequest<BotSettings[]>(
      'd3_bot_settings?id=eq.default&limit=1'
    );
    return rows?.[0] || DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function isPhonePaused(phone: string): Promise<boolean> {
  const norm = normalizeWhatsAppPhone(phone);
  if (!norm) return false;
  try {
    const rows = await botSupabaseRequest<Array<{ phone: string }>>(
      `d3_bot_paused_phones?phone=eq.${encodeURIComponent(norm)}&limit=1`
    );
    return Boolean(rows && rows.length > 0);
  } catch {
    return false;
  }
}

/**
 * Triggered automatically whenever either of the 2 website forms is submitted.
 * Never throws so form submission always succeeds cleanly.
 */
export async function triggerWhatsAppBotForLead(input: {
  funnelType: FunnelKey;
  firstName: string;
  fullName: string;
  businessName: string;
  phone: string;
  email: string;
  serviceSummary: string;
}): Promise<{ queued: number; sentNow: number; dryRun: boolean }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { queued: 0, sentNow: 0, dryRun: true };

  try {
    const settings = await getBotSettings();
    if (!settings.bot_enabled) {
      return { queued: 0, sentNow: 0, dryRun: false };
    }

    const normPhone = normalizeWhatsAppPhone(input.phone);
    if (!normPhone) return { queued: 0, sentNow: 0, dryRun: false };

    const cadences = await botSupabaseRequest<BotCadenceStep[]>(
      `d3_bot_cadences?funnel_type=eq.${input.funnelType}&enabled=eq.true&order=step_order.asc`
    );

    let sentNow = 0;
    let queued = 0;
    const nowMs = Date.now();

    for (const step of cadences || []) {
      const rendered = renderBotTemplate(step.message_body, {
        firstName: input.firstName,
        fullName: input.fullName,
        businessName: input.businessName,
        service: input.serviceSummary,
        bookingLink: settings.booking_link,
      });

      const isImmediate = Number(step.delay_minutes) <= 0;
      const scheduledFor = new Date(nowMs + Math.max(0, Number(step.delay_minutes)) * 60_000).toISOString();

      if (isImmediate) {
        const result = await sendWhatsAppMessage({
          toPhone: normPhone,
          body: rendered,
          metaTemplateName: step.meta_template_name || undefined,
        });
        if (result.status === 'sent') sentNow += 1;

        await botSupabaseRequest('d3_bot_queue', {
          method: 'POST',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({
            lead_name: input.fullName || input.firstName,
            business_name: input.businessName,
            phone: normPhone,
            email: input.email,
            funnel_type: input.funnelType,
            step_order: step.step_order,
            step_label: step.label,
            rendered_message: rendered,
            status: result.status,
            scheduled_for: scheduledFor,
            sent_at: result.status === 'sent' || result.status === 'dry_run' ? new Date().toISOString() : null,
            provider_message_id: result.providerMessageId,
            error_message: result.errorMessage,
          }),
        });
        queued += 1;
      } else {
        await botSupabaseRequest('d3_bot_queue', {
          method: 'POST',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({
            lead_name: input.fullName || input.firstName,
            business_name: input.businessName,
            phone: normPhone,
            email: input.email,
            funnel_type: input.funnelType,
            step_order: step.step_order,
            step_label: step.label,
            rendered_message: rendered,
            status: 'scheduled',
            scheduled_for: scheduledFor,
          }),
        });
        queued += 1;
      }
    }

    // Optional instant Team WhatsApp Alert to Sir's number
    if (settings.notify_team_whatsapp && settings.team_whatsapp_number) {
      const teamPhone = normalizeWhatsAppPhone(settings.team_whatsapp_number);
      if (teamPhone) {
        const alertBody = [
          `New ${input.funnelType === 'amanah' ? 'D3 Amanah' : 'Website Contact'} Lead!`,
          `Name: ${input.fullName || input.firstName}`,
          `Business: ${input.businessName || 'Not provided'}`,
          `WhatsApp: +${normPhone}`,
          `Email: ${input.email || 'Not provided'}`,
          `Interest: ${input.serviceSummary || 'General enquiry'}`,
        ].join('\n');

        const teamRes = await sendWhatsAppMessage({
          toPhone: teamPhone,
          body: alertBody,
        });

        await botSupabaseRequest('d3_bot_queue', {
          method: 'POST',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({
            lead_name: input.fullName || input.firstName,
            business_name: input.businessName,
            phone: teamPhone,
            email: input.email,
            funnel_type: 'team_alert',
            step_order: 0,
            step_label: 'Team WhatsApp Alert',
            rendered_message: alertBody,
            status: teamRes.status,
            scheduled_for: new Date().toISOString(),
            sent_at: teamRes.status === 'sent' || teamRes.status === 'dry_run' ? new Date().toISOString() : null,
            provider_message_id: teamRes.providerMessageId,
            error_message: teamRes.errorMessage,
          }),
        });
      }
    }

    return { queued, sentNow, dryRun: !isWhatsAppCloudConfigured() };
  } catch (err) {
    console.error('WhatsApp Bot trigger error (non-blocking):', err);
    return { queued: 0, sentNow: 0, dryRun: true };
  }
}
