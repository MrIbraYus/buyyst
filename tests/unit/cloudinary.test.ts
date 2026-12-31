import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { signature } = await import("@/lib/media/cloudinary");

describe("Cloudinary upload signature", () => {
  it("hashes the parameters in name order followed by the secret", () => {
    expect(signature({ timestamp: "1", folder: "a" }, "s")).toBe(createHash("sha1").update("folder=a&timestamp=1s").digest("hex"));
  });
});
