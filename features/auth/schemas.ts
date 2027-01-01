import { z } from "zod";
import { phone } from "@/lib/phone";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));

export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password") });
export const registerSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(120),
  phone,
  email,
  password: z.string().min(8, "Use at least 8 characters").max(72, "Use 72 characters or fewer"),
  confirm_password: z.string().min(1, "Type your password again"),
}).refine((v) => v.password === v.confirm_password, { path: ["confirm_password"], message: "The passwords do not match" });
export const emailSchema = z.object({ email });
