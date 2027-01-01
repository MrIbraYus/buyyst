import "server-only";
import { cookies } from "next/headers";
import { requireFirebase } from "./firebase";

const NAME = "__session";
const DAYS = 5;

export async function startSession(idToken: string) {
  const maxAge = DAYS * 24 * 60 * 60;
  const value = await requireFirebase().auth.createSessionCookie(idToken, { expiresIn: maxAge * 1000 });
  (await cookies()).set(NAME, value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge });
}

export async function endSession() {
  (await cookies()).delete(NAME);
}

export const sessionCookie = async () => (await cookies()).get(NAME)?.value;
