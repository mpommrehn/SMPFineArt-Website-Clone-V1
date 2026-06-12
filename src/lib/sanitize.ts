/**
 * Input sanitization utilities to prevent XSS and injection attacks.
 * EVERY value that touches the database must pass through one of these.
 */

/**
 * Escape HTML special characters to prevent XSS.
 * Converts &, <, >, ", ' to their HTML entity equivalents.
 */
export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Validate and sanitize an email address.
 * Returns null if invalid.
 */
export function sanitizeEmail(email: string): string | null {
  if (!email || typeof email !== 'string') return null;
  const trimmed = email.trim().toLowerCase();
  // RFC 5322 simplified validation
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  if (!emailRegex.test(trimmed)) return null;
  if (trimmed.length > 254) return null; // RFC 5321 max
  return trimmed;
}

/**
 * Sanitize a text string: trim, enforce max length, strip null bytes.
 */
export function sanitizeText(text: string, maxLength: number = 1000): string {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/\0/g, '')           // strip null bytes
    .replace(/<[^>]*>/g, '')      // strip HTML tags
    .replace(/[<>]/g, '')         // strip any remaining angle brackets
    .trim()
    .slice(0, maxLength);
}

/**
 * Validate that a string only contains safe characters for slugs.
 */
export function sanitizeSlug(slug: string): string | null {
  if (!slug || typeof slug !== 'string') return null;
  const cleaned = slug.trim().toLowerCase();
  // Only allow lowercase letters, numbers, and hyphens
  if (!/^[a-z0-9][a-z0-9-]{0,98}[a-z0-9]$/.test(cleaned) && !/^[a-z0-9]$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

/**
 * Validate an image URL. Only allows:
 * - Relative paths starting with / (local images)
 * - HTTPS URLs (S3, CDN, etc.)
 * Rejects javascript:, data:, ftp:, and anything else dangerous.
 */
export function sanitizeImageUrl(url: string): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (trimmed.length > 2048) return null; // URL length sanity cap

  // Allow relative paths (e.g., /artwork/image.jpg)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    // Block path traversal attempts
    if (trimmed.includes('..') || trimmed.includes('\0')) return null;
    return trimmed;
  }

  // Allow only HTTPS URLs
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return trimmed;
  } catch {
    return null;
  }
}

/**
 * Coerce a value to boolean safely. Returns the default if not a boolean.
 */
export function sanitizeBoolean(value: unknown, defaultValue: boolean): boolean {
  if (typeof value === 'boolean') return value;
  return defaultValue;
}

/**
 * Validate a year string (4 digits only, reasonable range).
 */
export function sanitizeYear(year: string): string | null {
  if (!year || typeof year !== 'string') return null;
  const trimmed = year.trim();
  if (!/^\d{4}$/.test(trimmed)) return null;
  const num = parseInt(trimmed, 10);
  if (num < 1800 || num > 2100) return null;
  return trimmed;
}

/**
 * Validate a CUID-style ID (alphanumeric, reasonable length).
 */
export function sanitizeId(id: string): string | null {
  if (!id || typeof id !== 'string') return null;
  const trimmed = id.trim();
  // CUIDs are 25 chars, but seed IDs can be longer (e.g., "seed-girl-in-white-dress")
  if (trimmed.length > 100) return null;
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}

/**
 * Validate page content JSON: must be a parseable JSON object, capped at max size.
 * Returns the validated JSON string or null.
 */
export function sanitizeJsonContent(content: string, maxSize: number = 50000): string | null {
  if (!content || typeof content !== 'string') return null;
  if (content.length > maxSize) return null;
  try {
    const parsed = JSON.parse(content);
    // Must be a plain object, not an array or primitive
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null;
    // Re-serialize to strip any weird whitespace/formatting tricks
    return JSON.stringify(parsed);
  } catch {
    return null;
  }
}

/**
 * Validate a price string (digits, dots, commas only — or "upon request" etc.)
 */
export function sanitizePrice(price: string): string | null {
  if (!price || typeof price !== 'string') return null;
  const trimmed = price.trim().slice(0, 50);
  // Allow numeric prices, "upon request", "NFS", etc.
  if (!/^[\w\s$€£.,/()\-]+$/.test(trimmed)) return null;
  return trimmed;
}

/**
 * Validate dimensions string (e.g., '16x20"', '24 x 30 inches')
 */
export function sanitizeDimensions(dim: string): string | null {
  if (!dim || typeof dim !== 'string') return null;
  const trimmed = dim.trim().slice(0, 50);
  if (!/^[\w\s"'x×.,/()\-]+$/.test(trimmed)) return null;
  return trimmed;
}
