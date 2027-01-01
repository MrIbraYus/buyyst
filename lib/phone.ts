import { z } from "zod";

/** Accepts the way Ghanaians write numbers (024 083 2129) and stores the international form. */
export function normalisePhone(value: string) {
  const digits = value.replace(/[\s()-]/g, "");
  if (/^0\d{9}$/.test(digits)) return `+233${digits.slice(1)}`;
  if (/^233\d{9}$/.test(digits)) return `+${digits}`;
  return digits;
}

export const phone = z.string().transform(normalisePhone).pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, "Enter a phone number such as 024 123 4567"));
export const optionalPhone = z.union([z.string().trim().length(0).transform(() => null), phone, z.null()]);
