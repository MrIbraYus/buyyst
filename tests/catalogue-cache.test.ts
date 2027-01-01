import { afterEach, describe, expect, it, vi } from "vitest";
import { cacheByMark } from "../lib/catalogue-cache";

describe("the catalogue cache", () => {
  afterEach(() => vi.useRealTimers());

  it("reads again only when the mark moves or an hour has passed", async () => {
    vi.useFakeTimers();
    let mark = "a";
    let loads = 0;
    const cache = cacheByMark(async () => mark, 30_000, 3_600_000);
    const read = () => cache.read("products", async () => ++loads);

    expect(await read()).toBe(1);
    await vi.advanceTimersByTimeAsync(31_000);
    expect(await read()).toBe(1); // unchanged
    mark = "b";
    expect(await read()).toBe(1); // not checked again yet
    await vi.advanceTimersByTimeAsync(31_000);
    expect(await read()).toBe(2); // changed
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(await read()).toBe(3); // too old
    cache.clear();
    expect(await read()).toBe(4);
  });
});
