import { describe, expect, it } from "vitest";
import { expired, type BackupSet } from "../lib/retention";

const now = new Date("2027-06-30T12:00:00Z");
const ago = (days: number, label = "", hour = 0): BackupSet => ({ id: `${days}-${hour}${label}`, label, time: new Date(now.getTime() - days * 86_400_000 - hour * 3_600_000).toISOString() });

describe("backup retention", () => {
  it("keeps the latest five whatever their age", () => {
    expect(expired([200, 201, 202, 203, 204, 205].map((d) => ago(d)), now)).toEqual(["205-0"]);
  });
  it("keeps one a day for a week and drops the extra ones", () => {
    const sets = [1, 2, 3, 4, 5, 6].flatMap((d) => [ago(d), ago(d, "", 1)]);
    const gone = expired(sets, now);
    for (const d of [4, 5, 6]) expect(gone).not.toContain(`${d}-0`);
    expect(gone).toContain("6-1");
  });
  it("keeps three months and no more, except releases and pre-migration copies", () => {
    const filler = [1, 2, 3, 4, 5].map((d) => ago(d));
    const gone = expired([...filler, ago(40), ago(70), ago(120), ago(300, "release"), ago(301, "pre-migration")], now);
    expect(gone).toEqual(["120-0"]);
  });
});
