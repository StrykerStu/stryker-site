const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
const usdWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** $14,995.00 — the live theme's `money` filter shows cents on unit prices. */
export function money(dollars: number): string {
  return usd.format(dollars);
}

/** $14,995 — for "Starting at" model prices (`money_without_trailing_zeros`) and filters. */
export function moneyWhole(dollars: number): string {
  return usdWhole.format(dollars);
}

/** "602-641-8777" → "tel:+16026418777" */
export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return `tel:+${digits.length === 10 ? "1" + digits : digits}`;
}
