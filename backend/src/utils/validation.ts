/**
 * Shared backend validators for BuildTrack Pakistan REST endpoints & DTOs.
 */

export function isValidPhone(value?: string | null): boolean {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  if (!/^(?:\+?92|0)[\d\s\-()]+$/.test(trimmed)) return false;

  const digits = trimmed.replace(/\D/g, '');

  if (digits.startsWith('923')) {
    return digits.length === 12;
  }
  if (digits.startsWith('92')) {
    return digits.length >= 11 && digits.length <= 12;
  }
  if (digits.startsWith('03')) {
    return digits.length === 11;
  }
  if (digits.startsWith('0')) {
    return digits.length >= 10 && digits.length <= 11;
  }

  return false;
}

export function isValidEmail(value?: string | null): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
}

export function isValidNtn(value?: string | null): boolean {
  const trimmed = String(value || '').trim();
  if (!/^[\d-]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}
