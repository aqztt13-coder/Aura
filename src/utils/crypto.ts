export interface StoredAdminCredential {
  version: 2;
  algorithm: 'PBKDF2-SHA256';
  iterations: number;
  saltHex: string;
  hashHex: string;
}

export interface LockoutState {
  failedAttempts: number;
  lockedUntil: number | null;
}

export interface AdminSessionToken {
  token: string;
  createdAt: number;
  lastActivityAt: number;
}

export const PBKDF2_ITERATIONS = 100_000;
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
export const SESSION_INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes
export const MIN_PASSCODE_LENGTH = 6;
export const MAX_PASSCODE_LENGTH = 64;

const WEAK_PASSCODES = new Set([
  '123456',
  '1234567',
  '12345678',
  '000000',
  '111111',
  '222222',
  '333333',
  '444444',
  '555555',
  '666666',
  '777777',
  '888888',
  '999999',
  '654321',
  'admin1',
  'admin123',
  'password',
  'qwerty',
]);

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    return new Uint8Array(0);
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function generateRandomHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export function validatePasscodeStrength(passcode: string): string | null {
  const trimmed = passcode.trim();
  if (trimmed.length < MIN_PASSCODE_LENGTH) {
    return `يجب أن يتكون رمز الدخول من ${MIN_PASSCODE_LENGTH} أحرف أو أرقام على الأقل.`;
  }
  if (trimmed.length > MAX_PASSCODE_LENGTH) {
    return `الحد الأقصى لرمز الدخول هو ${MAX_PASSCODE_LENGTH} حرفاً.`;
  }
  if (WEAK_PASSCODES.has(trimmed.toLowerCase())) {
    return 'هذا الرمز ضعيف وشائع جداً. يرجى اختيار رمز أقوى وأكثر خصوصية.';
  }
  if (/^(.)\1+$/.test(trimmed)) {
    return 'لا يمكن استخدام نفس الحرف أو الرقم بشكل متكرر.';
  }
  return null;
}

async function derivePbkdf2Hex(
  passcode: string,
  saltBytes: Uint8Array,
  iterations: number
): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(passcode.trim()),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const saltBuffer = new ArrayBuffer(saltBytes.byteLength);
  new Uint8Array(saltBuffer).set(saltBytes);

  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return bytesToHex(new Uint8Array(derivedBits));
}

export async function hashPasscode(passcode: string): Promise<StoredAdminCredential> {
  const saltBytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(saltBytes);
  const hashHex = await derivePbkdf2Hex(passcode, saltBytes, PBKDF2_ITERATIONS);

  return {
    version: 2,
    algorithm: 'PBKDF2-SHA256',
    iterations: PBKDF2_ITERATIONS,
    saltHex: bytesToHex(saltBytes),
    hashHex,
  };
}

export async function verifyPasscode(
  passcode: string,
  credential: StoredAdminCredential | null
): Promise<boolean> {
  if (
    !credential ||
    credential.version !== 2 ||
    credential.algorithm !== 'PBKDF2-SHA256' ||
    !credential.saltHex ||
    !credential.hashHex
  ) {
    return false;
  }

  const saltBytes = hexToBytes(credential.saltHex);
  if (saltBytes.length < 16) return false;

  const iterations = Math.max(PBKDF2_ITERATIONS, Math.min(credential.iterations, 600_000));
  const candidateHex = await derivePbkdf2Hex(passcode, saltBytes, iterations);
  return constantTimeEqualHex(candidateHex, credential.hashHex);
}

export function getRemainingLockoutMs(state: LockoutState, now = Date.now()): number {
  if (!state.lockedUntil) return 0;
  return Math.max(0, state.lockedUntil - now);
}

export function recordFailedLoginAttempt(
  current: LockoutState,
  now = Date.now()
): LockoutState {
  // If an existing lockout has expired, reset counter first
  const baseFailures =
    current.lockedUntil && now >= current.lockedUntil ? 0 : current.failedAttempts;
  const nextFailures = baseFailures + 1;

  if (nextFailures >= MAX_FAILED_ATTEMPTS) {
    return {
      failedAttempts: nextFailures,
      lockedUntil: now + LOCKOUT_DURATION_MS,
    };
  }

  return {
    failedAttempts: nextFailures,
    lockedUntil: null,
  };
}

export function clearLockoutState(): LockoutState {
  return { failedAttempts: 0, lockedUntil: null };
}

export function formatCountdownMMSS(remainingMs: number): string {
  const totalSeconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function createAdminSession(now = Date.now()): AdminSessionToken {
  return {
    token: generateRandomHex(32),
    createdAt: now,
    lastActivityAt: now,
  };
}

export function isAdminSessionValid(
  session: AdminSessionToken | null,
  now = Date.now()
): boolean {
  if (!session || typeof session.token !== 'string' || session.token.length < 32) {
    return false;
  }
  if (typeof session.lastActivityAt !== 'number' || !Number.isFinite(session.lastActivityAt)) {
    return false;
  }
  return now - session.lastActivityAt < SESSION_INACTIVITY_TIMEOUT_MS;
}

export function touchAdminSession(
  session: AdminSessionToken,
  now = Date.now()
): AdminSessionToken {
  return {
    ...session,
    lastActivityAt: now,
  };
}
