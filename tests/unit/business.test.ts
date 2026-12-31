import { describe, expect, it } from "vitest";
import { PAGES } from "@/config/pages";
import { parsePage, rows } from "@/features/business/text";

describe("page format", () => {
  it("builds headings and bullets", () => {
    expect(parsePage("Intro\n## A\n- one\n- two\nText")).toEqual([
      { heading: null, blocks: [{ type: "p", text: "Intro" }] },
      { heading: "A", blocks: [{ type: "ul", items: ["one", "two"] }, { type: "p", text: "Text" }] },
    ]);
  });
  it("leaves out unapproved periods and fills approved ones", () => {
    const draft = JSON.stringify(parsePage(PAGES.returns.text));
    expect(draft).not.toContain("calendar days");
    expect(draft).not.toContain("working days");
    expect(JSON.stringify(parsePage(PAGES.returns.text, { return_days: "7" }))).toContain("within 7 calendar days");
  });
  it("skips incomplete table rows", () => expect(rows("a | b | c\nbad | row")).toEqual([["a", "b", "c"]]));
});
