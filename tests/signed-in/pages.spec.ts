import { expect, test } from "@playwright/test";

const ID = "11111111-1111-4111-8111-111111111111";
const session = {
  access_token: "stub.access.token", refresh_token: "stub", token_type: "bearer", expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: ID, email: "staff@example.test" },
};

test.beforeEach(async ({ context }) => {
  await context.addCookies([{ name: "sb-127-auth-token", value: `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`, url: "http://localhost:3101" }]);
});

const admin = ["", "/products", "/products/new", `/products/${ID}`, "/products/import", "/variants", `/variants/new?product_id=${ID}`, "/images", "/categories", "/categories/new",
  "/collections", "/inventory", "/orders", `/orders/${ID}`, "/preorders", `/preorders/${ID}`, "/fulfilment", "/customers", "/brands", "/brands/new", `/products/${ID}/preview`, "/banners", "/banners/new", 
  "/shipping", "/shipping/new", "/pickup-locations", "/support", `/support/${ID}`].map((p) => `/admin${p}`);
const superAdmin = ["", "/users", "/staff", "/roles", `/roles/${ID}`, "/live-users", "/business",
  "/settings", "/settings/new", "/audit-logs"].map((p) => `/super-admin${p}`);
const account = ["", "/profile", "/orders", `/orders/${ID}`, "/preorders", "/addresses", "/notifications", "/settings", "/support", `/support/${ID}`].map((p) => `/account${p}`);
const store = ["/checkout", "/checkout/success?reference=T-1", "/checkout/pending?reference=T-1", "/checkout/failed?reference=T-1", "/cart", "/wishlist", "/product/test-lamp", "/info/privacy", "/about", "/contact", "/faq", "/shipping", "/returns", "/preorder-policy"];

for (const path of [...admin, ...superAdmin, ...account, ...store]) {
  test(`${path} renders`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(new RegExp(path.split("?")[0]));
    await expect(page.locator("h1").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), "horizontal overflow").toBeLessThanOrEqual(page.viewportSize()!.width);
    expect(errors).toEqual([]);
  });
}

test("unknown dashboard resources are not found", async ({ page }) => {
  for (const path of ["/admin/nope", "/admin/suppliers", "/super-admin/products"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "We couldn’t find that page" }), path).toBeVisible();
  }
});

test("success page never claims a payment the database does not show", async ({ page }) => {
  await page.goto("/checkout/success?reference=T-1");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Payment not completed");
});

test("product to cart to checkout uses server prices", async ({ page }) => {
  await page.goto("/product/test-lamp");
  await expect(page.getByText("This is a preorder")).toBeVisible();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText("Added to your cart.")).toBeVisible();
  // A tampered price in storage is ignored: prices are never read from the browser.
  await page.evaluate((id) => localStorage.setItem("buyyst-cart", JSON.stringify([{ variantId: id, quantity: 1, price: 1 }])), ID);
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Preorder items" })).toBeVisible();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(page.getByText("GH₵50.00").first()).toBeVisible();
  await page.getByRole("link", { name: "Go to checkout" }).click();
  await page.getByLabel("Delivery area").selectOption(ID);
  await expect(page.getByText("GH₵65.00")).toBeVisible();
  await expect(page.getByText("no order can be placed")).toBeVisible();
});

test("wishlist keeps a saved product", async ({ page }) => {
  await page.goto("/product/test-lamp");
  await page.getByRole("button", { name: "Wishlist" }).click();
  await page.goto("/wishlist");
  await expect(page.getByRole("heading", { name: "Test fixture lamp" })).toBeVisible();
});

test("products: sorting, selection and bulk actions are explicit", async ({ page }) => {
  await page.goto("/admin/products");
  await expect(page.getByText("Showing 1–1 of 1 products")).toBeVisible();
  await page.getByLabel("Select this page").check();
  await expect(page.getByText("1 selected on this page.")).toBeVisible();
  await page.getByLabel("Bulk action").selectOption("price_percent");
  await page.getByLabel("Percentage").fill("10");
  await page.getByLabel(/Apply to 1 record/).check();
  await page.getByRole("button", { name: "Apply", exact: true }).last().click();
  await expect(page.getByRole("status").filter({ hasText: "nothing is saved" })).toBeVisible();
});

