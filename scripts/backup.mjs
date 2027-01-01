// Encrypted backups of the code, the database and the local settings, kept outside the project.
//   npm run backup                          take one   (add: -- --label release | pre-migration)
//   npm run backup -- verify                prove the newest one restores
//   npm run backup -- restore <id> <folder> unpack one; add --apply to put missing records back
// See docs/BACKUP_POLICY.md and docs/RECOVERY.md.
import { execFileSync } from "node:child_process";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { expired } from "../lib/retention.ts";

const project = resolve(import.meta.dirname, "..");
const root = process.env.BUYYST_BACKUP_DIR || join(homedir(), "Buyyst-backups");
const keyFile = join(homedir(), ".buyyst", "backup.key");
const sets = join(root, "sets"), code = join(root, "code");
const envFile = join(project, ".env.local");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const git = (args, options = {}) => execFileSync("git", args, { cwd: project, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], ...options }).trim();
const hash = (data) => createHash("sha256").update(data).digest("hex");
const log = (line) => { console.log(line); mkdirSync(root, { recursive: true }); appendFileSync(join(root, "backup.log"), `${new Date().toISOString()} ${line}\n`); };

function key() {
  if (!existsSync(keyFile)) {
    if (existsSync(sets) && readdirSync(sets).some((n) => !n.startsWith("."))) throw new Error(`Backups exist but the key is missing: ${keyFile}. Put it back; a new key cannot open them.`);
    mkdirSync(join(homedir(), ".buyyst"), { recursive: true });
    writeFileSync(keyFile, randomBytes(32).toString("hex"), { mode: 0o600, flag: "wx" });
    log(`Created the backup key at ${keyFile}. Keep a copy somewhere safe.`);
  }
  return Buffer.from(readFileSync(keyFile, "utf8").trim(), "hex");
}
const seal = (data) => {
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(gzipSync(data)), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
};
const open = (sealed) => {
  const decipher = createDecipheriv("aes-256-gcm", key(), sealed.subarray(0, 12));
  decipher.setAuthTag(sealed.subarray(12, 28));
  return gunzipSync(Buffer.concat([decipher.update(sealed.subarray(28)), decipher.final()]));
};

async function firebaseAdmin() {
  const { FIREBASE_PROJECT_ID: projectId, FIREBASE_CLIENT_EMAIL: clientEmail, FIREBASE_PRIVATE_KEY: privateKey } = process.env;
  if (!projectId || !clientEmail || !privateKey) throw new Error("the Firebase settings are not in .env.local");
  const { initializeApp, getApps, cert } = await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  const { getAuth } = await import("firebase-admin/auth");
  if (!getApps().length) initializeApp({ credential: cert({ projectId, clientEmail, privateKey: privateKey.replace(/\\n/g, "\n") }) });
  return { db: getFirestore(), auth: getAuth() };
}

/** Every top-level collection (the app uses no nested ones) and every sign-in account. */
async function readDatabase() {
  const { db, auth } = await firebaseAdmin();
  const collections = {};
  for (const collection of await db.listCollections()) {
    // Made from the other collections whenever the shop needs it.
    if (collection.id === "shop_cache") continue;
    collections[collection.id] = Object.fromEntries((await collection.get()).docs.map((d) => [d.id, d.data()]));
  }
  const users = [];
  let page;
  do {
    const found = await auth.listUsers(1000, page);
    users.push(...found.users.map((u) => u.toJSON()));
    page = found.pageToken;
  } while (page);
  return { collections, users };
}

