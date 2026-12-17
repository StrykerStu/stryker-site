import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Gallery } from "@/components/Gallery";
import { LeadForm } from "@/components/LeadForm";
import { UnitCard } from "@/components/UnitCard";
import { findLot, getUnit, getUnits, type Unit } from "@/lib/data";
import { inventoryCollectionFor } from "@/lib/listing";
import { getDealer } from "@/lib/dealers/current";
import type { DealerConfig } from "@/lib/dealers/types";
import { money, telHref } from "@/lib/format";
import { sanitizeHtml } from "@/lib/html";

type Props = { params: Promise<{ handle: string }> };

/** Resolve the unit or leave the page: unknown → 404, sold → its inventory collection (HANDOFF rule). */
async function load(handle: string) {
  const dealer = await getDealer();
  const unit = await getUnit(dealer, handle.toLowerCase());
  if (!unit) notFound();
  if (unit.status === "Sold") permanentRedirect(`/collections/${inventoryCollectionFor(dealer, unit, findLot(dealer, unit.location)?.collection)}`);
  return { dealer, unit };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const { unit } = await load(handle);
  const lot = unit.location;
  const description = `${unit.title}. ${unit.status === "In Stock" ? "In stock at" : unit.status + ","} ${lot}. ${money(unit.price)}.`;
  const image = unit.images[0];
  return {
    title: unit.title,
    description,
    alternates: { canonical: `/products/${unit.handle}` },
    openGraph: { title: unit.title, description, type: "website", images: image ? [{ url: image.url, width: image.width, height: image.height }] : undefined },
  };
}

/** "In Stock at" / "On Order" / "Arriving Soon", as the live glance block shows it. */
function statusLine(unit: Unit) {
  if (unit.arrivingSoon && (unit.status === "On Order" || unit.status === "In Transit")) return { text: "Arriving Soon", tone: "blue" };
  if (unit.status === "On Order" || unit.status === "In Transit") return { text: unit.status, tone: "blue" };
  return { text: `${unit.status} at`, tone: "green" };
}

/** ETA mm/dd/yy, only while On Order / In Transit and not flagged Arriving Soon. */
function eta(unit: Unit): string | null {
  if (!unit.arrivalDate || unit.arrivingSoon) return null;
  if (unit.status !== "On Order" && unit.status !== "In Transit") return null;
  const [y, m, d] = unit.arrivalDate.split("-");
  return y && m && d ? `${m}/${d}/${y.slice(2)}` : null;
}

