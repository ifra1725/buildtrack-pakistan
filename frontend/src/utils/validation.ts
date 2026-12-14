/**
 * Shared frontend input sanitizers and field validators for BuildTrack Pakistan.
 */

export function sanitizePhoneInput(value: string): string {
  // Strip letters and invalid punctuation while preserving +, digits, spaces, hyphens, and parentheses.
  const cleaned = value.replace(/[^0-9+\-\s()]/g, '');
  // Keep '+' only if it appears at index 0
  return cleaned.replace(/(?!^)\+/g, '').slice(0, 20);
}

export function sanitizeNtnInput(value: string): string {
  return value.replace(/[^0-9-]/g, '').slice(0, 20);
}

export function isValidPhone(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (!/^\+?[\d\s\-()]+$/.test(trimmed)) return false;

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return false;

  // Pakistan international (+92 / 92) should be 11-13 digits (e.g. +92-300-1234567 = 12, +92-51-2845380 = 11)
  if (trimmed.startsWith('+92') || digits.startsWith('92')) {
    return digits.length >= 11 && digits.length <= 13;
  }
  // Pakistan local (03xx... or 051...) should be 10-11 digits
  if (digits.startsWith('0')) {
    return digits.length >= 10 && digits.length <= 11;
  }

  return true;
}

export function hasMinLetters(value: string, minLetters = 2): boolean {
  const letters = value.match(/[a-zA-Z]/g);
  return (letters?.length ?? 0) >= minLetters;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function isValidNtn(value: string): boolean {
  const trimmed = value.trim();
  if (!/^[\d-]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}
