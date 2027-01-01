import type { InfoPage, InfoSection } from "./pages";

/*
 * A page's wording as plain text that staff can edit:
 *   ## Heading starts a section, "- " starts a list point, any other line is a paragraph.
 *   Key figures and steps are one per line, written "left | right".
 */
export type PolicyText = { intro: string; facts: string; steps: string; body: string };

const pairs = (text: string) => text.split("\n").flatMap((line) => {
  const [left, ...right] = line.split("|");
  return left.trim() && right.join("|").trim() ? [[left.trim(), right.join("|").trim()]] : [];
}).slice(0, 4);

export const toText = (page: InfoPage): PolicyText => ({
  intro: page.intro,
  facts: (page.facts ?? []).map((f) => `${f.value} | ${f.text}`).join("\n"),
  steps: (page.steps ?? []).map((s) => `${s.title} | ${s.text}`).join("\n"),
  body: page.sections.map((s) => [`## ${s.heading}`, ...(s.body ?? []), ...(s.list ?? []).map((i) => `- ${i}`)].join("\n")).join("\n\n"),
});

export function toSections(body: string): InfoSection[] {
  const sections: Required<InfoSection>[] = [];
  for (const line of body.split("\n").map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith("## ")) sections.push({ heading: line.slice(3).trim(), body: [], list: [] });
    else {
      if (!sections.length) sections.push({ heading: "Details", body: [], list: [] });
      if (line.startsWith("- ")) sections.at(-1)!.list.push(line.slice(2).trim());
      else sections.at(-1)!.body.push(line);
    }
  }
  return sections;
}

/** The built-in page with the staff's wording laid over it. */
export function applyText(page: InfoPage, text: PolicyText): InfoPage {
  const facts = pairs(text.facts).map(([value, t]) => ({ value, text: t }));
  const steps = pairs(text.steps).map(([title, t]) => ({ title, text: t }));
  return { ...page, intro: text.intro, facts: facts.length ? facts : undefined, steps: steps.length ? steps : undefined, stepsTitle: page.stepsTitle ?? "How it works", sections: toSections(text.body) };
}
