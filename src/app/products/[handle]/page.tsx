import type { Metadata } from "next";
import { brandLabel } from "@/lib/brand";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { InvPackage } from "@/components/build/InvPackage";
import { Gallery } from "@/components/Gallery";
import { LeadForm } from "@/components/LeadForm";
import { UnitCard } from "@/components/UnitCard";
import { ModelCards, ModelProduct, ModelVideo, modelPriceRange, reviewLink } from "@/components/product/ModelProduct";
import { Pqr } from "@/components/product/Pqr";
import { Reviews } from "@/components/product/Reviews";
import { configsFile, withCatalogColors, withConfigSpecs } from "@/lib/build-price/fromConfigs";
import { findLot, getBuildPrice, getModel, getUnit, getUnitFeatures, getUnits, relatedUnits, type Model, type Unit } from "@/lib/data";
import { inventoryCollectionFor } from "@/lib/listing";
import { getDealer } from "@/lib/dealers/current";
import type { DealerConfig } from "@/lib/dealers/types";
import { money, telHref } from "@/lib/format";
import { sanitizeHtml } from "@/lib/html";
import { rollOffPackage } from "@/lib/rolloff";

type Props = { params: Promise<{ handle: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * /products/{handle} serves both inventory units and models (build-to-order lines), as on Shopify.
 * Unit first: unknown → 404, sold → its inventory collection (HANDOFF rule).
 */
async function load(handle: string) {
  const dealer = await getDealer();
  const key = handle.toLowerCase();
  const unit = await getUnit(dealer, key);
  if (unit) {
    if (unit.status === "Sold") permanentRedirect(`/collections/${inventoryCollectionFor(dealer, unit, findLot(dealer, unit.location)?.collection)}`);
    return { kind: "unit", dealer, unit } as const;
  }
  const found = await getModel(dealer, key);
  if (!found) notFound();
  const model = withCatalogColors(withConfigSpecs(found));
  // A Shopify price file when the model has one; otherwise the model's catalog configurations.
  // Swatches: the model's catalog colors when picked; otherwise the price file's (or the dealer's default).
  const palette = model.colors?.length ? model.colors.map((c): [string, string] => [c.name, c.hex]) : undefined;
  const shopFile = model.buildPrice ? await getBuildPrice(dealer, model.buildPrice) : undefined;
  const file = shopFile
    ? (palette ? { ...shopFile, palette, colors: null } : shopFile)
    : configsFile(model, palette ?? dealer.productPage.buildV2.palette);
  return { kind: "model", dealer, model, file } as const;
}

function modelMetadata(model: Model): Metadata {
  const range = modelPriceRange(model);
  const description = model.seo?.description ??
    `Build and price the ${model.title}${range ? `, from ${money(range.low)} list` : ""}. Pick a length, color and options and get a quote.`;
  const image = model.images[0];
  return {
    title: model.seo?.title ? { absolute: model.seo.title } : model.title,
    description,
    alternates: { canonical: `/products/${model.handle}` },
    openGraph: { title: model.title, description, type: "website", images: image ? [{ url: image.url, width: image.width, height: image.height }] : undefined },
  };
}

function modelJsonLd(dealer: DealerConfig, model: Model) {
  const range = modelPriceRange(model);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: model.title,
    brand: model.brand ? { "@type": "Brand", name: model.brand } : undefined,
    image: model.images.slice(0, 5).map((i) => i.url),
    offers: range ? {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: range.low.toFixed(2),
      highPrice: range.high.toFixed(2),
      offerCount: model.variants.length,
      seller: { "@type": "Organization", name: dealer.name },
    } : undefined,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const loaded = await load(handle);
  if (loaded.kind === "model") return modelMetadata(loaded.model);
  const { unit } = loaded;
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
    brand: unit.brand ? { "@type": "Brand", name: brandLabel(dealer, unit.brand) } : undefined,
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

export default async function ProductPage({ params, searchParams }: Props) {
  const { handle } = await params;
  const loaded = await load(handle);
  if (loaded.kind === "model") {
    const { dealer, model, file } = loaded;
    const q = await searchParams;
    const v = q.variant, hitch = q.hitch, length = Number(q.length) || undefined;
    const moved = dealer.movedVariants?.find((m) => {
      const val = q[m.param ?? "variant"];
      return m.from === model.handle && typeof val === "string" && m.variants.some((x) => x.toLowerCase() === val.toLowerCase());
    });
    if (moved) permanentRedirect(`/products/${moved.to}`);
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(modelJsonLd(dealer, model)) }} />
        <ModelProduct dealer={dealer} model={model} file={file} variant={typeof v === "string" ? v : undefined}
          hitch={typeof hitch === "string" ? hitch : undefined} length={length} />
      </>
    );
  }
  const { dealer, unit } = loaded;
  const { labels, priceQualifyReserve: pqr, reviews } = dealer.productPage;
  const lot = findLot(dealer, unit.location);
  const status = statusLine(unit);
  const etaText = eta(unit);
  const showSavings = unit.compareAtPrice != null && unit.compareAtPrice > unit.price;
  const formSrc = `${dealer.leadForm.src}${unit.leadFormRef ? `&${dealer.leadForm.refParam}=${encodeURIComponent(unit.leadFormRef)}` : ""}`;

  const allUnits = await getUnits(dealer);
  const pkg = unit.template === "inventory-rolloff" && dealer.rollOff ? rollOffPackage(dealer.rollOff, unit, allUnits) : null;
  const related = relatedUnits(unit, allUnits);
  // The model's Featured Video and Product Features, as the live inventory pages show them.
  const features = await getUnitFeatures(unit);

  // Bins carry their serial in the title ("… - #SR2-1155"); live shows it as the VIN until the feed sends one (1.40).
  const vinShown = unit.vin ?? (/\bbin\b/i.test(unit.title) ? unit.title.match(/#([A-Z0-9][A-Z0-9-]{2,})/i)?.[1] : undefined);

  const priceCard = (
    <div className="pdp-card pdp-price">
      {showSavings && (
        <>
          <div className="pdp-price__row">
            <span className="pdp-price__k pdp-price__k--msrp">{labels.msrp}</span>
            <s className="pdp-price__msrp">{money(unit.compareAtPrice!)}</s>
          </div>
          <div className="pdp-price__row">
            <span className="pdp-price__k">{labels.savings}</span>
            <span className="pdp-price__save">{money(unit.compareAtPrice! - unit.price)}</span>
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

  const details = (
    <>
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

      {pqr && <Pqr pqr={pqr} />}
    </>
  );

  const statusLineView = (
    <p className="pdp-status">
      <span className={`pdp-status__dot pdp-status__dot--${status.tone}`} aria-hidden="true" />
      <span className={`pdp-status__text pdp-status__text--${status.tone}`}>{status.text}</span>{" "}
      <strong>{lot?.name ?? unit.location}</strong>
      {etaText && <small className="pdp-status__eta">: ETA {etaText}</small>}
    </p>
  );

  // A lone photo sits in the main column beside the price and form instead of spanning the page (owner).
  const solo = unit.images.length <= 1;
  const gallery = <Gallery images={unit.images} title={unit.title} />;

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
          {unit.brand && <p className="pdp__brand">{brandLabel(dealer, unit.brand)}</p>}
          <h1 className="pdp__title">{unit.title}</h1>
        </header>

        {!solo && gallery}

        {pkg && dealer.rollOff ? (
          <>
            {statusLineView}
            <InvPackage
              data={pkg}
              heading={dealer.rollOff.heading}
              subheading={dealer.rollOff.subheading}
              form={{ src: formSrc, origin: dealer.leadForm.origin, title: dealer.leadForm.title }}
              disclaimer={labels.packageNote}
              after={pqr ? <div className="ipk-details"><Pqr pqr={pqr} /></div> : undefined}
              before={solo ? gallery : undefined}
            />
          </>
        ) : (
        <div className="pdp__grid">
          <div className="pdp__info">
            {solo && gallery}
            {statusLineView}

            {(unit.stockNumber || vinShown) && (
              <div className="pdp-pills">
                {unit.stockNumber && <span className="pdp-pill">Stock Number: <strong>{unit.stockNumber}</strong></span>}
                {vinShown && <span className="pdp-pill">VIN: <strong>{vinShown}</strong></span>}
              </div>
            )}

            {/* On phones the price card sits here, above the specs, as on live. */}
            <div className="pdp__price-mobile">{priceCard}</div>

            {details}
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
        )}

        {features?.video && (
          <section className="pdp-video" aria-labelledby="pdp-video-h">
            <h2 id="pdp-video-h">Featured Video</h2>
            <ModelVideo url={features.video} title={unit.title} />
          </section>
        )}
        {features && <ModelCards cards={features.cards} brand={unit.brand} heading="Product Features" />}

        {unit.description && (
          <section className="pdp-description">
            <h2>Description</h2>
            <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(unit.description) }} />
          </section>
        )}
      </div>

      <Reviews reviews={reviews} link={reviewLink(dealer)} />

      {related.length > 0 && (
        <section className="page-width related">
          <h2>You might also like</h2>
          <ul className="unit-grid related__grid">
            {related.map((u) => <li key={u.handle}><UnitCard unit={u} dealer={dealer} /></li>)}
          </ul>
        </section>
      )}
    </>
  );
}
