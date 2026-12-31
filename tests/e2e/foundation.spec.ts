import { expect, test } from "@playwright/test";

// Runs against a build with no Supabase credentials: verifies honest, fail-closed behaviour.
const PUBLIC = ["/", "/shop", "/categories", "/search?q=lamp", "/wishlist", "/cart", "/login", "/register", "/forgot-password", "/verify-email"];

for (const path of PUBLIC) {
  test(`${path} renders without errors or horizontal overflow`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

for (const path of ["/account", "/account/notifications", "/checkout", "/admin", "/super-admin"]) {
  test(`${path} sends anonymous visitors to sign in`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(`/login?next=${encodeURIComponent(path)}`);
  });
}

test("navigation matches the device", async ({ page, isMobile }) => {
  await page.goto("/");
  const bottom = page.getByRole("navigation", { name: "Primary" });
  if (isMobile) {
    await expect(bottom.getByRole("link")).toHaveCount(5);
    await expect(bottom.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    await bottom.getByRole("link", { name: "Categories" }).click();
    await expect(page).toHaveURL("/categories");
  } else {
    await expect(bottom).toBeHidden();
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  }
});

test("theme choice persists", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: /Theme: system/ }).click();
  await page.getByRole("button", { name: /Theme: light/ }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("banner carousel can be paused and navigated", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pause promotions" }).click();
  await expect(page.getByRole("button", { name: "Play promotions" })).toBeVisible();
  await page.getByRole("button", { name: "Show promotion 2" }).click();
  await expect(page.getByRole("button", { name: "Show promotion 2" })).toHaveAttribute("aria-current", "true");
});

test("header logo matches the theme", async ({ page }) => {
  for (const [scheme, file] of [["light", "logo-on-light"], ["dark", "logo-on-dark"]] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/");
    const logo = page.getByRole("banner").getByRole("img", { name: "Buyyst" }).filter({ visible: true });
    await expect(logo).toHaveAttribute("src", new RegExp(file));
  }
});

test("autoplay survives a resize", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Pause promotions" })).toBeVisible();
  await page.setViewportSize({ width: 700, height: 800 });
  await page.waitForTimeout(600);
  await expect(page.getByRole("button", { name: "Pause promotions" })).toBeVisible();
});

test("reduced motion starts the carousel paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Play promotions" })).toBeVisible();
});

test("registration validates on the server and never claims success", async ({ page }) => {
  await page.goto("/register");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter your full name")).toBeVisible();
  await page.getByLabel("Full name").fill("Test Person");
  await page.getByLabel("Active phone number").fill("0241234567");
  await page.getByLabel("Email").fill("test@example.test");
  await page.getByLabel("Password").fill("longpassword1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "not available yet" })).toBeVisible();
});

test("sends security headers", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("fits a 360px phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ["/", "/shop", "/register"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(360);
  }
});

test("information pages are linked from the footer and load", async ({ page }) => {
  await page.goto("/");
  const links = await page.getByRole("navigation", { name: "Help" }).getByRole("link").all();
  const paths = await Promise.all(links.map((l) => l.getAttribute("href")));
  expect(paths).toEqual(["/about", "/contact", "/shipping", "/returns", "/preorder-policy", "/faq", "/info/privacy", "/info/terms"]);
  for (const path of paths) expect((await page.goto(path!))!.status()).toBe(200);
});

test("old addresses redirect, drafts stay hidden and questions open", async ({ page }) => {
  await page.goto("/info/shipping");
  await expect(page).toHaveURL(/\/shipping$/);
  await expect(page.getByText("GH₵15–25")).toHaveCount(0);
  await page.goto("/returns");
  await expect(page.getByText("calendar days")).toHaveCount(0);
  await page.goto("/faq");
  await page.getByText("Can I cancel a preorder?").click();
  await expect(page.getByText("subject to the preorder cancellation policy")).toBeVisible();
});


test("the help button answers questions and offers WhatsApp", async ({ page }) => {
  await page.goto("/shipping");
  await page.getByRole("button", { name: "Help and support" }).click();
  await page.getByText("Can I cancel a preorder?").click();
  await expect(page.getByText("subject to the preorder cancellation policy")).toBeVisible();
  await expect(page.getByRole("link", { name: "WhatsApp us" })).toHaveAttribute("href", /wa\.me\/233240832129/);
  await expect(page.getByRole("link", { name: "Sign in to chat with our team" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("link", { name: "WhatsApp us" })).toHaveCount(0);
});

test("payment endpoints refuse unsigned or unknown requests", async ({ request }) => {
  expect((await request.post("/api/webhooks/paystack", { data: { event: "charge.success" }, headers: { "x-paystack-signature": "nonsense" } })).status()).toBe(401);
  const callback = await request.get("/checkout/callback?reference=anything", { maxRedirects: 0 });
  // Signed-out visitors are asked to sign in before anything is looked up.
  expect(callback.headers().location).toContain("/login?next=%2Fcheckout%2Fcallback");
});
