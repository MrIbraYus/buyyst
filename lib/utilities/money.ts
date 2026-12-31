/** Money is always an integer number of minor units (pesewas). */
export function formatMoney(minor: number, currency = "GHS"): string {
  if (!Number.isSafeInteger(minor)) throw new RangeError("Money must be an integer number of minor units");
  const amount = new Intl.NumberFormat("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(minor / 100);
  return currency === "GHS" ? `GH₵${amount}` : `${currency} ${amount}`;
}

export function discountPercent(price: number, compareAt: number | null): number | null {
  if (!compareAt || compareAt <= price) return null;
  const percent = Math.floor(((compareAt - price) * 100) / compareAt);
  return percent > 0 ? percent : null;
}
