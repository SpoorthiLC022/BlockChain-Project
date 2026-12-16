/**
 * Cryptographically secure utility functions.
 * 
 * Replaces the insecure Math.random()-based nonce and ID generation
 * in authService.js with proper crypto API calls.
 */

/**
 * Generates a cryptographically secure random nonce string.
 * Returns a 6-digit numeric string (matching the existing nonce format used in authService).
 * 
 * @returns {string} A random 6-digit numeric nonce
 */
export function generateSecureNonce() {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  // Map to a 6-digit range: 100000–999999 (same format as the original Math.random() nonce)
  const nonce = 100000 + (array[0] % 900000);
  return nonce.toString();
}

/**
 * Generates a cryptographically secure unique ID.
 * Uses crypto.randomUUID() when available, falls back to a 
 * crypto.getRandomValues()-based implementation.
 * 
 * @returns {string} A unique identifier string
 */
export function generateUUID() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  // Fallback: generate a UUID v4 using getRandomValues
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  // Set version (4) and variant (RFC 4122) bits
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
