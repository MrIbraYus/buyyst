import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { firebaseEnv } from "./env";

/** The only door to the database. The browser never talks to Firestore: firestore.rules refuses everything. */
export function firebase() {
  const env = firebaseEnv();
  if (!env) return null;
  // Named after the credentials, so that a running server never keeps using a project it was moved away from.
  const name = env.clientEmail;
  const app = getApps().find((a) => a.name === name) ?? initializeApp({ credential: cert(env), projectId: env.projectId }, name);
  return { db: getFirestore(app), auth: getAuth(app) };
}

/** For code that cannot work without a database. */
export function requireFirebase() {
  const found = firebase();
  if (!found) throw new Error("Firebase is not configured");
  return found;
}
