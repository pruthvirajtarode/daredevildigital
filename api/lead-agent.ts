import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createHash, timingSafeEqual } from 'crypto';

type InputLead = {
  companyName: string;
  website: string;
  niche?: string;
  email?: string;
  phone?: string;
  services?: string;
  rating?: string;
  address?: string;
};

export type EnrichedLead = {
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
  facebookUrl: string;
  facebookHandle: string;
  facebookPageId: string;
  metaAdSearchMode: 'page_id' | 'fb_handle' | 'brand_exact';
  priority: 'HOT (AUDIT)' | 'HOT (CATALYST)' | 'WARM (CATALYST)' | 'REVIEW';
  recommendedOffer: string;
  pitchNote: string;
  metaAdLibraryUrl: string;
};

const clean = (value: unknown, max = 300): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

/** Constant-time password comparison using SHA-256 digests so lengths never leak. */
function verifyPassword(provided: string, expected: string): boolean {
  const a = createHash('sha256').update(provided).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

/** Strictly guard against SSRF by blocking non-HTTP(S), localhost, and private/metadata IPs. */
function isSafePublicUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || !host.includes('.')) return false;
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === '::1' ||
      host.startsWith('[')
    ) {
      return false;
    }
    // Block raw IPv4 loopback, private RFC1918, and link-local / cloud metadata ranges
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      const parts = host.split('.').map(Number);
      if (parts.some((n) => Number.isNaN(n) || n > 255)) return false;
      const [p0, p1] = parts;
      if (
        p0 === 0 ||
        p0 === 10 ||
        p0 === 127 ||
        (p0 === 169 && p1 === 254) ||
        (p0 === 172 && p1 >= 16 && p1 <= 31) ||
        (p0 === 192 && p1 === 168) ||
        (p0 === 100 && p1 >= 64 && p1 <= 127)
      ) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

