/**
 * Card image badges, as in v1.95's card-product-custom.liquid.
 * Colors come from the dealer's brandTokens (--badge-*).
 */
export type BadgeTone = "default" | "green" | "blue" | "red" | "custom" | "new" | "pre-owned";

export function Badge({ tone = "default", children }: { tone?: BadgeTone; children: React.ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
