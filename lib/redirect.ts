/** Only a path on this site may follow a sign-in, so a crafted link cannot send people elsewhere. */
export function safeNext(value: unknown, fallback = "/account") {
  // Backslashes and control characters are refused because browsers rewrite them into "//".
  return typeof value === "string" && /^\/($|[^/])/.test(value) && !/[\\\u0000-\u001f]/.test(value) ? value : fallback;
}
