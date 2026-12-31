// Local preview of the signed-in pages for each role, on fake data. Never part of the deployed app.
import { spawn } from "node:child_process";
import "../tests/signed-in/stub.mjs";

const env = { ...process.env, NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54399", NEXT_PUBLIC_SUPABASE_ANON_KEY: "stub-key-for-tests-only-000000", SUPABASE_SERVICE_ROLE_KEY: "", PAYSTACK_SECRET_KEY: "", CLOUDINARY_CLOUD_NAME: "", CLOUDINARY_API_KEY: "", CLOUDINARY_API_SECRET: "" };
const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-H", "127.0.0.1", "-p", "3101"], { stdio: "inherit", env });
app.on("exit", (code) => process.exit(code ?? 0));
console.log("\nOpen http://127.0.0.1:54399 to choose a role.\n");
