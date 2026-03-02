import crypto from 'crypto';
import { env } from '../config/env';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const TAG_LENGTH = 16;

/**
 * Encrypt a string (e.g., Spotify tokens)
 */
export function encrypt(text: string): string {
  const key = Buffer.from(env.ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32));
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const tag = cipher.getAuthTag();

  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypt a string
 */
export function decrypt(encryptedText: string): string {
  const key = Buffer.from(env.ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32));
  const parts = encryptedText.split(':');
  if (parts.length !== 3) throw new Error('Invalid encrypted text format');

  const iv = Buffer.from(parts[0], 'hex');
  const tag = Buffer.from(parts[1], 'hex');
  const encrypted = parts[2];

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

/**
 * Generate a URL-safe username from display name
 */
export function generateUsername(displayName: string): string {
  const base = displayName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 15);
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base}_${suffix}`;
}

/**
 * Sanitize user input (basic XSS prevention)
 */
export function sanitize(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Clamp a number between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Calculate weighted average
 */
export function weightedAverage(values: number[], weights: number[]): number {
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  if (totalWeight === 0) return 0;
  const weightedSum = values.reduce((sum, v, i) => sum + v * weights[i], 0);
  return weightedSum / totalWeight;
}

/**
 * Sleep helper for async operations
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Basic content moderation — flag obviously bad words
 */
const FLAGGED_PATTERNS = [
  /\b(slur1|slur2)\b/gi, // Add actual slur patterns here in production
];

export function containsFlaggedContent(text: string): boolean {
  return FLAGGED_PATTERNS.some((p) => p.test(text));
}

/**
 * Allowed emoji reactions
 */
export const ALLOWED_EMOJIS = ['🔥', '💀', '😭', '🤝', '💅', '🗑️'] as const;

/**
 * Allowed moods for reviews
 */
export const ALLOWED_MOODS = [
  'ascended',
  'emotionally destroyed',
  'in my villain era',
  'crying in the club',
  'main character energy',
  'unhinged',
  'cozy',
  'nostalgic',
  'aggressive',
  'existential',
] as const;
