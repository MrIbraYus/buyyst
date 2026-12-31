import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

/** Mean brightness of opaque pixels in an 8-bit RGBA, non-interlaced PNG. */
function brightness(path: string) {
  const png = readFileSync(new URL(`../../${path}`, import.meta.url));
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20), stride = width * 4;
  const chunks: Buffer[] = [];
  for (let at = 8; at < png.length; at += png.readUInt32BE(at) + 12)
    if (png.toString("ascii", at + 4, at + 8) === "IDAT") chunks.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)));
  const raw = inflateSync(Buffer.concat(chunks));
  const out = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? out[y * stride + x - 4] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= 4 && y ? out[(y - 1) * stride + x - 4] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const predicted = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter];
      out[y * stride + x] = (raw[y * (stride + 1) + 1 + x] + predicted) & 255;
    }
  }
  let sum = 0, count = 0;
  for (let i = 0; i < out.length; i += 4) if (out[i + 3] > 200) { sum += (out[i] + out[i + 1] + out[i + 2]) / 3; count++; }
  return sum / count;
}

describe("logo variants", () => {
  it("uses the dark artwork on light surfaces and the white artwork on dark ones", () => {
    expect(brightness("public/brand/logo-on-light.png")).toBeLessThan(100);
    expect(brightness("public/brand/logo-on-dark.png")).toBeGreaterThan(180);
  });
});