/** A bundle of all history plus the files as they are now, without touching the working copy. */
function bundleCode() {
  const scratch = mkdtempSync(join(tmpdir(), "buyyst-"));
  const env = { ...process.env, GIT_INDEX_FILE: join(scratch, "index"), GIT_AUTHOR_NAME: "backup", GIT_AUTHOR_EMAIL: "backup@localhost", GIT_COMMITTER_NAME: "backup", GIT_COMMITTER_EMAIL: "backup@localhost" };
  try {
    git(["read-tree", "HEAD"], { env });
    git(["add", "-A"], { env });
    const tree = git(["write-tree"], { env });
    const refs = git(["for-each-ref", "--format=%(refname) %(objectname)"]);
    const name = `${hash(`${tree}\n${refs}`).slice(0, 20)}.bundle`;
    mkdirSync(code, { recursive: true });
    // Nothing changed since an earlier backup: point at that copy.
    if (!existsSync(join(code, name))) {
      git(["update-ref", "refs/backup/snapshot", git(["commit-tree", tree, "-p", "HEAD", "-m", "Working files at backup time"], { env })]);
      try { git(["bundle", "create", join(scratch, name), "--all"]); } finally { git(["update-ref", "-d", "refs/backup/snapshot"]); }
      copyFileSync(join(scratch, name), join(code, name));
    }
    return { bundle: name, tree, commit: git(["rev-parse", "HEAD"]) };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

const list = () => (existsSync(sets) ? readdirSync(sets) : [])
  .filter((id) => existsSync(join(sets, id, "manifest.json")))
  .map((id) => JSON.parse(readFileSync(join(sets, id, "manifest.json"), "utf8")))
  .sort((a, b) => b.time.localeCompare(a.time));

function prune() {
  const all = list(), gone = new Set(expired(all, new Date()));
  for (const id of gone) rmSync(join(sets, id), { recursive: true, force: true });
  const used = new Set(all.filter((s) => !gone.has(s.id)).map((s) => s.bundle));
  for (const file of existsSync(code) ? readdirSync(code) : []) if (!used.has(file)) rmSync(join(code, file));
  if (gone.size) log(`Removed ${gone.size} expired backup(s).`);
}

async function take(label) {
  const time = new Date().toISOString();
  const id = `${time.replace(/[:.]/g, "-")}${label ? `_${label}` : ""}`;
  const building = join(sets, `.${id}`);
  // A run that was interrupted leaves a half-made set behind.
  for (const old of existsSync(sets) ? readdirSync(sets) : []) if (old.startsWith(".")) rmSync(join(sets, old), { recursive: true, force: true });
  mkdirSync(building, { recursive: true });
  const manifest = { id, time, label, ...bundleCode() };
  if (existsSync(envFile)) writeFileSync(join(building, "env.enc"), seal(readFileSync(envFile)));
  let failure;
  try {
    const data = await readDatabase();
    const text = JSON.stringify(data);
    writeFileSync(join(building, "data.enc"), seal(Buffer.from(text)));
    Object.assign(manifest, { data: hash(text), records: Object.fromEntries(Object.entries(data.collections).map(([n, docs]) => [n, Object.keys(docs).length])), accounts: data.users.length });
  } catch (error) {
    failure = error;
  }
  writeFileSync(join(building, "manifest.json"), JSON.stringify(manifest, null, 2));
  renameSync(building, join(sets, id));
  if (failure) { log(`Backup ${id}: code saved, DATABASE NOT SAVED (${failure.message})`); process.exitCode = 1; return; }
  check(manifest);
  log(`Backup ${id}: ${Object.values(manifest.records).reduce((a, b) => a + b, 0)} records, ${manifest.accounts} accounts, code ${manifest.commit.slice(0, 7)}.`);
  prune();
}

/** The sealed data opens and matches, and the code bundle is complete. */
function check(m) {
  git(["bundle", "verify", join(code, m.bundle)]);
  if (m.data && hash(open(readFileSync(join(sets, m.id, "data.enc")))) !== m.data) throw new Error(`The data in ${m.id} does not match its record.`);
}

function unpack(m, folder) {
  mkdirSync(folder, { recursive: true });
  const to = join(folder, "code");
  git(["clone", "--quiet", "--no-checkout", join(code, m.bundle), to]);
  git(["-C", to, "fetch", "--quiet", "origin", "refs/backup/snapshot"]);
  git(["-C", to, "checkout", "--quiet", "FETCH_HEAD"]);
  if (git(["-C", to, "rev-parse", "HEAD^{tree}"]) !== m.tree) throw new Error("The restored files differ from the backup.");
  if (m.data) writeFileSync(join(folder, "data.json"), open(readFileSync(join(sets, m.id, "data.enc"))));
  const env = join(sets, m.id, "env.enc");
  if (existsSync(env)) writeFileSync(join(folder, "env.local"), open(readFileSync(env)));
}

/** Adds back records that are missing. It never changes or deletes one that is there. */
async function putBack(file) {
  const { db } = await firebaseAdmin();
  const { collections } = JSON.parse(readFileSync(file, "utf8"));
  for (const [name, docs] of Object.entries(collections)) {
    let added = 0;
    for (const [id, data] of Object.entries(docs)) {
      try { await db.collection(name).doc(id).create(data); added++; } catch (error) { if (error.code !== 6) throw error; }
    }
    log(`Restored ${added} missing record(s) in ${name}.`);
  }
}

const args = process.argv.slice(2);
const flag = args.indexOf("--label");
const [command, id, folder] = args.filter((a, i) => !a.startsWith("--") && (flag < 0 || i !== flag + 1));

if (!command) await take(flag < 0 ? "" : args[flag + 1]);
else if (command === "verify") {
  const m = list()[0];
  if (!m) throw new Error("There is no backup yet.");
  const scratch = mkdtempSync(join(tmpdir(), "buyyst-restore-"));
  try { check(m); unpack(m, scratch); log(`Restore test passed for ${m.id}.`); } finally { rmSync(scratch, { recursive: true, force: true }); }
} else if (command === "restore" && id && folder) {
  const m = list().find((s) => s.id === id);
  if (!m) throw new Error(`No backup called ${id}. Newest: ${list()[0]?.id}`);
  if (resolve(folder).startsWith(project)) throw new Error("Restore to a folder outside the project.");
  unpack(m, resolve(folder));
  log(`Unpacked ${id} into ${resolve(folder)}. It holds secrets and customer details: delete it when you have finished.`);
  if (args.includes("--apply")) await putBack(join(resolve(folder), "data.json"));
} else {
  console.error("Use: backup.mjs [--label name] | verify | restore <id> <folder> [--apply]");
  process.exitCode = 1;
}
