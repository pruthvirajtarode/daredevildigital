export function sanitizePhoneInput(raw: string): string {
  return raw.replace(/[^0-9+\-\s()]/g, '');
}

export function validatePersonName(value: string, label = 'Name', minLength = 2): string | null {
  const trimmed = value.trim();
  if (!trimmed) return `Please enter your ${label.toLowerCase()}.`;
  if (!/^[a-zA-Z\s'.-]+$/.test(trimmed)) {
    return `${label} should only contain letters and spaces.`;
  }
  if (trimmed.length < minLength) {
    return `${label} must be at least ${minLength} characters.`;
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
  return null;
}

export function validateOptionalUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (['n/a', 'na', 'none', 'no', '-'].includes(lower)) return null;
  const domainRegex = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?$/;
  if (!domainRegex.test(trimmed)) {
    return 'Please enter a valid website URL (e.g. youragency.com) or leave blank.';
  }
  return null;
}

export function validateEmailAddress(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Please enter your email address.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return 'Please enter a valid email address (e.g. you@youragency.com).';
  }
  return null;
}
