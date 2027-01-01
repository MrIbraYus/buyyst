// Regenerates the browser and home-screen icons from the brand mark.
import sharp from "sharp";

const make = async (file, size, scale, background, mark) => {
  const inner = Math.round(size * scale);
  const logo = await sharp(`public/brand/${mark}`).resize(inner, inner, { fit: "contain", background: "#00000000" }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background } }).composite([{ input: logo }]).png().toFile(file);
};

await make("app/icon.png", 192, 0.9, "#00000000", "mark-on-light.png");
await make("app/apple-icon.png", 180, 0.72, "#ffffff", "mark-on-light.png");
