/**
 * Shared backend validators for BuildTrack Pakistan REST endpoints & DTOs.
 */

export function isValidPhone(value?: string | null): boolean {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  if (!/^\+?[\d\s\-()]+$/.test(trimmed)) return false;

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return false;

  if (trimmed.startsWith('+92') || digits.startsWith('92')) {
    return digits.length >= 11 && digits.length <= 13;
  }
  if (digits.startsWith('0')) {
    return digits.length >= 10 && digits.length <= 11;
  }

  return true;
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
