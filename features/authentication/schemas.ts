import { z } from "zod";
import { normalisePhone } from "@/lib/utilities/phone";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));
const password = z.string().min(10, "Use at least 10 characters").max(72, "Use at most 72 characters")
  .regex(/[A-Za-z]/, "Include a letter").regex(/\d/, "Include a number");

export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password").max(72) });
export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  phone: z.string().transform((v, ctx) => {
    const phone = normalisePhone(v);
    if (!phone) ctx.addIssue({ code: "custom", message: "Enter an active phone number, e.g. 024 123 4567" });
    return phone ?? "";
  }),
  email,
  password,
});
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

export type FormState = { message?: string; ok?: boolean; errors?: Record<string, string[] | undefined>; values?: Record<string, string> };
