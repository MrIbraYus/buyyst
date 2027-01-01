import "server-only";
import { firebaseEnv, siteUrl } from "./env";

// Firebase Authentication over its REST interface, so that no Firebase code is sent to the browser.
export type IdentityResult<T> = { ok: true; data: T } | { ok: false; code: string };

async function call<T>(method: string, body: object): Promise<IdentityResult<T>> {
  const env = firebaseEnv();
  if (!env) return { ok: false, code: "NOT_CONFIGURED" };
  try {
    const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:${method}?key=${env.apiKey}`, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(15_000),
      headers: { "content-type": "application/json" }, body: JSON.stringify(body),
    });
    const json = await response.json();
    // Messages look like "WEAK_PASSWORD : Password should be at least 6 characters".
    return response.ok ? { ok: true, data: json as T } : { ok: false, code: String(json.error?.message ?? "UNKNOWN").split(" ")[0] };
  } catch {
    return { ok: false, code: "UNREACHABLE" };
  }
}

type Token = { idToken: string; localId: string };
export const signUp = (email: string, password: string) => call<Token>("signUp", { email, password, returnSecureToken: true });
export const signIn = (email: string, password: string) => call<Token>("signInWithPassword", { email, password, returnSecureToken: true });

const continueUrl = () => `${siteUrl()}/login`;
export const sendPasswordReset = (email: string) => call("sendOobCode", { requestType: "PASSWORD_RESET", email, continueUrl: continueUrl() });
export const sendEmailChange = (idToken: string, newEmail: string) => call("sendOobCode", { requestType: "VERIFY_AND_CHANGE_EMAIL", idToken, newEmail, continueUrl: continueUrl() });
