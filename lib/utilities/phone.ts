/** Normalises Ghanaian local numbers (0XXXXXXXXX) and international input to E.164. */
export function normalisePhone(input: string): string | null {
  const compact = input.replace(/[\s().-]/g, "");
  if (/^0[235]\d{8}$/.test(compact)) return `+233${compact.slice(1)}`;
  if (/^\+233\d*$/.test(compact)) return /^\+233[235]\d{8}$/.test(compact) ? compact : null;
  return /^\+[1-9]\d{7,14}$/.test(compact) ? compact : null;
}
