/** Which backups to keep. Release and pre-migration backups are only ever removed by hand. */
export type BackupSet = { id: string; time: string; label: string };

export const KEEP = { recent: 5, days: 7, weeks: 4, months: 3 } as const;
const PINNED = new Set(["release", "pre-migration"]);

const day = (d: Date) => d.toISOString().slice(0, 10);
/** The Monday that starts the week, as a date. */
const week = (d: Date) => day(new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * 86_400_000));

export function expired(sets: BackupSet[], now: Date): string[] {
  const newest = [...sets].sort((a, b) => b.time.localeCompare(a.time));
  const keep = new Set([...newest.slice(0, KEEP.recent), ...newest.filter((s) => PINNED.has(s.label))].map((s) => s.id));
  const monthsAgo = (d: Date) => (now.getUTCFullYear() - d.getUTCFullYear()) * 12 + now.getUTCMonth() - d.getUTCMonth();
  const periods: [(d: Date) => string, (d: Date) => boolean][] = [
    [day, (d) => now.getTime() - d.getTime() < KEEP.days * 86_400_000],
    [week, (d) => now.getTime() - d.getTime() < KEEP.weeks * 7 * 86_400_000],
    [(d) => day(d).slice(0, 7), (d) => monthsAgo(d) < KEEP.months],
  ];
  for (const [period, within] of periods) {
    const seen = new Set<string>();
    for (const s of newest) {
      const time = new Date(s.time);
      if (!within(time) || seen.has(period(time))) continue;
      seen.add(period(time));
      keep.add(s.id);
    }
  }
  return newest.filter((s) => !keep.has(s.id)).map((s) => s.id);
}
