/** A guide for the person typing. The only rule enforced is the minimum length in the schema. */
export function passwordStrength(password: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  if (!password) return { score: 0, label: "" };
  if (password.length < 8) return { score: 1, label: "Too short" };
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((k) => k.test(password)).length;
  // Repeating a few characters adds length but no strength.
  if (new Set(password).size < 5) return { score: 1, label: "Weak" };
  const points = kinds + (password.length >= 12 ? 1 : 0) + (password.length >= 16 ? 1 : 0);
  return points >= 4 ? { score: 4, label: "Strong" } : points === 3 ? { score: 3, label: "Good" } : points === 2 ? { score: 2, label: "Fair" } : { score: 1, label: "Weak" };
}
