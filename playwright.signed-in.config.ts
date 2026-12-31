import { defineConfig, devices } from "@playwright/test";

const channel = process.env.PW_CHANNEL ?? "msedge";
const env = { NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54399", NEXT_PUBLIC_SUPABASE_ANON_KEY: "stub-key-for-tests-only-000000", SUPABASE_SERVICE_ROLE_KEY: "", PAYSTACK_SECRET_KEY: "", CLOUDINARY_CLOUD_NAME: "", CLOUDINARY_API_KEY: "", CLOUDINARY_API_SECRET: "" };

export default defineConfig({
  testDir: "tests/signed-in",
  use: { baseURL: "http://localhost:3101", channel },
  webServer: [
    { command: "node tests/signed-in/stub.mjs", url: "http://127.0.0.1:54399", reuseExistingServer: false },
    { command: "npm run build && npm run start -- --port 3101", url: "http://localhost:3101", reuseExistingServer: false, timeout: 240_000, env },
  ],
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"], channel, viewport: { width: 360, height: 740 } } },
    { name: "desktop", use: { viewport: { width: 1366, height: 800 } } },
  ],
});
