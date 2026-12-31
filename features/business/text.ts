export type Block = { type: "p"; text: string } | { type: "ul"; items: string[] };
export type Section = { heading: string | null; blocks: Block[] };

/** Turns the simple page format into sections. Lines whose {placeholder} has no approved value are left out. */
export function parsePage(source: string, values: Record<string, string> = {}): Section[] {
  const sections: Section[] = [{ heading: null, blocks: [] }];
  for (const raw of source.split("\n")) {
    let missing = false;
    const line = raw.trim().replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? ((missing = true), ""));
    if (!line || missing) continue;
    if (line.startsWith("## ")) { sections.push({ heading: line.slice(3), blocks: [] }); continue; }
    const blocks = sections.at(-1)!.blocks;
    const last = blocks.at(-1);
    if (!line.startsWith("- ")) blocks.push({ type: "p", text: line });
    else if (last?.type === "ul") last.items.push(line.slice(2));
    else blocks.push({ type: "ul", items: [line.slice(2)] });
  }
  return sections.filter((s) => s.heading || s.blocks.length);
}

/** "a | b | c" per line, for the delivery estimate table. */
export const rows = (text: string) => text.split("\n").map((l) => l.split("|").map((c) => c.trim())).filter((r) => r.length === 3 && r.every(Boolean));
