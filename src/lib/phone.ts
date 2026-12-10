/**
 * Kenyan mobile numbers: Safaricom/Airtel/Telkom use 07xx and 01xx. Accepts 07…, 01…, 7…, 254… or
 * +254…, with spaces, dashes or brackets. Returns the number as +2547XXXXXXXX, or null if it isn't one.
 */
export function normalizeKenyanPhone(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, '');
  const m = digits.match(/^(?:\+?254|0)?([17]\d{8})$/);
  if (!m) return null;
  // Reject obvious junk like 0700000000 or 0712345678.
  const rest = m[1].slice(1);
  if (/^(\d)\1{7}$/.test(rest) || rest === '12345678') return null;
  return `+254${m[1]}`;
}

export const PHONE_ERROR = 'Enter a valid Kenyan number, e.g. 0712 345 678';