function normalizeUrl(raw: string): string {
  const trimmed = clean(raw, 400);
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function extractEmails(html: string): string[] {
  const ignoredDomains = [
    'example.com',
    'sentry.io',
    'wixpress.com',
    'wordpress.org',
    'schema.org',
    'w3.org',
    'googleapis.com'
  ];
  const matches = new Set<string>();

  const mailtoRegex = /mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi;
  let m: RegExpExecArray | null;
  while ((m = mailtoRegex.exec(html)) !== null) {
    matches.add(m[1].toLowerCase());
  }

  const textOnly = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const emailRegex = /\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g;
  while ((m = emailRegex.exec(textOnly)) !== null) {
    const email = m[1].toLowerCase();
    if (/\.(png|jpe?g|webp|svg|gif|css|js)$/i.test(email)) continue;
    matches.add(email);
  }

  return [...matches].filter((e) => !ignoredDomains.some((d) => e.endsWith(`@${d}`) || e.includes(d)));
}

const IGNORED_FB_SEGMENTS = new Set([
  'tr',
  'sharer',
  'sharer.php',
  'share',
  'share.php',
  'dialog',
  'plugins',
  'events',
  'groups',
  'hashtag',
  'policies',
  'privacy',
  'terms',
  'help',
  'login',
  'ads',
  'business',
  'watch',
  'reel',
  'reels',
  'photo',
  'photos',
  'video',
  'videos',
  'story.php',
  'permalink.php',
  'wix',
  'squarespace',
  'wordpress',
  'elementor',
  'shopify',
  'godaddy',
  'webflow',
  'meta',
  'facebook',
  'legal',
  'about',
  'settings',
  'pg',
  'pages',
  'people',
  'p',
  'profile.php',
  'home.php',
  'media',
  'messages',
  'marketplace',
  'gaming',
  'developers'
]);

function extractFacebookPage(html: string): {
  facebookUrl: string;
  facebookHandle: string;
  facebookPageId: string;
} {
  let facebookPageId = '';
  let facebookUrl = '';
  let facebookHandle = '';

  // 1. Check explicit numeric Facebook Page ID metadata / deep links
  const metaPageMatch =
    html.match(/<meta[^>]+property=["']fb:pages["'][^>]+content=["'](\d{6,20})["']/i) ||
    html.match(/<meta[^>]+content=["'](\d{6,20})["'][^>]+property=["']fb:pages["']/i) ||
    html.match(/fb:\/\/page\/(\d{6,20})/i);
  if (metaPageMatch?.[1]) {
    facebookPageId = metaPageMatch[1];
  }

  // 2. Scan all Facebook / fb.com links in the HTML
  const urlRegex = /https?:\/\/(?:www\.|m\.|web\.)?(?:facebook|fb)\.com\/([^\s"'<>\\)]+)/gi;
  let match: RegExpExecArray | null;
  while ((match = urlRegex.exec(html)) !== null) {
    const rawPath = match[1].replace(/&amp;/g, '&').replace(/[),.;]+$/, '');
    const [pathOnly, queryString = ''] = rawPath.split('?');
    const segments = pathOnly.split('/').filter(Boolean);
    const first = (segments[0] || '').toLowerCase();

    if (!first) continue;

    // profile.php?id=1000...
    if (first === 'profile.php') {
      const idMatch = queryString.match(/(?:^|&)id=(\d{6,20})(?:&|$)/i);
      if (idMatch?.[1]) {
        facebookPageId = facebookPageId || idMatch[1];
        if (!facebookUrl) {
          facebookUrl = `https://www.facebook.com/profile.php?id=${idMatch[1]}`;
        }
      }
      continue;
    }

    // /pages/Name/123456789 or /people/Name/1000...
    if ((first === 'pages' || first === 'people') && segments.length >= 2) {
      const numericSeg = segments.find((s) => /^\d{6,20}$/.test(s));
      if (numericSeg) {
        facebookPageId = facebookPageId || numericSeg;
      }
      if (!facebookUrl) {
        facebookUrl = `https://www.facebook.com/${segments.slice(0, 3).join('/')}`;
      }
      continue;
    }

    // /p/Brand-Name-1000637834932/
    if (first === 'p' && segments[1]) {
      const trailingId = segments[1].match(/-(\d{6,20})$/);
      if (trailingId?.[1]) {
        facebookPageId = facebookPageId || trailingId[1];
      }
      if (!facebookUrl) {
        facebookUrl = `https://www.facebook.com/p/${segments[1]}`;
      }
      continue;
    }

    // /pg/handle/...
    if (first === 'pg' && segments[1]) {
      const handle = segments[1];
      if (!IGNORED_FB_SEGMENTS.has(handle.toLowerCase()) && /^[a-zA-Z0-9._-]{3,60}$/.test(handle)) {
        if (!facebookUrl) {
          facebookUrl = `https://www.facebook.com/${handle}`;
          facebookHandle = handle;
        }
      }
      continue;
    }

    if (IGNORED_FB_SEGMENTS.has(first)) continue;
    if (!/^[a-zA-Z0-9._-]{3,60}$/.test(segments[0])) continue;

    // Direct handle link: https://www.facebook.com/socoolsg
    if (!facebookUrl) {
      facebookHandle = segments[0];
      facebookUrl = `https://www.facebook.com/${segments[0]}`;
    }
  }

  if (facebookPageId && !facebookUrl) {
    facebookUrl = `https://www.facebook.com/${facebookPageId}`;
  }

  return { facebookUrl, facebookHandle, facebookPageId };
}

function cleanBrandQuery(companyName: string): string {
  // Strip tagline after " - ", " | ", " – ", or ": "
  let base = companyName.split(/\s+[-–|:]\s+/)[0].trim();
  // Strip common corporate suffixes
  base = base
    .replace(/\b(pte\.?\s*ltd\.?|private\s+limited|sdn\.?\s*bhd\.?|ltd\.?|llc|inc\.?|corp\.?|co\.?)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[-–|:,.\s]+$/, '')
    .trim();
  return base.length >= 2 ? base : companyName.trim();
}

async function auditWebsite(rawUrl: string) {
  const url = normalizeUrl(rawUrl);
  if (!url) {
    return {
      siteStatus: 'No Website',
      metaPixel: 'UNKNOWN',
      googleTag: 'UNKNOWN',
      whatsappWidget: 'UNKNOWN',
      discoveredEmail: '',
      facebookUrl: '',
      facebookHandle: '',
      facebookPageId: ''
    };
  }

  if (!isSafePublicUrl(url)) {
    return {
      siteStatus: 'Invalid URL',
      metaPixel: 'MANUAL CHECK',
      googleTag: 'MANUAL CHECK',
      whatsappWidget: 'MANUAL CHECK',
      discoveredEmail: '',
      facebookUrl: '',
      facebookHandle: '',
      facebookPageId: ''
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);

  try {
    const resp = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; DaredevilDigitalAuditBot/1.0; +https://daredevildigital.com)',
        Accept: 'text/html,application/xhtml+xml'
      }
    });
    clearTimeout(timeout);

    if (resp.status === 403 || resp.status === 429 || resp.status === 503) {
      return {
        siteStatus: `Protected (HTTP ${resp.status})`,
        metaPixel: 'MANUAL CHECK',
        googleTag: 'MANUAL CHECK',
        whatsappWidget: 'MANUAL CHECK',
        discoveredEmail: '',
        facebookUrl: '',
        facebookHandle: '',
        facebookPageId: ''
      };
    }

    if (!resp.ok) {
      return {
        siteStatus: `HTTP ${resp.status}`,
        metaPixel: 'MANUAL CHECK',
        googleTag: 'MANUAL CHECK',
        whatsappWidget: 'MANUAL CHECK',
        discoveredEmail: '',
        facebookUrl: '',
        facebookHandle: '',
        facebookPageId: ''
      };
    }

    const html = (await resp.text()).slice(0, 350_000);
    const lower = html.toLowerCase();

    if (
      lower.includes('cf-challenge') ||
      lower.includes('just a moment...') ||
      lower.includes('attention required! | cloudflare')
    ) {
      return {
        siteStatus: 'Protected (Challenge Page)',
        metaPixel: 'MANUAL CHECK',
        googleTag: 'MANUAL CHECK',
        whatsappWidget: 'MANUAL CHECK',
        discoveredEmail: '',
        facebookUrl: '',
        facebookHandle: '',
        facebookPageId: ''
      };
    }

    const pixelIdMatch =
      html.match(/fbq\s*\(\s*['"]init['"]\s*,\s*['"](\d{10,20})['"]/i) ||
      html.match(/facebook\.com\/tr\?id=(\d{10,20})/i);
    const hasMetaPixel =
      Boolean(pixelIdMatch) ||
      lower.includes('connect.facebook.net/en_us/fbevents.js') ||
      lower.includes('fbevents.js') ||
      lower.includes('fbq(');

    const hasGTM = lower.includes('googletagmanager.com/gtm.js') || lower.includes('gtm-');
    const hasGtag =
      lower.includes('googletagmanager.com/gtag/js') ||
      /g-[a-z0-9]{6,}/i.test(html) ||
      /aw-\d{6,}/i.test(html);
    const googleTag = hasGTM && hasGtag ? 'GTM + GA4/Ads' : hasGTM ? 'GTM' : hasGtag ? 'GA4 / Google Ads' : 'NONE';

    const hasWhatsApp =
      lower.includes('wa.me/') ||
      lower.includes('api.whatsapp.com') ||
      lower.includes('whatsapp.com/send');

    const emails = extractEmails(html);
    const fb = extractFacebookPage(html);

    return {
      siteStatus: 'Online',
      metaPixel: hasMetaPixel ? (pixelIdMatch ? `YES (${pixelIdMatch[1]})` : 'YES') : 'NO',
      googleTag,
      whatsappWidget: hasWhatsApp ? 'YES' : 'NO',
      discoveredEmail: emails[0] || '',
      facebookUrl: fb.facebookUrl,
      facebookHandle: fb.facebookHandle,
      facebookPageId: fb.facebookPageId
    };
  } catch (err) {
    clearTimeout(timeout);
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      siteStatus: isAbort ? 'Timeout' : 'Unreachable',
      metaPixel: 'MANUAL CHECK',
      googleTag: 'MANUAL CHECK',
      whatsappWidget: 'MANUAL CHECK',
      discoveredEmail: '',
      facebookUrl: '',
      facebookHandle: '',
      facebookPageId: ''
    };
  }
}

function enrichLead(lead: InputLead, audit: Awaited<ReturnType<typeof auditWebsite>>, countryCode: string, idx: number): EnrichedLead {
  const companyName = clean(lead.companyName, 160) || clean(lead.website, 120) || `Business ${idx + 1}`;
  const website = normalizeUrl(lead.website || '');

  // Build the most specific Meta Ad Library link possible:
  // 1) Exact Page ID -> opens ONLY that business's Facebook Page ads
  // 2) Facebook Page Handle -> exact phrase search for their page handle
  // 3) Cleaned Brand Name -> exact phrase search (strips "Pte Ltd - Aircon Servicing Singapore" noise)
  let metaAdLibraryUrl: string;
  let metaAdSearchMode: EnrichedLead['metaAdSearchMode'];

  if (audit.facebookPageId) {
    metaAdSearchMode = 'page_id';
    metaAdLibraryUrl = `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=ALL&view_all_page_id=${encodeURIComponent(audit.facebookPageId)}&search_type=page`;
  } else if (audit.facebookHandle) {
    metaAdSearchMode = 'fb_handle';
    metaAdLibraryUrl = `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=${encodeURIComponent(countryCode)}&q=${encodeURIComponent(audit.facebookHandle)}&search_type=keyword_exact_phrase`;
  } else {
    metaAdSearchMode = 'brand_exact';
    const brandQuery = cleanBrandQuery(companyName);
    metaAdLibraryUrl = `https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=${encodeURIComponent(countryCode)}&q=${encodeURIComponent(brandQuery)}&search_type=keyword_exact_phrase`;
  }

  let priority: EnrichedLead['priority'] = 'REVIEW';
  let recommendedOffer = 'Check Meta Ad Library First';
  let pitchNote = 'Website blocked automated check or timed out. Click Meta Ad Library to check active ads manually.';

  if (audit.metaPixel.startsWith('YES')) {
    priority = 'HOT (AUDIT)';
    recommendedOffer = 'Lead Engine Audit (S$799) / Testimonial Pilot';
    pitchNote = 'Meta Pixel is live! High chance of browser-only tracking. Pitch a quick Signal & CAPI gap check.';
  } else if (audit.metaPixel === 'NO' && audit.siteStatus === 'Online') {
    priority = audit.googleTag !== 'NONE' ? 'HOT (CATALYST)' : 'WARM (CATALYST)';
    recommendedOffer = 'Strategic Blueprint (S$699) / Catalyst Pilot';
    pitchNote =
      audit.googleTag !== 'NONE'
        ? 'Running Google tracking with ZERO Meta Pixel. Strong catalyst fit to launch Meta + WhatsApp lead flow.'
        : 'Old-school site with NO Meta Pixel or ad tags. Great catalyst opportunity to build their first lead system.';
  }

  const existingEmail = clean(lead.email, 160);
  const finalEmail =
    existingEmail && !existingEmail.toLowerCase().startsWith('via ')
      ? existingEmail
      : audit.discoveredEmail || existingEmail || 'Via Website Form';

  return {
    id: `${Date.now()}_${idx}`,
    niche: clean(lead.niche, 80) || 'General',
    companyName,
    website,
    email: finalEmail,
    phone: clean(lead.phone, 80),
    rating: clean(lead.rating, 60),
    address: clean(lead.address, 220),
    services: clean(lead.services, 200),
    siteStatus: audit.siteStatus,
    metaPixel: audit.metaPixel,
    googleTag: audit.googleTag,
    whatsappWidget: audit.whatsappWidget,
    facebookUrl: audit.facebookUrl,
    facebookHandle: audit.facebookHandle,
    facebookPageId: audit.facebookPageId,
    metaAdSearchMode,
    priority,
    recommendedOffer,
    pitchNote,
    metaAdLibraryUrl
  };
}

async function mapWithConcurrency<T, R>(items: T[], limit: number, worker: (item: T, idx: number) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let nextIdx = 0;
  async function run() {
    while (true) {
      const i = nextIdx++;
      if (i >= items.length) break;
      results[i] = await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()));
  return results;
}

async function discoverViaGooglePlaces(query: string, niche: string, limit: number): Promise<InputLead[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    throw new Error('GOOGLE_PLACES_API_KEY_MISSING');
  }

  const pageSize = Math.min(Math.max(1, limit), 20);
  const resp = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': [
        'places.displayName',
        'places.formattedAddress',
        'places.internationalPhoneNumber',
        'places.websiteUri',
        'places.rating',
        'places.userRatingCount',
        'places.businessStatus'
      ].join(',')
    },
    body: JSON.stringify({
      textQuery: query,
      pageSize
    })
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Google Places API error (${resp.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await resp.json()) as {
    places?: Array<{
      displayName?: { text?: string };
      formattedAddress?: string;
      internationalPhoneNumber?: string;
      websiteUri?: string;
      rating?: number;
      userRatingCount?: number;
      businessStatus?: string;
    }>;
  };

  return (data.places || [])
    .filter((p) => !p.businessStatus || p.businessStatus === 'OPERATIONAL')
    .map((p) => ({
      companyName: p.displayName?.text || '',
      website: p.websiteUri || '',
      niche: niche || query,
      phone: p.internationalPhoneNumber || '',
      rating: p.rating ? `${p.rating} (${p.userRatingCount || 0})` : '',
      address: p.formattedAddress || '',
      services: niche || query
    }));
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }

  const configuredPassword = process.env.LEAD_AGENT_PASSWORD;
  if (!configuredPassword) {
    return res.status(503).json({
      success: false,
      code: 'PASSWORD_NOT_CONFIGURED',
      message: 'Set LEAD_AGENT_PASSWORD in Vercel → Settings → Environment Variables to unlock the internal Lead Agent.'
    });
  }

  const body = req.body || {};
  const providedPassword = clean(body.password, 128);
  if (!providedPassword || !verifyPassword(providedPassword, configuredPassword)) {
    return res.status(401).json({ success: false, message: 'Invalid access passcode.' });
  }

  const action = clean(body.action, 20);
  const country = clean(body.country, 4).toUpperCase() || 'SG';

  if (action === 'verify') {
    return res.status(200).json({
      success: true,
      googlePlacesConfigured: Boolean(process.env.GOOGLE_PLACES_API_KEY)
    });
  }

  try {
    if (action === 'discover') {
      const niche = clean(body.niche, 100);
      const location = clean(body.location, 100);
      const limit = Math.min(Math.max(1, Number(body.limit) || 15), 20);
      const query = [niche, location].filter(Boolean).join(' ').trim();

      if (!query) {
        return res.status(400).json({ success: false, message: 'Please enter a niche and location.' });
      }

      const discovered = await discoverViaGooglePlaces(query, niche || query, limit);
      const enriched = await mapWithConcurrency(discovered, 6, async (lead, idx) => {
        const audit = await auditWebsite(lead.website);
        return enrichLead(lead, audit, country, idx);
      });

      return res.status(200).json({ success: true, leads: enriched });
    }

    if (action === 'audit') {
      const rawLeads: InputLead[] = Array.isArray(body.leads) ? body.leads.slice(0, 20) : [];
      if (rawLeads.length === 0) {
        return res.status(400).json({ success: false, message: 'Please provide at least one website or lead row to audit.' });
      }

      const enriched = await mapWithConcurrency(rawLeads, 6, async (lead, idx) => {
        const audit = await auditWebsite(lead.website);
        return enrichLead(lead, audit, country, idx);
      });

      return res.status(200).json({ success: true, leads: enriched });
    }

    return res.status(400).json({ success: false, message: 'Unsupported action.' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    if (message === 'GOOGLE_PLACES_API_KEY_MISSING') {
      return res.status(400).json({
        success: false,
        code: 'GOOGLE_PLACES_API_KEY_MISSING',
        message: 'Google Places API key is not configured in Vercel yet. Add GOOGLE_PLACES_API_KEY in Vercel Environment Variables, or use the "Audit Websites / CSV" tab immediately!'
      });
    }
    console.error('Lead agent API error:', err);
    return res.status(500).json({ success: false, message });
  }
}
