// Prepares a Firebase project for Buyyst. Safe to run again.
//   npm run setup                                  locks the database and adds the launch banners
//   npm run setup -- --super-admin you@example.com also makes that account the Super Admin
import { readFileSync } from "node:fs";
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getSecurityRules } from "firebase-admin/security-rules";

const { FIREBASE_PROJECT_ID: projectId, FIREBASE_CLIENT_EMAIL: clientEmail, FIREBASE_PRIVATE_KEY: key } = process.env;
if (!projectId || !clientEmail || !key) {
  console.error("Add FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY to .env.local first.");
  process.exit(1);
}
initializeApp({ credential: cert({ projectId, clientEmail, privateKey: key.replace(/\\n/g, "\n") }), projectId });
const db = getFirestore();

try {
  await getSecurityRules().releaseFirestoreRulesetFromSource(readFileSync(new URL("../firestore.rules", import.meta.url), "utf8"));
  console.log("Security rules: browsers cannot read or write the database.");
} catch (error) {
  console.warn(`Could not publish the security rules (${error.message}). Paste firestore.rules into Firestore > Rules in the console.`);
}

const BANNERS = [
  ["A fresh feel for home. Shop home", "home"], ["Level up your setup. Shop gaming", "gaming"], ["Your daily glow. Shop beauty", "beauty"],
  ["Fresh kicks. Bold moves. Shop sneakers", "sneakers"], ["Carry it in style. Shop bags", "bags"], ["Make every second count. Shop watches", "watches"],
  ["Turn up the sound. Shop audio", "audio"], ["Ready for takeoff? Shop travel", "travel"],
];
if ((await db.collection("banners").limit(1).get()).empty) {
  for (const [index, [title, slug]] of BANNERS.entries()) {
    const image = `/banners/${slug}.webp`;
    await db.collection("banners").doc(slug).set({ title, desktop_image_url: image, desktop_public_id: "", mobile_image_url: image, mobile_public_id: "",
      link_url: `/shop?category=${slug}`, position: index + 1, is_active: true, starts_at: null, ends_at: null });
  }
  console.log("Added the eight launch banners.");
}

const at = process.argv.indexOf("--super-admin");
if (at > -1) {
  const email = process.argv[at + 1]?.toLowerCase();
  const account = email && (await getAuth().getUserByEmail(email).catch(() => null));
  if (!account) {
    console.error("Register that address on the site first.");
    process.exit(1);
  }
  const ref = db.collection("users").doc(account.uid);
  if (!(await ref.get()).exists) {
    console.error("Sign in on the site once with that account first.");
    process.exit(1);
  }
  await ref.update({ role: "super_admin", status: "active" });
  await db.collection("audit_logs").add({ actor_id: null, action: "role.bootstrap", entity: "user", entity_id: account.uid, detail: {}, created_at: new Date().toISOString() });
  console.log(`${email} is now the Super Admin.`);
}
