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
  instagramUrl: string;
  linkedinUrl: string;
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

  const genericPrefixes = new Set([
    'info',
    'sales',
    'enquiry',
    'enquiries',
    'inquiry',
    'inquiries',
    'contact',
    'admin',
    'support',
    'hello',
    'hi',
    'office',
    'service',
    'services',
    'marketing',
    'bookings',
    'booking',
    'help',
    'customerservice',
    'noreply',
    'no-reply',
    'donotreply',
    'mail',
    'general',
    'team',
    'hr',
    'careers',
    'jobs',
    'accounts',
    'billing',
    'privacy',
    'legal'
  ]);

  const filtered = [...matches].filter(
    (e) => !ignoredDomains.some((d) => e.endsWith(`@${d}`) || e.includes(d)) && !e.startsWith('noreply@') && !e.startsWith('no-reply@')
  );

  // Prioritize personal/named emails (e.g. john@company.com) ahead of generic role inboxes (info@, sales@)
  return filtered.sort((a, b) => {
    const aGeneric = genericPrefixes.has(a.split('@')[0] || '') ? 1 : 0;
    const bGeneric = genericPrefixes.has(b.split('@')[0] || '') ? 1 : 0;
    return aGeneric - bGeneric;
  });
}

const IGNORED_IG_SEGMENTS = new Set([
  'p',
  'reel',
  'reels',
  'explore',
  'accounts',
  'stories',
  'tv',
  'about',
  'legal',
  'developer',
  'privacy',
  'terms',
  'wix',
  'squarespace',
  'wordpress',
  'elementor',
  'shopify',
  'instagram',
  'direct'
]);

