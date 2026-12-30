import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createHash, timingSafeEqual } from 'crypto';
import {
  botSupabaseRequest,
  DEFAULT_SETTINGS,
  getBotSettings,
  getSupabaseConfig,
  isPhonePaused,
  isWhatsAppCloudConfigured,
  normalizeWhatsAppPhone,
  sendWhatsAppMessage,
  triggerWhatsAppBotForLead,
  type BotCadenceStep,
  type BotQueueRow,
  type BotSettings,
  type FunnelKey,
} from './_whatsappHelper.js';

function verifyPassword(provided: string, expected: string): boolean {
  const a = createHash('sha256').update(provided).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

function isAuthorized(req: VercelRequest): boolean {
  // Allow Vercel Cron / GitHub Actions runner via Bearer CRON_SECRET
  const cronSecret = (process.env.CRON_SECRET || '').trim();
  const authHeader = (req.headers.authorization || '').trim();
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }

  const expected = (process.env.LEAD_AGENT_PASSWORD || '').trim();
  if (!expected) return false;

  const provided =
    (req.headers['x-agent-password'] as string | undefined) ||
    (req.body?.password as string | undefined) ||
    '';
  if (!provided) return false;
  return verifyPassword(provided.trim(), expected);
}

async function processDueQueue(): Promise<{ processed: number; sent: number; paused: number; failed: number }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { processed: 0, sent: 0, paused: 0, failed: 0 };

  const settings = await getBotSettings();
  if (!settings.bot_enabled) {
    return { processed: 0, sent: 0, paused: 0, failed: 0 };
  }

  const nowIso = new Date().toISOString();
  const dueRows = await botSupabaseRequest<BotQueueRow[]>(
    `d3_bot_queue?status=eq.scheduled&scheduled_for=lte.${encodeURIComponent(nowIso)}&order=scheduled_for.asc&limit=25`
  );

  let sent = 0;
  let paused = 0;
  let failed = 0;

  for (const row of dueRows || []) {
    const phonePaused = await isPhonePaused(row.phone);
    if (phonePaused) {
      await botSupabaseRequest(`d3_bot_queue?id=eq.${encodeURIComponent(row.id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          status: 'paused_human',
          error_message: 'Auto-paused because a human replied to this lead.',
        }),
      });
      paused += 1;
      continue;
    }

    const res = await sendWhatsAppMessage({
      toPhone: row.phone,
      body: row.rendered_message,
    });

    if (res.status === 'sent' || res.status === 'dry_run') sent += 1;
    else failed += 1;

    await botSupabaseRequest(`d3_bot_queue?id=eq.${encodeURIComponent(row.id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        status: res.status,
        sent_at: res.status === 'sent' || res.status === 'dry_run' ? new Date().toISOString() : null,
        provider_message_id: res.providerMessageId,
        error_message: res.errorMessage,
      }),
    });
  }

  return { processed: (dueRows || []).length, sent, paused, failed };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');

  // Allow scheduled cron GET without exposing private data
  if (req.method === 'GET' && req.query.action === 'process_queue') {
    if (!isAuthorized(req)) {
      return res.status(401).json({ ok: false, message: 'Unauthorized' });
    }
    try {
      const summary = await processDueQueue();
      return res.status(200).json({ ok: true, ...summary });
    } catch (err) {
      return res.status(500).json({
        ok: false,
        message: err instanceof Error ? err.message : 'Queue processing failed',
      });
    }
  }

  if (!isAuthorized(req)) {
    return res.status(401).json({ ok: false, message: 'Invalid internal passcode.' });
  }

  const supabaseReady = Boolean(getSupabaseConfig());
  const whatsappReady = isWhatsAppCloudConfigured();
  const aiReady = Boolean((process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY || '').trim());

  try {
    // GET state
    if (req.method === 'GET') {
      if (!supabaseReady) {
        return res.status(200).json({
          ok: true,
          supabaseReady: false,
          whatsappReady,
          aiReady,
          schemaReady: false,
          settings: DEFAULT_SETTINGS,
          cadences: [],
          queue: [],
          pausedPhones: [],
        });
      }

      try {
        const [settingsRows, cadences, queue, pausedRows] = await Promise.all([
          botSupabaseRequest<BotSettings[]>('d3_bot_settings?id=eq.default&limit=1'),
          botSupabaseRequest<BotCadenceStep[]>(
            'd3_bot_cadences?order=funnel_type.asc,step_order.asc'
          ),
          botSupabaseRequest<BotQueueRow[]>(
            'd3_bot_queue?order=created_at.desc&limit=60'
          ),
          botSupabaseRequest<Array<{ phone: string; paused_reason: string; paused_at: string }>>(
            'd3_bot_paused_phones?order=paused_at.desc&limit=100'
          ),
        ]);

        return res.status(200).json({
          ok: true,
          supabaseReady: true,
          whatsappReady,
          aiReady,
          schemaReady: true,
          settings: settingsRows?.[0] || DEFAULT_SETTINGS,
          cadences: cadences || [],
          queue: queue || [],
          pausedPhones: pausedRows || [],
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        // If tables haven't been created yet in Supabase, return schemaReady: false cleanly
        if (msg.includes('404') || msg.includes('does not exist') || msg.includes('PGRST205')) {
          return res.status(200).json({
            ok: true,
            supabaseReady: true,
            whatsappReady,
            aiReady,
            schemaReady: false,
            settings: DEFAULT_SETTINGS,
            cadences: [],
            queue: [],
            pausedPhones: [],
          });
        }
        throw err;
      }
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ ok: false, message: 'Method Not Allowed' });
    }

    const action = String(req.body?.action || '').trim();

    if (action === 'save_settings') {
      const s = req.body?.settings || {};
      const payload = {
        id: 'default',
        bot_enabled: Boolean(s.bot_enabled),
        auto_pause_on_human_reply: Boolean(s.auto_pause_on_human_reply),
        notify_team_whatsapp: Boolean(s.notify_team_whatsapp),
        team_whatsapp_number: String(s.team_whatsapp_number || '+65 8824 0612').trim().slice(0, 40),
        booking_link: String(s.booking_link || 'https://www.daredevildigital.com/contact').trim().slice(0, 300),
        approved_fact_sheet: String(s.approved_fact_sheet || '').trim().slice(0, 6000),
        updated_at: new Date().toISOString(),
      };

      await botSupabaseRequest('d3_bot_settings?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(payload),
      });

      return res.status(200).json({ ok: true, settings: payload });
    }

    if (action === 'save_cadence') {
      const step = req.body?.step || {};
      const funnelType: FunnelKey = step.funnel_type === 'amanah' ? 'amanah' : 'contact';
      const label = String(step.label || '').trim().slice(0, 120);
      const messageBody = String(step.message_body || '').trim().slice(0, 2000);
      if (!label || !messageBody) {
        return res.status(400).json({ ok: false, message: 'Label and message template are required.' });
      }

      const payload = {
        funnel_type: funnelType,
        step_order: Math.max(1, Math.min(20, Number(step.step_order) || 1)),
        label,
        delay_minutes: Math.max(0, Math.min(43200, Number(step.delay_minutes) || 0)),
        enabled: Boolean(step.enabled ?? true),
        meta_template_name: String(step.meta_template_name || '').trim().slice(0, 120),
        message_body: messageBody,
        updated_at: new Date().toISOString(),
      };

      if (step.id) {
        await botSupabaseRequest(`d3_bot_cadences?id=eq.${encodeURIComponent(String(step.id))}`, {
          method: 'PATCH',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify(payload),
        });
      } else {
        await botSupabaseRequest('d3_bot_cadences', {
          method: 'POST',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify(payload),
        });
      }

      return res.status(200).json({ ok: true });
    }

    if (action === 'delete_cadence') {
      const id = String(req.body?.id || '').trim();
      if (!id) return res.status(400).json({ ok: false, message: 'Missing cadence step ID.' });
      await botSupabaseRequest(`d3_bot_cadences?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Prefer: 'return=minimal' },
      });
      return res.status(200).json({ ok: true });
    }

    if (action === 'toggle_pause_phone') {
      const phone = normalizeWhatsAppPhone(String(req.body?.phone || ''));
      const pause = Boolean(req.body?.pause);
      if (!phone) return res.status(400).json({ ok: false, message: 'Invalid phone number.' });

      if (pause) {
        await botSupabaseRequest('d3_bot_paused_phones?on_conflict=phone', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({
            phone,
            paused_reason: 'Paused manually by admin',
            paused_at: new Date().toISOString(),
          }),
        });
      } else {
        await botSupabaseRequest(`d3_bot_paused_phones?phone=eq.${encodeURIComponent(phone)}`, {
          method: 'DELETE',
          headers: { Prefer: 'return=minimal' },
        });
      }
      return res.status(200).json({ ok: true, phone, paused: pause });
    }

    if (action === 'run_queue_now') {
      const summary = await processDueQueue();
      return res.status(200).json({ ok: true, ...summary });
    }

    if (action === 'test_trigger') {
      const funnelType: FunnelKey = req.body?.funnelType === 'amanah' ? 'amanah' : 'contact';
      const leadName = String(req.body?.leadName || 'Test Lead').trim().slice(0, 80);
      const businessName = String(req.body?.businessName || 'Demo Agency').trim().slice(0, 100);
      const phone = String(req.body?.phone || '+65 8824 0612').trim().slice(0, 30);

      const result = await triggerWhatsAppBotForLead({
        funnelType,
        firstName: leadName.split(/\s+/)[0] || leadName,
        fullName: leadName,
        businessName,
        phone,
        email: 'test@daredevildigital.com',
        serviceSummary: funnelType === 'amanah' ? 'D3 Amanah Walkthrough' : 'Signal Audit & CRM Automation',
      });

      return res.status(200).json({ ok: true, ...result });
    }

    return res.status(400).json({ ok: false, message: 'Unknown action' });
  } catch (err) {
    console.error('WhatsApp Bot API error:', err);
    return res.status(500).json({
      ok: false,
      message: err instanceof Error ? err.message : 'Internal server error',
    });
  }
}
