/** Accept only same-site paths, to prevent open redirects. */
export function safeNext(value: unknown, fallback = "/account"): string {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  if (value.startsWith("//") || /[\\\u0000-\u001f]/.test(value)) return fallback;
  return value;
}

export const PROTECTED_PREFIXES = ["/account", "/checkout", "/admin", "/super-admin"];
export const isProtectedPath = (path: string) => PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
