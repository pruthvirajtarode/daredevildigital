import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Lightweight keep-alive ping executed automatically by Vercel Cron
 * (every Monday & Thursday at 08:00 UTC) so the Supabase Free Tier
 * project (daredevil-lead-tracker) never auto-pauses from 7-day inactivity.
 *
 * Returns only status metadata — never exposes any database rows or secrets.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceKey) {
    return res.status(200).json({
      ok: false,
      configured: false,
      checkedAt: new Date().toISOString(),
    });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(`${supabaseUrl}/rest/v1/d3_leads?select=*&limit=1`, {
      method: 'GET',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      signal: controller.signal,
    });

    clearTimeout(timeout);
    const rows = response.ok ? await response.json().catch(() => []) : [];

    return res.status(200).json({
      ok: response.ok,
      supabaseStatus: response.status,
      active: Array.isArray(rows),
      checkedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return res.status(200).json({
      ok: false,
      error: err?.name === 'AbortError' ? 'Timeout' : 'Database unreachable (may be paused)',
      checkedAt: new Date().toISOString(),
    });
  }
}
