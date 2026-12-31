import { defineConfig, devices } from "@playwright/test";

const channel = process.env.PW_CHANNEL ?? "msedge";

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:3100", channel },
  // Always built with Supabase blanked, so tests can never create accounts in a real project.
  webServer: {
    command: "npm run build && npm run start -- --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 240_000,
    env: { NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "", SUPABASE_SERVICE_ROLE_KEY: "", PAYSTACK_SECRET_KEY: "" },
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"], channel } },
    { name: "desktop", use: { viewport: { width: 1366, height: 800 } } },
  ],
});
