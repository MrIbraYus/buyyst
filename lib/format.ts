import { BUSINESS } from "./business";

const money = new Intl.NumberFormat("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Money is stored in pesewas. */
export const cedis = (minor: number) => `GH₵${money.format(minor / 100)}`;

export const day = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: BUSINESS.timezone }).format(new Date(iso));

export const whatsappLink = (number: string, message?: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

export const phoneLabel = (number: string) => number.replace(/^\+233(\d{2})(\d{3})(\d{4})$/, "+233 $1 $2 $3");

export const moment = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: BUSINESS.timezone }).format(new Date(iso));
