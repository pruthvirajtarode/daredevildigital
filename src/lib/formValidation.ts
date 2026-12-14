export function sanitizePhoneInput(raw: string): string {
  return raw.replace(/[^0-9+\-\s()]/g, '');
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

const KNOWN_EMAIL_DOMAINS = [
  'gmail.com',
  'hotmail.com',
  'outlook.com',
  'yahoo.com',
  'yahoo.com.sg',
  'icloud.com',
  'live.com',
  'me.com',
  'protonmail.com',
  'proton.me',
  'msn.com',
];

const BLOCKED_FAKE_DOMAINS = new Set([
  'test.com',
  'example.com',
  'fake.com',
  'asdf.com',
  'abc.com',
  'mailinator.com',
  'tempmail.com',
  'yopmail.com',
  'guerrillamail.com',
  '10minutemail.com',
]);

const COMMON_TYPO_DOMAINS: Record<string, string> = {
  'hmoial.com': 'hotmail.com or gmail.com',
  'hmial.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'hotamil.com': 'hotmail.com',
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'outlok.com': 'outlook.com',
  'yaho.com': 'yahoo.com',
  'iclud.com': 'icloud.com',
};

const TYPO_TLDS = new Set(['con', 'coom', 'cmo', 'ocm', 'om', 'cm', 'gamil', 'gnail']);

export function validatePersonName(value: string, label = 'Name', minLength = 2): string | null {
  const trimmed = value.trim();
  if (!trimmed) return `Please enter your ${label.toLowerCase()}.`;
  if (!/^[a-zA-Z\s'.-]+$/.test(trimmed)) {
    return `${label} should only contain letters and spaces.`;
  }
  if (trimmed.length < minLength) {
    return `${label} must be at least ${minLength} characters.`;
  }
  const lettersOnly = trimmed.replace(/[^a-zA-Z]/g, '').toLowerCase();
  if (lettersOnly.length >= 3 && /^([a-z])\1+$/.test(lettersOnly)) {
    return `Please enter your real ${label.toLowerCase()}.`;
  }
  return null;
}

export function validateBusinessName(value: string, label = 'Business name'): string | null {
  const trimmed = value.trim();
  if (!trimmed) return `Please enter your ${label.toLowerCase()}.`;
  const letterCount = (trimmed.match(/[a-zA-Z]/g) || []).length;
  if (trimmed.length < 3 || letterCount < 2) {
    return `${label} must be at least 3 characters (with letters).`;
  }
  return null;
}

export function validatePhoneNumber(value: string, label = 'Phone number'): string | null {
  const trimmed = value.trim();
  if (!trimmed) return `Please enter your ${label.toLowerCase()}.`;
  if (!/^[0-9+\-\s()]+$/.test(trimmed)) {
    return `${label} can only contain numbers and +, -, spaces.`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    return `Please enter a valid ${label.toLowerCase()} (8 to 15 digits, e.g. +65 8123 4567).`;
  }
  if (/^(\d)\1+$/.test(digits) || digits === '12345678' || digits === '123456789' || digits === '1234567890') {
    return `Please enter a real ${label.toLowerCase()}.`;
  }
  return null;
}

export function validateOptionalUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (['n/a', 'na', 'none', 'no', '-'].includes(lower)) return null;
  const domainRegex = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,24}(\/[^\s]*)?$/;
  if (!domainRegex.test(trimmed)) {
    return 'Please enter a valid website URL (e.g. youragency.com) or leave blank.';
  }
  return null;
}

export function validateEmailAddress(value: string): string | null {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return 'Please enter your email address.';
  if (trimmed.includes('..') || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,24}$/.test(trimmed)) {
    return 'Please enter a valid email address (e.g. you@youragency.com).';
  }

  const [, domain] = trimmed.split('@');
  if (!domain || domain.startsWith('-') || domain.endsWith('-') || domain.startsWith('.')) {
    return 'Please enter a valid email domain.';
  }

  const parts = domain.split('.');
  const tld = parts[parts.length - 1];
  if (TYPO_TLDS.has(tld)) {
    return `Please check the email ending ".${tld}" (did you mean ".com"?).`;
  }

  if (BLOCKED_FAKE_DOMAINS.has(domain)) {
    return 'Please use your real business or personal email address.';
  }

  if (COMMON_TYPO_DOMAINS[domain]) {
    return `Did you mean "${COMMON_TYPO_DOMAINS[domain]}"? Please check your email spelling.`;
  }

  // Catch common misspelled consumer domains (e.g. hmoial.com, gmial.com, hotmal.com, outlok.com)
  if (!KNOWN_EMAIL_DOMAINS.includes(domain)) {
    for (const known of KNOWN_EMAIL_DOMAINS) {
      const dist = levenshtein(domain, known);
      if (dist > 0 && dist <= 2) {
        return `Did you mean "${known}"? Please check your email spelling.`;
      }
      // Also check base name before .com for transpositions like hmoial.com vs gmail.com / hotmail.com
      const domainBase = parts[0];
      const knownBase = known.split('.')[0];
      if (
        parts.length === 2 &&
        tld === 'com' &&
        known.endsWith('.com') &&
        levenshtein(domainBase, knownBase) <= 2 &&
        domainBase.length >= 4
      ) {
        return `Did you mean "${known}"? Please check your email spelling.`;
      }
    }
  }

  return null;
}
