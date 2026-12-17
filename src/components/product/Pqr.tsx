import type { ProductPageConfig } from "@/lib/dealers/types";

type PqrConfig = NonNullable<ProductPageConfig["priceQualifyReserve"]>;

/** "Price. Qualify. Reserve." block under the product details, as on the live product pages. */
export function Pqr({ pqr }: { pqr: PqrConfig }) {
  return (
    <section className="pqr" aria-label="How online pricing works">
      <h2 className="pqr__heading">{pqr.heading}</h2>
      <ol className="pqr__steps">
        {pqr.steps.map((s, i) => (
          <li key={s}>
            <span className="pqr__marker"><span className="pqr__num">{i + 1}</span><span className="pqr__rule" /></span>
            <span className="pqr__label">{s}</span>
          </li>
        ))}
      </ol>
      <div className="pqr__portal">
        <p className="pqr__portal-title">{pqr.portalTitle}</p>
        <ul className="pqr__tiles">
          {pqr.options.map((o) => <li key={o} className="pqr__tile">{o}</li>)}
        </ul>
      </div>
    </section>
  );
}
