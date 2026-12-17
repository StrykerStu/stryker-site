import { money } from "@/lib/format";

/**
 * Card price block, matching v1.95:
 * - closeout: "MSRP: <s>$19,995</s>" over "Closeout Price: $14,995"
 * - otherwise with a compare-at price: "Sale Price: <s>$21,995</s>" over "Special Price: $16,995"
 * - otherwise: the price alone
 */
export function Price({
  price,
  compareAtPrice,
  closeout,
  labels,
}: {
  price: number;
  compareAtPrice?: number;
  closeout?: boolean;
  labels: { closeout: string; compared: string; sale: string; special: string };
}) {
  const hasCompare = compareAtPrice != null && compareAtPrice > price;
  return (
    <div className="price">
      {hasCompare && (
        <span className="price__compared">
          {closeout ? labels.compared : labels.sale}:{" "}
          <s>{money(compareAtPrice)}</s>
        </span>
      )}
      <span className="price__current">
        {closeout ? <>{labels.closeout}: </> : hasCompare ? <>{labels.special}: </> : null}
        {money(price)}
      </span>
    </div>
  );
}
