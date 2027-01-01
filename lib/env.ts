/** null until every Firebase setting is present, so the site can run (empty) before then. */
export function firebaseEnv() {
  const { FIREBASE_PROJECT_ID: projectId, FIREBASE_CLIENT_EMAIL: clientEmail, FIREBASE_PRIVATE_KEY: key, NEXT_PUBLIC_FIREBASE_API_KEY: apiKey } = process.env;
  // Environment files keep the key on one line, with its line breaks written as \n.
  return projectId && clientEmail && key && apiKey ? { projectId, clientEmail, privateKey: key.replace(/\\n/g, "\n"), apiKey } : null;
}

/** The shop's own address: used in links sent to Paystack and Firebase, and in what search engines are told. */
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://buyyst.online" : "http://localhost:3000")).replace(/\/$/, "");