function extractInstagramAndLinkedIn(html: string): { instagramUrl: string; linkedinUrl: string } {
  const normalized = html.replace(/\\\//g, '/');
  let instagramUrl = '';
  let linkedinUrl = '';

  const igRegex = /https?:\/\/(?:www\.|m\.)?instagram\.com\/([a-zA-Z0-9._-]{2,40})\/?/gi;
  let m: RegExpExecArray | null;
  while ((m = igRegex.exec(normalized)) !== null) {
    const seg = m[1];
    if (!seg || IGNORED_IG_SEGMENTS.has(seg.toLowerCase())) continue;
    instagramUrl = `https://www.instagram.com/${seg}/`;
    break;
  }

  const liRegex = /https?:\/\/(?:[a-z]{2,3}\.)?(?:www\.)?linkedin\.com\/(company|in)\/([a-zA-Z0-9._%-]{2,80})\/?/gi;
  while ((m = liRegex.exec(normalized)) !== null) {
    const kind = m[1].toLowerCase();
    const slug = m[2].replace(/[),.;]+$/, '');
    if (!slug || slug.toLowerCase() === 'wix' || slug.toLowerCase() === 'squarespace') continue;
    linkedinUrl = `https://www.linkedin.com/${kind}/${slug}/`;
    break;
  }

  return { instagramUrl, linkedinUrl };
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

  // Unescape JSON-LD slashes (e.g. https:\/\/www.facebook.com\/brand)
  const normalizedHtml = html.replace(/\\\//g, '/');

  // 1. Check explicit numeric Facebook Page ID metadata / deep links
  const metaPageMatch =
    normalizedHtml.match(/<meta[^>]+property=["']fb:pages["'][^>]+content=["'](\d{6,20})["']/i) ||
    normalizedHtml.match(/<meta[^>]+content=["'](\d{6,20})["'][^>]+property=["']fb:pages["']/i) ||
    normalizedHtml.match(/fb:\/\/page\/(\d{6,20})/i);
  if (metaPageMatch?.[1]) {
    facebookPageId = metaPageMatch[1];
  }

  // 2. Scan all Facebook / fb.com links in the HTML
  const urlRegex = /https?:\/\/(?:www\.|m\.|web\.)?(?:facebook|fb)\.com\/([^\s"'<>\\)]+)/gi;
  let match: RegExpExecArray | null;
  while ((match = urlRegex.exec(normalizedHtml)) !== null) {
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

  // Guard against non-website messaging/social links (e.g. wa.me, facebook.com, instagram.com)
  // Scraping wa.me would otherwise extract Meta/WhatsApp's own Facebook Page ID!
  try {
    const parsedHost = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    if (parsedHost === 'wa.me' || parsedHost.endsWith('whatsapp.com')) {
      return {
        siteStatus: 'WhatsApp Only (No Website)',
        metaPixel: 'NO',
        googleTag: 'NONE',
        whatsappWidget: 'YES',
        discoveredEmail: '',
        facebookUrl: '',
        facebookHandle: '',
        facebookPageId: ''
      };
    }
    if (parsedHost === 'facebook.com' || parsedHost === 'fb.com' || parsedHost.endsWith('.facebook.com')) {
      const fbDirect = extractFacebookPage(url);
      return {
        siteStatus: 'Facebook Page Only',
        metaPixel: 'NO',
        googleTag: 'NONE',
        whatsappWidget: 'NO',
        discoveredEmail: '',
        facebookUrl: fbDirect.facebookUrl || url,
        facebookHandle: fbDirect.facebookHandle,
        facebookPageId: fbDirect.facebookPageId
      };
    }
    if (parsedHost === 'instagram.com') {
      const igDirect = extractInstagramAndLinkedIn(url);
      return {
        siteStatus: 'Instagram Page Only',
        metaPixel: 'NO',
        googleTag: 'NONE',
        whatsappWidget: 'NO',
        discoveredEmail: '',
        facebookUrl: '',
        facebookHandle: '',
        facebookPageId: '',
        instagramUrl: igDirect.instagramUrl || url,
        linkedinUrl: ''
      };
    }
    if (parsedHost === 'linkedin.com' || parsedHost.endsWith('.linkedin.com')) {
      const liDirect = extractInstagramAndLinkedIn(url);
      return {
        siteStatus: 'LinkedIn Page Only',
        metaPixel: 'NO',
        googleTag: 'NONE',
        whatsappWidget: 'NO',
        discoveredEmail: '',
        facebookUrl: '',
        facebookHandle: '',
        facebookPageId: '',
        instagramUrl: '',
        linkedinUrl: liDirect.linkedinUrl || url
      };
    }
    if (
      parsedHost === 'linktr.ee' ||
      parsedHost === 't.me' ||
      parsedHost === 'bit.ly' ||
      parsedHost === 'goo.gl' ||
      parsedHost === 'maps.google.com'
    ) {
      return {
        siteStatus: 'Social Link Only (No Website)',
        metaPixel: 'NO',
        googleTag: 'NONE',
        whatsappWidget: 'NO',
        discoveredEmail: '',
        facebookUrl: '',
        facebookHandle: '',
        facebookPageId: ''
      };
    }
  } catch {
    // Continue to normal fetch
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
    const socials = extractInstagramAndLinkedIn(html);

    return {
      siteStatus: 'Online',
      metaPixel: hasMetaPixel ? (pixelIdMatch ? `YES (${pixelIdMatch[1]})` : 'YES') : 'NO',
      googleTag,
      whatsappWidget: hasWhatsApp ? 'YES' : 'NO',
      discoveredEmail: emails[0] || '',
      facebookUrl: fb.facebookUrl,
      facebookHandle: fb.facebookHandle,
      facebookPageId: fb.facebookPageId,
      instagramUrl: socials.instagramUrl,
      linkedinUrl: socials.linkedinUrl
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
    instagramUrl: ('instagramUrl' in audit ? audit.instagramUrl : '') || '',
    linkedinUrl: ('linkedinUrl' in audit ? audit.linkedinUrl : '') || '',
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

type GooglePlaceItem = {
  displayName?: { text?: string };
  formattedAddress?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
  businessStatus?: string;
};

async function runPlacesTextQuery(
  apiKey: string,
  textQuery: string,
  pageSize: number,
  regionCode?: string
): Promise<GooglePlaceItem[]> {
  const payload: Record<string, unknown> = { textQuery, pageSize };
  if (regionCode && /^[A-Z]{2}$/.test(regionCode)) {
    payload.regionCode = regionCode;
  }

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
    body: JSON.stringify(payload)
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Google Places API error (${resp.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await resp.json()) as { places?: GooglePlaceItem[] };
  return (data.places || []).filter((p) => !p.businessStatus || p.businessStatus === 'OPERATIONAL');
}

async function discoverViaGooglePlaces(
  niche: string,
  location: string,
  countryCode: string,
  limit: number
): Promise<InputLead[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    throw new Error('GOOGLE_PLACES_API_KEY_MISSING');
  }

  const pageSize = Math.min(Math.max(1, limit), 20);
  const cleanNiche = niche.trim();
  const cleanLoc = location.trim();

  // Using "<niche> in <location>" prevents Google Places from treating short 2-word queries
  // (like "Decking Sydney") as a single exact business name match!
  const candidateQueries: string[] = [];
  if (cleanNiche && cleanLoc) {
    candidateQueries.push(`${cleanNiche} in ${cleanLoc}`);
    candidateQueries.push(`${cleanNiche} services in ${cleanLoc}`);
    candidateQueries.push(`${cleanNiche} companies in ${cleanLoc}`);
  } else {
    candidateQueries.push([cleanNiche, cleanLoc].filter(Boolean).join(' ').trim());
  }

  const seen = new Map<string, InputLead>();
  const minTarget = Math.min(pageSize, 10);

  for (const textQuery of candidateQueries) {
    if (!textQuery) continue;
    const places = await runPlacesTextQuery(apiKey, textQuery, pageSize, countryCode);
    for (const p of places) {
      const lead: InputLead = {
        companyName: p.displayName?.text || '',
        website: p.websiteUri || '',
        niche: cleanNiche || textQuery,
        phone: p.internationalPhoneNumber || '',
        rating: p.rating ? `${p.rating} (${p.userRatingCount || 0})` : '',
        address: p.formattedAddress || cleanLoc,
        services: cleanNiche || textQuery
      };
      const key = normalizeLeadKey(lead);
      if (key && key !== 'name:' && !seen.has(key)) {
        seen.set(key, lead);
      }
      if (seen.size >= pageSize) break;
    }
    if (seen.size >= minTarget) break;
  }

  return [...seen.values()].slice(0, pageSize);
}

function normalizeLeadKey(lead: { website?: string; companyName?: string }): string {
  if (lead.website) {
    try {
      const parsed = new URL(lead.website.startsWith('http') ? lead.website : `https://${lead.website}`);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
      const genericHosts = new Set([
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
      if (host && host.includes('.') && !genericHosts.has(host)) {
        return `host:${host}`;
      }
    } catch {
      // Fallback to company name
    }
  }
  return `name:${(lead.companyName || '').toLowerCase().replace(/[^a-z0-9]/g, '')}`;
}

type SupabaseLeadRow = {
  lead_key: string;
  niche: string;
  company_name: string;
  website: string;
  email: string;
  phone: string;
  rating: string;
  address: string;
  services: string;
  site_status: string;
  meta_pixel: string;
  google_tag: string;
  whatsapp_widget: string;
  facebook_url: string;
  facebook_handle: string;
  facebook_page_id: string;
  meta_ad_search_mode: string;
  priority: string;
  recommended_offer: string;
  pitch_note: string;
  meta_ad_library_url: string;
  outreach_status: string;
  last_contacted_at: string | null;
  notes: string;
  discovered_at: string;
  updated_at: string;
};

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  return { url, key };
}

async function supabaseRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const cfg = getSupabaseConfig();
  if (!cfg) throw new Error('SUPABASE_NOT_CONFIGURED');
  const resp = await fetch(`${cfg.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`,
      'Content-Type': 'application/json',
      ...(init.headers || {})
    }
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Supabase error (${resp.status}): ${errText.slice(0, 220)}`);
  }
  if (resp.status === 204) return [] as unknown as T;
  const text = await resp.text();
  return (text ? JSON.parse(text) : []) as T;
}

function rowToClientLead(r: SupabaseLeadRow) {
  return {
    id: r.lead_key,
    leadKey: r.lead_key,
    niche: r.niche || 'General',
    companyName: r.company_name || '',
    website: r.website || '',
    email: r.email || '',
    phone: r.phone || '',
    rating: r.rating || '',
    address: r.address || '',
    services: r.services || '',
    siteStatus: r.site_status || '',
    metaPixel: r.meta_pixel || 'UNKNOWN',
    googleTag: r.google_tag || 'NONE',
    whatsappWidget: r.whatsapp_widget || 'NO',
    facebookUrl: r.facebook_url || '',
    facebookHandle: r.facebook_handle || '',
    facebookPageId: r.facebook_page_id || '',
    metaAdSearchMode: (r.meta_ad_search_mode || 'brand_exact') as 'page_id' | 'fb_handle' | 'brand_exact',
    priority: (r.priority || 'REVIEW') as EnrichedLead['priority'],
    recommendedOffer: r.recommended_offer || '',
    pitchNote: r.pitch_note || '',
    metaAdLibraryUrl: r.meta_ad_library_url || '',
    outreachStatus: r.outreach_status || 'NEW',
    lastContactedAt: r.last_contacted_at || undefined,
    notes: r.notes || '',
    discoveredAt: r.discovered_at || r.updated_at
  };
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
      message: 'Set LEAD_AGENT_PASSWORD in Vercel -> Settings -> Environment Variables to unlock the internal Lead Agent.'
    });
  }

  const body = req.body || {};
  const providedPassword = clean(body.password, 128);
  if (!providedPassword || !verifyPassword(providedPassword, configuredPassword)) {
    return res.status(401).json({ success: false, message: 'Invalid access passcode.' });
  }

  const action = clean(body.action, 20);
  const country = clean(body.country, 4).toUpperCase() || 'SG';
  const supabaseReady = Boolean(getSupabaseConfig());

  if (action === 'verify') {
    const hasHunter = Boolean((process.env.HUNTER_API_KEY || '').trim());
    const hasApollo = Boolean((process.env.APOLLO_API_KEY || '').trim());
    return res.status(200).json({
      success: true,
      googlePlacesConfigured: Boolean(process.env.GOOGLE_PLACES_API_KEY),
      supabaseConfigured: supabaseReady,
      apolloConfigured: hasHunter || hasApollo,
      enrichProvider: hasHunter ? 'hunter' : hasApollo ? 'apollo' : null
    });
  }

  try {
    if (action === 'list') {
      if (!supabaseReady) {
        return res.status(200).json({ success: true, supabaseConfigured: false, leads: [] });
      }
      const rows = await supabaseRequest<SupabaseLeadRow[]>('d3_leads?select=*&order=updated_at.desc&limit=1000');
      return res.status(200).json({
        success: true,
        supabaseConfigured: true,
        leads: rows.map(rowToClientLead)
      });
    }

    if (action === 'upsert') {
      if (!supabaseReady) {
        return res.status(200).json({ success: true, supabaseConfigured: false, synced: 0 });
      }
      const incoming = Array.isArray(body.leads) ? body.leads.slice(0, 100) : [];
      if (incoming.length === 0) {
        return res.status(200).json({ success: true, supabaseConfigured: true, synced: 0 });
      }

      // Deduplicate within incoming batch by normalized lead_key
      const deduped = new Map<string, Record<string, unknown>>();
      for (const l of incoming) {
        const key = normalizeLeadKey(l);
        if (!key || key === 'name:') continue;
        if (!deduped.has(key)) deduped.set(key, l);
      }
      const keys = [...deduped.keys()];

      // Fetch existing outreach fields from Supabase so we NEVER overwrite contacted status or notes
      const existingMap = new Map<string, { outreach_status: string; last_contacted_at: string | null; notes: string; discovered_at: string }>();
      if (keys.length > 0) {
        const existingRows = await supabaseRequest<SupabaseLeadRow[]>(
          'd3_leads?select=lead_key,outreach_status,last_contacted_at,notes,discovered_at&limit=2000'
        );
        for (const row of existingRows) {
          existingMap.set(row.lead_key, row);
        }
      }

      const nowIso = new Date().toISOString();
      const rowsToUpsert: SupabaseLeadRow[] = [...deduped.entries()].map(([key, l]) => {
        const existing = existingMap.get(key);
        const incomingStatus = clean(l.outreachStatus, 30) || 'NEW';
        const finalStatus = existing && existing.outreach_status && existing.outreach_status !== 'NEW'
          ? existing.outreach_status
          : incomingStatus;
        const finalLastContacted = existing?.last_contacted_at || (l.lastContactedAt ? String(l.lastContactedAt) : null);
        const finalNotes = existing?.notes || clean(l.notes, 1000);

        return {
          lead_key: key,
          niche: clean(l.niche, 80) || 'General',
          company_name: clean(l.companyName, 160),
          website: clean(l.website, 400),
          email: clean(l.email, 160),
          phone: clean(l.phone, 80),
          rating: clean(l.rating, 60),
          address: clean(l.address, 220),
          services: clean(l.services, 200),
          site_status: clean(l.siteStatus, 80),
          meta_pixel: clean(l.metaPixel, 80),
          google_tag: clean(l.googleTag, 80),
          whatsapp_widget: clean(l.whatsappWidget, 40),
          facebook_url: clean(l.facebookUrl, 400),
          facebook_handle: clean(l.facebookHandle, 120),
          facebook_page_id: clean(l.facebookPageId, 40),
          meta_ad_search_mode: clean(l.metaAdSearchMode, 30) || 'brand_exact',
          priority: clean(l.priority, 40) || 'REVIEW',
          recommended_offer: clean(l.recommendedOffer, 160),
          pitch_note: clean(l.pitchNote, 400),
          meta_ad_library_url: clean(l.metaAdLibraryUrl, 500),
          outreach_status: finalStatus,
          last_contacted_at: finalLastContacted,
          notes: finalNotes,
          discovered_at: existing?.discovered_at || clean(l.discoveredAt, 60) || nowIso,
          updated_at: nowIso
        };
      });

      await supabaseRequest('d3_leads?on_conflict=lead_key', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(rowsToUpsert)
      });

      return res.status(200).json({ success: true, supabaseConfigured: true, synced: rowsToUpsert.length });
    }

    if (action === 'update') {
      if (!supabaseReady) {
        return res.status(200).json({ success: true, supabaseConfigured: false });
      }
      const leadKey = clean(body.leadKey, 250);
      if (!leadKey) {
        return res.status(400).json({ success: false, message: 'Missing leadKey.' });
      }
      const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (typeof body.outreachStatus === 'string') {
        patch.outreach_status = clean(body.outreachStatus, 30) || 'NEW';
        patch.last_contacted_at =
          patch.outreach_status === 'NEW' ? null : clean(body.lastContactedAt, 60) || new Date().toISOString();
      }
      if (typeof body.notes === 'string') {
        patch.notes = clean(body.notes, 1000);
      }
      if (typeof body.email === 'string' && body.email.trim()) {
        patch.email = clean(body.email, 160);
      }
      if (typeof body.phone === 'string' && body.phone.trim()) {
        patch.phone = clean(body.phone, 80);
      }

      await supabaseRequest(`d3_leads?lead_key=eq.${encodeURIComponent(leadKey)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify(patch)
      });

      return res.status(200).json({ success: true, supabaseConfigured: true });
    }

    if (action === 'enrich') {
      const hunterKey = (process.env.HUNTER_API_KEY || '').trim();
      const apolloKey = (process.env.APOLLO_API_KEY || '').trim();
      if (!hunterKey && !apolloKey) {
        return res.status(400).json({
          success: false,
          code: 'ENRICH_API_KEY_MISSING',
          message:
            'Add a free HUNTER_API_KEY (full free API access at hunter.io) or paid APOLLO_API_KEY in Vercel Environment Variables to enrich decision-maker emails.'
        });
      }

      const rawWebsite = clean(body.website, 300);
      const companyName = clean(body.companyName, 160);
      let domain = '';
      if (rawWebsite) {
        try {
          const parsed = new URL(rawWebsite.startsWith('http') ? rawWebsite : `https://${rawWebsite}`);
          domain = parsed.hostname.toLowerCase().replace(/^www\./, '');
        } catch {
          domain = '';
        }
      }

      if (!domain && !companyName) {
        return res.status(400).json({ success: false, message: 'Website domain or company name is required to enrich.' });
      }

      // 1) Prefer Hunter.io if configured (supports full API access on the $0 Free plan!)
      if (hunterKey) {
        if (!domain) {
          return res.status(200).json({
            success: true,
            found: false,
            creditUsed: false,
            message: 'Hunter requires a company website domain to search personal emails (0 credits used).'
          });
        }

        const hunterUrl = `https://api.hunter.io/v2/domain-search?domain=${encodeURIComponent(domain)}&type=personal&limit=5&api_key=${encodeURIComponent(hunterKey)}`;
        const hunterResp = await fetch(hunterUrl);
        const hunterData = (await hunterResp.json()) as {
          data?: {
            emails?: Array<{
              value?: string;
              first_name?: string;
              last_name?: string;
              position?: string;
              seniority?: string;
              linkedin?: string;
              phone_number?: string;
              confidence?: number;
            }>;
          };
          errors?: Array<{ details?: string }>;
        };

        if (!hunterResp.ok) {
          const errMsg = hunterData.errors?.[0]?.details || `Hunter API error (${hunterResp.status})`;
          return res.status(hunterResp.status).json({ success: false, message: errMsg });
        }

        const emails = hunterData.data?.emails || [];
        if (emails.length === 0) {
          return res.status(200).json({
            success: true,
            found: false,
            creditUsed: false,
            message: `No personal employee emails found in Hunter for ${domain} (0 credits used).`
          });
        }

        // Prioritize executive/founder/director/marketing roles, then highest confidence
        const priorityRank = (pos?: string, sen?: string) => {
          const p = `${pos || ''} ${sen || ''}`.toLowerCase();
          if (/(founder|owner|ceo|managing director|director|executive)/.test(p)) return 0;
          if (/(marketing|growth|head|vp|manager|senior)/.test(p)) return 1;
          return 2;
        };
        const sorted = [...emails].sort((a, b) => {
          const rDiff = priorityRank(a.position, a.seniority) - priorityRank(b.position, b.seniority);
          if (rDiff !== 0) return rDiff;
          return (b.confidence || 0) - (a.confidence || 0);
        });
        const best = sorted[0];
        const decisionMakerName = [best.first_name, best.last_name].filter(Boolean).join(' ') || 'Team Member';
        const decisionMakerTitle = best.position || best.seniority || 'Decision Maker';

        return res.status(200).json({
          success: true,
          found: true,
          creditUsed: true,
          provider: 'hunter',
          decisionMakerName,
          decisionMakerTitle,
          personalEmail: best.value || '',
          linkedinUrl: best.linkedin || '',
          directPhone: best.phone_number || ''
        });
      }

      const searchPayload: Record<string, unknown> = {
        page: 1,
        per_page: 5,
        person_titles: [
          'Founder',
          'Co-Founder',
          'Owner',
          'Managing Director',
          'Director',
          'CEO',
          'Marketing Director',
          'Marketing Manager',
          'Head of Marketing',
          'General Manager'
        ]
      };
      if (domain) {
        searchPayload.q_organization_domains = domain;
      } else {
        searchPayload.q_organization_name = companyName;
      }

      const apolloResp = await fetch('https://api.apollo.io/v1/mixed_people/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
          'X-Api-Key': apolloKey
        },
        body: JSON.stringify(searchPayload)
      });

      if (!apolloResp.ok) {
        const errText = await apolloResp.text();
        return res.status(apolloResp.status).json({
          success: false,
          message: `Apollo API error (${apolloResp.status}): ${errText.slice(0, 180)}`
        });
      }

      const apolloData = (await apolloResp.json()) as {
        people?: Array<{
          id?: string;
          first_name?: string;
          last_name?: string;
          name?: string;
          title?: string;
          email?: string;
          linkedin_url?: string;
          phone_numbers?: Array<{ sanitized_number?: string; raw_number?: string }>;
        }>;
      };

      const people = apolloData.people || [];
      const best = people.find((p) => p.email && !p.email.includes('email_not_unlocked')) || people[0];

      if (!best) {
        return res.status(200).json({
          success: true,
          found: false,
          message: 'No decision maker found in Apollo for this domain (0 credits used).'
        });
      }

      let personalEmail = best.email && !best.email.includes('email_not_unlocked') ? best.email : '';
      let linkedinUrl = best.linkedin_url || '';
      let directPhone = best.phone_numbers?.[0]?.sanitized_number || best.phone_numbers?.[0]?.raw_number || '';
      const decisionMakerName = best.name || [best.first_name, best.last_name].filter(Boolean).join(' ');
      const decisionMakerTitle = best.title || 'Decision Maker';

      // If search returned a locked email, unlock via /v1/people/match (uses 1 credit)
      if (!personalEmail && (best.id || (best.first_name && domain))) {
        const matchResp = await fetch('https://api.apollo.io/v1/people/match', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
            'X-Api-Key': apolloKey
          },
          body: JSON.stringify({
            id: best.id,
            first_name: best.first_name,
            last_name: best.last_name,
            domain,
            organization_name: companyName,
            reveal_personal_emails: false
          })
        });
        if (matchResp.ok) {
          const matchData = (await matchResp.json()) as {
            person?: {
              email?: string;
              linkedin_url?: string;
              phone_numbers?: Array<{ sanitized_number?: string; raw_number?: string }>;
            };
          };
          if (matchData.person?.email) personalEmail = matchData.person.email;
          if (matchData.person?.linkedin_url) linkedinUrl = matchData.person.linkedin_url;
          if (!directPhone && matchData.person?.phone_numbers?.[0]) {
            directPhone =
              matchData.person.phone_numbers[0].sanitized_number ||
              matchData.person.phone_numbers[0].raw_number ||
              '';
          }
        }
      }

      return res.status(200).json({
        success: true,
        found: true,
        creditUsed: Boolean(personalEmail),
        decisionMakerName,
        decisionMakerTitle,
        personalEmail,
        linkedinUrl,
        directPhone
      });
    }

    if (action === 'clear') {
      if (!supabaseReady) {
        return res.status(200).json({ success: true, supabaseConfigured: false });
      }
      await supabaseRequest('d3_leads?lead_key=neq.__none__', {
        method: 'DELETE',
        headers: { Prefer: 'return=minimal' }
      });
      return res.status(200).json({ success: true, supabaseConfigured: true });
    }

    if (action === 'discover') {
      const niche = clean(body.niche, 100);
      const location = clean(body.location, 100);
      const limit = Math.min(Math.max(1, Number(body.limit) || 15), 20);
      const query = [niche, location].filter(Boolean).join(' ').trim();

      if (!query) {
        return res.status(400).json({ success: false, message: 'Please enter a niche and location.' });
      }

      const discovered = await discoverViaGooglePlaces(niche, location, country, limit);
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
