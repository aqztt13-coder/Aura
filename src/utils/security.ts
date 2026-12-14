export const MAX_IMAGE_UPLOAD_BYTES = 2 * 1024 * 1024; // 2MB

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Safe JSON parser that blocks prototype pollution keys (__proto__, constructor, prototype)
 * and safely returns null on malformed JSON.
 */
export function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw, (key, value) => {
      if (DANGEROUS_KEYS.has(key)) {
        return undefined;
      }
      return value;
    });
  } catch {
    return null;
  }
}

/**
 * Strips control characters and HTML angle brackets, trims, and enforces strict max length.
 */
export function sanitizePlainText(input: string, maxLength: number): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Sanitizes live input values without trimming trailing spaces mid-typing.
 */
export function sanitizeLiveInput(input: string, maxLength: number): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .slice(0, maxLength);
}

export function sanitizePromoCodeInput(input: string): string {
  return input
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .toUpperCase()
    .slice(0, 24);
}

export function sanitizeHexColor(input: string): string | undefined {
  const trimmed = input.trim();
  if (!trimmed) return undefined;
  return /^#[0-9A-Fa-f]{6}$/.test(trimmed) ? trimmed : undefined;
}

export function sanitizeDigitsOnly(input: string, maxLength = 15): string {
  return input.replace(/[^\d]/g, '').slice(0, maxLength);
}

/**
 * Normalizes category/brand/banner slug identifiers safely.
 */
export function sanitizeSlugId(input: string, maxLength = 40): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLength);
}

/**
 * Validates optional external HTTPS links (e.g., social media URLs).
 * Blocks javascript:, data:, http:, and malformed URLs.
 */
export function sanitizeSafeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

/**
 * Validates user-entered external or local image URLs.
 * Blocks javascript:, vbscript:, data:image/svg+xml, and SVG URLs to prevent XSS.
 */
export function validateUserImageUrl(rawUrl: string): { valid: boolean; sanitized?: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'يرجى إدخال رابط الصورة.' };
  }
  if (trimmed.length > 2048) {
    return { valid: false, error: 'رابط الصورة طويل جداً.' };
  }

  // Allow relative app raster paths only (no traversal, no SVG)
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('..') || /\.svg(\?|#|$)/i.test(trimmed)) {
      return { valid: false, error: 'مسار الصورة غير مسموح به.' };
    }
    return { valid: true, sanitized: trimmed };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'صيغة رابط الصورة غير صحيحة.' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, error: 'يُسمح فقط بروابط الصور الآمنة (HTTPS).' };
  }

  if (/\.svg(\?|#|$)/i.test(parsed.pathname)) {
    return { valid: false, error: 'ملفات SVG غير مسموح بها لأسباب أمنية.' };
  }

  return { valid: true, sanitized: parsed.toString() };
}

/**
 * Validates any persisted/rendered image source before passing it to <img src>.
 * Allows trusted local app assets, safe HTTPS raster URLs, base64 raster uploads,
 * and internal app-generated static studio SVG URIs (without scripts/event handlers).
 */
export function isSafeRenderableImageSrc(src: string): boolean {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed || trimmed.length > 3 * 1024 * 1024) return false;

  if (trimmed.startsWith('/src/assets/images/') && !trimmed.includes('..')) {
    return true;
  }

  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return true;
  }

  // Built-in studio art SVG data URIs must never contain script tags or event handlers
  if (trimmed.startsWith('data:image/svg+xml;utf8,')) {
    const decoded = decodeURIComponent(trimmed.slice('data:image/svg+xml;utf8,'.length));
    const lower = decoded.toLowerCase();
    if (
      lower.includes('<script') ||
      lower.includes('javascript:') ||
      /\bon[a-z]+\s*=/.test(lower) ||
      lower.includes('<foreignobject')
    ) {
      return false;
    }
    return true;
  }

  const externalCheck = validateUserImageUrl(trimmed);
  return externalCheck.valid;
}

/**
 * Inspects binary magic bytes to confirm the file is genuinely JPEG, PNG, or WEBP.
 */
export function hasValidRasterMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;

  if (mimeType === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mimeType === 'image/webp') {
    // "RIFF" .... "WEBP"
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return false;
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export async function validateUploadedImageFile(file: File): Promise<FileValidationResult> {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: 'نوع الملف غير مدعوم. يُسمح فقط بصور JPG أو PNG أو WEBP (ومنع ملفات SVG).',
    };
  }

  if (/\.svg$/i.test(file.name)) {
    return {
      valid: false,
      error: 'ملفات SVG غير مسموح برفعها لأسباب أمنية.',
    };
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return {
      valid: false,
      error: 'حجم الصورة يتجاوز الحد المسموح به (2 ميجابايت كحد أقصى).',
    };
  }

  try {
    const headerSlice = file.slice(0, 16);
    const buffer = await headerSlice.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (!hasValidRasterMagicBytes(bytes, file.type)) {
      return {
        valid: false,
        error: 'محتوى الملف لا يطابق صيغة صورة صالحة.',
      };
    }
  } catch {
    return {
      valid: false,
      error: 'تعذر التحقق من ملف الصورة. يرجى اختيار صورة أخرى.',
    };
  }

  return { valid: true };
}
