import { describe, expect, it } from "vitest";
import imageLoader from "../lib/image-loader";

describe("picture addresses", () => {
  it("asks Cloudinary for the drawn width, in the browser's best format, without enlarging", () => {
    expect(imageLoader({ src: "https://res.cloudinary.com/shop/image/upload/v1/buyyst/products/a.jpg", width: 360 }))
      .toBe("https://res.cloudinary.com/shop/image/upload/f_auto,q_auto:good,c_limit,w_360/v1/buyyst/products/a.jpg");
  });
  it("gives phones the smaller copy of a banner", () => {
    expect(imageLoader({ src: "/banners/home.webp", width: 480 })).toBe("/banners/home-828.webp?w=480");
    expect(imageLoader({ src: "/banners/home.webp", width: 1440 })).toBe("/banners/home.webp?w=1440");
  });
});