function jsonLd(dealer: DealerConfig, unit: Unit) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: unit.title,
    sku: unit.stockNumber,
    ...(unit.vin ? { productID: unit.vin } : {}),
    brand: unit.brand ? { "@type": "Brand", name: unit.brand } : undefined,
    image: unit.images.slice(0, 5).map((i) => i.url),
    itemCondition: unit.condition === "New" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: unit.price.toFixed(2),
      availability: unit.status === "In Stock" ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
      seller: { "@type": "Organization", name: dealer.name },
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const { dealer, unit } = await load(handle);
  const { labels, priceQualifyReserve: pqr, reviews } = dealer.productPage;
  const lot = findLot(dealer, unit.location);
  const status = statusLine(unit);
  const etaText = eta(unit);
  const showSavings = unit.compareAtPrice != null && unit.compareAtPrice > unit.price;
  const formSrc = `${dealer.leadForm.src}${unit.leadFormRef ? `&${dealer.leadForm.refParam}=${encodeURIComponent(unit.leadFormRef)}` : ""}`;

  const related = (await getUnits(dealer))
    .filter((u) => u.handle !== unit.handle)
    .sort((a, b) => Number(b.category === unit.category) - Number(a.category === unit.category))
    .slice(0, 3);

  const priceCard = (
    <div className="pdp-card pdp-price">
      {showSavings && (
        <>
          <div className="pdp-price__row">
            <span>{labels.msrp}</span>
            <s className="pdp-price__msrp">{money(unit.compareAtPrice!)}</s>
          </div>
          <div className="pdp-price__row">
            <span>{labels.savings}</span>
            <span>{money(unit.compareAtPrice! - unit.price)}</span>
          </div>
        </>
      )}
      <div className={`pdp-price__row pdp-price__total${showSavings ? " pdp-price__total--divided" : ""}`}>
        <span className="pdp-price__label">{unit.closeout ? labels.closeoutPrice : labels.yourPrice}</span>
        <span className="pdp-price__value">{money(unit.price)}</span>
      </div>
      {unit.monthlyPayment && (
        <p className="pdp-price__monthly">From <strong>{unit.monthlyPayment}</strong></p>
      )}
      <small className="pdp-price__tax">{labels.taxNote}</small>
    </div>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(dealer, unit)) }} />
      <div className="page-width pdp">
        <nav aria-label="Breadcrumb" className="breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">›</span>
          <Link href={`/collections/${inventoryCollectionFor(dealer, unit, lot?.collection)}`}>{unit.category ?? "Trailer Inventory"}</Link>
        </nav>

        <header className="pdp__header">
          {unit.brand && <p className="pdp__brand">{unit.brand}</p>}
          <h1 className="pdp__title">{unit.title}</h1>
        </header>

        <Gallery images={unit.images} title={unit.title} />

        <div className="pdp__grid">
          <div className="pdp__info">
            <p className="pdp-status">
              <span className={`pdp-status__dot pdp-status__dot--${status.tone}`} aria-hidden="true" />
              <span className={`pdp-status__text pdp-status__text--${status.tone}`}>{status.text}</span>{" "}
              <strong>{lot?.name ?? unit.location}</strong>
              {etaText && <small className="pdp-status__eta">: ETA {etaText}</small>}
            </p>

            {(unit.stockNumber || unit.vin) && (
              <div className="pdp-pills">
                {unit.stockNumber && <span className="pdp-pill">Stock Number: <strong>{unit.stockNumber}</strong></span>}
                {unit.vin && <span className="pdp-pill">VIN: <strong>{unit.vin}</strong></span>}
              </div>
            )}

            {/* On phones the price card sits here, above the specs, as on live. */}
            <div className="pdp__price-mobile">{priceCard}</div>

            {unit.specs && unit.specs.length > 0 && (
              <dl className="pdp-specs">
                {unit.specs.map((s) => (
                  <div key={s.label} className="pdp-spec">
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {unit.upgrades && (
              <section className="pdp-upgrades">
                <h2>{labels.upgrades}</h2>
                <div className="pdp-upgrades__list">
                  <span className="pdp-pill">{unit.upgrades}</span>
                </div>
              </section>
            )}

            {pqr && (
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
            )}
          </div>

          <aside className="pdp__aside">
            <div className="pdp__price-desktop">{priceCard}</div>
            <div className="pdp-card pdp-form">
              <LeadForm src={formSrc} origin={dealer.leadForm.origin} title={dealer.leadForm.title} />
              {lot && (
                <div className="pdp-lot">
                  <p className="pdp-lot__name">{lot.name}</p>
                  {lot.address && <p className="pdp-lot__address">{lot.address}</p>}
                  {lot.phone && <a className="pdp-lot__phone" href={telHref(lot.phone)}>{lot.phone}</a>}
                </div>
              )}
            </div>
          </aside>
        </div>

        {unit.description && (
          <section className="pdp-description">
            <h2>Description</h2>
            <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(unit.description) }} />
          </section>
        )}
      </div>

      {reviews.items.length > 0 && (
        <section className="reviews">
          <div className="page-width">
            <h2 className="reviews__heading">{reviews.heading}</h2>
            <p className="reviews__sub">{reviews.subheading}</p>
            <ul className="reviews__track">
              {reviews.items.map((r) => (
                <li key={r.name} className="review">
                  <blockquote>{r.text}</blockquote>
                  <p className="review__author">
                    <span className="review__avatar" aria-hidden="true">{r.name.charAt(0).toUpperCase()}</span>
                    <span>{r.name}<span className="review__stars" aria-label="5 stars">★★★★★</span></span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="page-width related">
          <h2>You may also like</h2>
          <ul className="unit-grid">
            {related.map((u) => <li key={u.handle}><UnitCard unit={u} dealer={dealer} /></li>)}
          </ul>
        </section>
      )}
    </>
  );
}