test("navigation opens and marks the current page", async ({ page, isMobile }) => {
  await page.goto("/admin/categories");
  if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
  const nav = page.getByRole("navigation", { name: "Admin" });
  await expect(nav.getByRole("link", { name: "Categories" })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("link", { name: "Brands" }).click();
  await expect(page).toHaveURL("/admin/brands");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Brands");
});

test("export is a CSV file", async ({ page }) => {
  const response = await page.request.get("/admin/export/products");
  expect(response.headers()["content-type"]).toContain("text/csv");
  expect(await response.text()).toContain("Test fixture lamp");
});

test("product filters go into the URL and stay filled in", async ({ page }) => {
  await page.goto("/admin/products");
  await page.getByLabel("Stock", { exact: true }).selectOption("out");
  await page.getByLabel("Price from GH₵").fill("10");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/f_stock_level=out/);
  await expect(page).toHaveURL(/f_price_minor\.min=10/);
  await expect(page.getByLabel("Price from GH₵")).toHaveValue("10");
});

test("banner artwork can be uploaded, and says so when uploads are not set up", async ({ page }) => {
  await page.goto("/admin/banners/new");
  const input = page.getByLabel("Upload Artwork 1600×900");
  await input.setInputFiles({ name: "a.png", mimeType: "image/png", buffer: Buffer.from("x") });
  await expect(page.getByText("Image uploads are not set up here")).toBeVisible();
});

test("a signed-in customer can reach chat, and pickup points show a map", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByRole("link", { name: "Get directions" })).toHaveAttribute("href", /6\.689260/);
  await page.getByText("View the location").click();
  await expect(page.getByTitle("Map of Preview pickup point")).toBeVisible();
  await page.getByRole("button", { name: "Help and support" }).click();
  await page.getByRole("link", { name: "Chat with our team" }).click();
  await expect(page).toHaveURL(/\/account\/support/);
});

test("the product editor saves from one page and keeps typing after a refusal", async ({ page }) => {
  await page.goto("/admin/products/new");
  await page.getByLabel("Product name").fill("Kettle");
  await page.getByLabel("Price (GH₵)", { exact: true }).fill("45");
  await page.getByLabel("Availability").selectOption("preorder");
  await page.getByLabel("Expected arrival", { exact: true }).fill("2027-03-01");
  await page.getByRole("button", { name: "Add another size or colour" }).click();
  await expect(page.getByLabel("Price (GH₵)", { exact: true })).toHaveCount(2);
  await page.getByRole("button", { name: "Remove option" }).last().click();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "nothing is saved" })).toBeVisible();
  await expect(page.getByLabel("Product name")).toHaveValue("Kettle");
});

test("checkout asks for contact and location details and says when they are not saved", async ({ page }) => {
  await page.goto("/product/test-lamp");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText("Added to your cart.")).toBeVisible();
  await page.goto("/checkout");
  await page.getByLabel("Delivery area").selectOption(ID);
  await page.getByLabel("Active phone number").fill("12");
  await page.getByLabel("My contact and delivery details are correct.").check();
  await page.getByRole("button", { name: "Save my details" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "phone" })).toBeVisible();
  await page.getByLabel("Active phone number").fill("024 123 4567");
  await page.getByRole("button", { name: "Save my details" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "could not be saved" })).toBeVisible();
  await page.getByLabel("pickup").check();
  await page.getByLabel("Collect from Preview pickup point").check();
  await expect(page.getByRole("link", { name: "Get directions" })).toBeVisible();
});

test("staff can record arrivals and move an order on", async ({ page }) => {
  await page.goto(`/admin/preorders/${ID}`);
  await expect(page.getByRole("heading", { name: /1 paid unit waiting/ })).toBeVisible();
  await page.getByLabel("Units that arrived").fill("1");
  await page.getByRole("button", { name: "Record arrival" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Could not save" })).toBeVisible();
  await page.goto(`/admin/orders/${ID}`);
  await expect(page.getByLabel("Move order to")).toBeVisible();
});
