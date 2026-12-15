/**
 * Shared frontend input sanitizers and field validators for BuildTrack Pakistan.
 */

export function sanitizePhoneInput(value: string): string {
  // Strip letters and invalid punctuation while preserving +, digits, spaces, hyphens, and parentheses.
  const cleaned = value.replace(/[^0-9+\-\s()]/g, '');
  // Keep '+' only if it appears at index 0, and cap to Pakistani formatted length (16 chars)
  return cleaned.replace(/(?!^)\+/g, '').slice(0, 16);
}

export function sanitizeNtnInput(value: string): string {
  return value.replace(/[^0-9-]/g, '').slice(0, 20);
}

export function isValidPhone(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (!/^(?:\+?92|0)[\d\s\-()]+$/.test(trimmed)) return false;

  const digits = trimmed.replace(/\D/g, '');

  // Pakistani mobile with +92 / 92: +92-3XX-XXXXXXX => exact 12 digits
  if (digits.startsWith('923')) {
    return digits.length === 12;
  }
  // Pakistani landline with +92 / 92: e.g. +92-42-35761200 => 11-12 digits
  if (digits.startsWith('92')) {
    return digits.length >= 11 && digits.length <= 12;
  }
  // Pakistani local mobile: 03XX-XXXXXXX => exact 11 digits
  if (digits.startsWith('03')) {
    return digits.length === 11;
  }
  // Pakistani local landline: e.g. 051-2845380 => 10-11 digits
  if (digits.startsWith('0')) {
    return digits.length >= 10 && digits.length <= 11;
  }

  return false;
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
