export const formatDate = (value: string | null | undefined, time = false) =>
  value ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", ...(time ? { timeStyle: "short" } : {}), timeZone: "Africa/Accra" }).format(new Date(value)) : "—";

export const humanise = (value: string) => value.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
