import type { ProductPageConfig } from "@/lib/dealers/types";

type PqrConfig = NonNullable<ProductPageConfig["priceQualifyReserve"]>;

/** Tile icons (live snippet), by option label. */
const TILE_ICONS: Record<string, string[]> = {
  "Personal financing": ["M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z", "M5 20c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5"],
  "Business financing": ["M4 20V5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5V20", "M16 10h2.5A1.5 1.5 0 0 1 20 11.5V20", "M3 20h18", "M7.5 8h1.5M11.5 8H13M7.5 12h1.5M11.5 12H13M7.5 16h1.5M11.5 16H13"],
  Clicklease: ["M13 3 5.5 13.5H12l-1 7.5L18.5 10.5H12l1-7.5Z"],
  "Rent to own": ["M20 12a8 8 0 1 1-2.6-5.9", "M20 4v4h-4"],
  "Cash or wire": ["M3 6.5h18v11H3z", "M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z", "M6.5 9.5v0M17.5 14.5v0"],
};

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
          {pqr.options.map((o) => (
            <li key={o} className="pqr__tile">
              {TILE_ICONS[o] && (
                <svg className="pqr__icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {TILE_ICONS[o].map((d) => <path key={d} d={d} />)}
                </svg>
              )}
              {o}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
