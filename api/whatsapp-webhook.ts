import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  botSupabaseRequest,
  getBotSettings,
  isPhonePaused,
  normalizeWhatsAppPhone,
  sendWhatsAppMessage,
} from './_whatsappHelper.js';

async function generateGroundedReply(params: {
  incomingText: string;
  factSheet: string;
  bookingLink: string;
}): Promise<string | null> {
  const openAiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (!openAiKey) return null;

  const systemPrompt = [
    'You are the Daredevil Digital WhatsApp assistant.',
    'Answer concisely (2-3 short sentences, friendly WhatsApp tone, no markdown tables, no em-dashes).',
    'ONLY use facts from the APPROVED FACT SHEET below. Never invent pricing, timelines, or promises not listed.',
    `If the lead asks to book a call or walkthrough, share this link once: ${params.bookingLink}`,
    'If the question is outside the fact sheet, say you will have the founder follow up personally shortly.',
    '',
    'APPROVED FACT SHEET:',
    params.factSheet,
  ].join('\n');

  try {
    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openAiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_BOT_MODEL || 'gpt-4o-mini',
        temperature: 0.3,
        max_tokens: 180,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: params.incomingText.slice(0, 600) },
        ],
      }),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 1. Official Meta WhatsApp Webhook Verification (GET)
  if (req.method === 'GET') {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    const expectedToken = (process.env.WHATSAPP_VERIFY_TOKEN || '').trim();

    if (mode === 'subscribe' && expectedToken && token === expectedToken) {
      return res.status(200).send(challenge);
    }
    return res.status(403).json({ ok: false, message: 'Forbidden' });
  }

  // 2. Incoming WhatsApp Cloud API Events (POST)
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method Not Allowed' });
  }

  try {
    const settings = await getBotSettings();
    if (!settings.bot_enabled) {
      return res.status(200).json({ ok: true, skipped: 'bot_disabled' });
    }

    const entry = req.body?.entry?.[0];
    const change = entry?.changes?.[0]?.value;
    const message = change?.messages?.[0];

    if (!message || message.type !== 'text') {
      return res.status(200).json({ ok: true, ignored: true });
    }

    const fromPhone = normalizeWhatsAppPhone(String(message.from || ''));
    const incomingText = String(message.text?.body || '').trim();
    if (!fromPhone || !incomingText) {
      return res.status(200).json({ ok: true, ignored: true });
    }

    // Check if human has already paused AI for this lead
    if (await isPhonePaused(fromPhone)) {
      return res.status(200).json({ ok: true, skipped: 'paused_human' });
    }

    // Generate grounded AI reply if OpenAI key is configured
    const replyText = await generateGroundedReply({
      incomingText,
      factSheet: settings.approved_fact_sheet,
      bookingLink: settings.booking_link,
    });

    if (replyText) {
      const sendRes = await sendWhatsAppMessage({
        toPhone: fromPhone,
        body: replyText,
      });

      await botSupabaseRequest('d3_bot_queue', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          lead_name: change?.contacts?.[0]?.profile?.name || 'WhatsApp Lead',
          business_name: 'Inbound WhatsApp Reply',
          phone: fromPhone,
          email: '',
          funnel_type: 'inbound_ai',
          step_order: 99,
          step_label: '24/7 AI Reply',
          rendered_message: replyText,
          status: sendRes.status,
          scheduled_for: new Date().toISOString(),
          sent_at: sendRes.status === 'sent' ? new Date().toISOString() : null,
          provider_message_id: sendRes.providerMessageId,
          error_message: sendRes.errorMessage,
        }),
      }).catch(() => {});
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('WhatsApp webhook error:', err);
    return res.status(200).json({ ok: true });
  }
}
