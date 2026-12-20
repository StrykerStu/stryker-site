import Link from "next/link";
import { withoutColorCodes } from "@/lib/build-price/fromConfigs";
import { BuildAndPrice } from "@/components/build/BuildAndPrice";
import { PackageBuilder } from "@/components/build/PackageBuilder";
import { Gallery } from "@/components/Gallery";
import { LeadForm } from "@/components/LeadForm";
import { UnitCard } from "@/components/UnitCard";
import { InventoryCarousel } from "@/components/product/InventoryCarousel";
import { Pqr } from "@/components/product/Pqr";
import { ProductLineSpecs } from "@/components/product/ProductLineSpecs";
import { Reviews } from "@/components/product/Reviews";
import type { BuildPriceFile } from "@/lib/build-price/types";
import { getModelCollection, getModelCrumb, getModelUnits, getPackage, getUnits, type Model } from "@/lib/data";
import type { DealerConfig } from "@/lib/dealers/types";
import { moneyWhole } from "@/lib/format";
import { getCollection, matchesCollection } from "@/lib/listing";


export function modelPriceRange(model: Model) {
  const prices = model.variants.map((v) => v.price).filter((p) => p > 0);
  return prices.length ? { low: Math.min(...prices), high: Math.max(...prices) } : null;
}

/**
 * A model (build-to-order) page, after the live `main-product-line-specs` section:
 * gallery, the build & price configurator (or specs and quote when the model has no
 * price file), Product Details, in-stock units of the model, testimonials.
 */
export async function ModelProduct({ dealer, model, file, variant, hitch, length }: {
  dealer: DealerConfig; model: Model; file?: BuildPriceFile; variant?: string;
  /** Package pages: ?hitch=pintle&length=16 preselects. */
  hitch?: string; length?: number;
}) {
  const { priceQualifyReserve: pqr, reviews } = dealer.productPage;
  const collection = model.inventoryCollection ? getCollection(dealer, model.inventoryCollection) : undefined;
  const units = collection
    ? (await getUnits(dealer)).filter((u) => matchesCollection(u, collection))
    : await getModelUnits(dealer, model);
  const range = modelPriceRange(model);
  const formSrc = `${dealer.leadForm.src}${model.leadFormRef ? `&${dealer.leadForm.refParam}=${encodeURIComponent(model.leadFormRef)}` : ""}`;
  // ?variant= may name a SKU or a Config #; the configurator keys variants by Config # when built from configurations.
  const want = variant?.toLowerCase();
  const picked = want ? model.variants.find((v) => v.sku?.toLowerCase() === want || v.configCode?.toLowerCase() === want) : undefined;
  const initialSku = picked && (file?.variants.some((x) => x.sku === picked.configCode) ? picked.configCode : picked.sku);
  const pkg = model.package ? await getPackage(dealer, model.package) : undefined;
  // No inventory listing for this model on this dealer: the crumb points at its model listing instead.
  const modelCrumb = collection ? undefined : (await getModelCrumb(dealer, model)) ?? (await getModelCollection(dealer, "build-a-trailer"));
  const quoteForm = { src: formSrc, origin: dealer.leadForm.origin, title: dealer.leadForm.title };
  const specs = model.details.filter((g) => !g.options);
  const optionSpecs = model.details.filter((g) => g.options);
  const inv = dealer.productPage.lineSpecs.inventoryCarousel;
  const shown = units.slice(0, dealer.layout.productPage.inventoryMax);
  const inventory = units.length > 0 && (
    <InventoryCarousel
      heading={inv.heading}
      count={units.length === 1 ? inv.countOne : inv.countMany.replace("{n}", String(units.length))}
      viewAll={collection ? { href: `/collections/${collection.handle}`, label: inv.viewAll } : undefined}>
      {shown.map((u) => <UnitCard key={u.handle} unit={u} dealer={dealer} />)}
    </InventoryCarousel>
  );

  // Live `product-line-specs` template: no options, so no configurator.
  if (model.template === "product-line-specs" && !file && !model.package) {
    return (
      <>
        <ProductLineSpecs dealer={dealer} model={model} formSrc={formSrc}
          inventoryHref={collection ? `/collections/${collection.handle}` : undefined} />
        {inventory}
        <Reviews reviews={reviews} link={reviewLink(dealer)} />
      </>
    );
  }

  // Live `build-and-price-line` with the v2 configurator, in the same page shell.
  if (file && !model.package && dealer.layout.productPage.buildV2.includes(model.handle)) {
    const hub = await getModelCrumb(dealer, model);
    return (
      <>
        <ProductLineSpecs dealer={dealer} model={model} formSrc={formSrc}
          crumbTarget={hub ? { href: `/collections/${hub.handle}`, title: hub.title } : undefined}
          build={
            <BuildAndPrice
              defaultColor={dealer.layout.productPage.buildDefaultColor}
              file={file}
              shopVariants={model.variants.map((v) => ({ sku: v.sku, length: v.length, price: v.price }))}
              productTitle={model.title}
              form={quoteForm}
              initialSku={initialSku}
              after={pqr && <Pqr pqr={pqr} />}
              v2={dealer.productPage.buildV2}
            />
          } />
        {inventory}
        <Reviews reviews={reviews} link={reviewLink(dealer)} />
      </>
    );
  }

  // A lone photo sits in the main column beside the build summary instead of spanning the page (owner).
  const solo = model.images.length <= 1;
  const gallery = <Gallery images={model.images} title={model.title} />;

  return (
    <>
      <div className="page-width pdp">
        <nav aria-label="Breadcrumb" className="breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">›</span>
          {collection ? <Link href={`/collections/${collection.handle}`}>{model.category ?? collection.title}</Link>
            : modelCrumb ? <Link href={`/collections/${modelCrumb.handle}`}>{modelCrumb.title}</Link>
            : <span>{model.category ?? "Build a Trailer"}</span>}
        </nav>

        <header className="pdp__header">
          {model.brand && <p className="pdp__brand">{model.brand}</p>}
          <h1 className="pdp__title">{model.title}</h1>
        </header>

        {!solo && gallery}

        {model.package && pkg && pkg.trailers.length > 0 ? (
          <PackageBuilder
            defaultColor={dealer.layout.productPage.buildDefaultColor}
            heading={model.package.heading}
            subheading={model.package.subheading}
            trailers={pkg.trailers}
            bin={pkg.bin}
            maxBins={model.package.maxBins}
            binNote={model.package.binNote}
            productTitle={model.title}
            form={quoteForm}
            initialHitch={hitch}
            initialLength={length}
            disclaimer={dealer.productPage.labels.packageNote}
            after={pqr && <Pqr pqr={pqr} />}
            before={solo ? gallery : undefined}
          />
        ) : file ? (
          <BuildAndPrice
            defaultColor={dealer.layout.productPage.buildDefaultColor}
            file={file}
            shopVariants={model.variants.map((v) => ({ sku: v.sku, length: v.length, price: v.price }))}
            productTitle={model.title}
            form={quoteForm}
            initialSku={initialSku}
            after={pqr && <Pqr pqr={pqr} />}
            before={solo ? gallery : undefined}
          />
        ) : (
          <div className="pdp__grid">
            <div className="pdp__info">
              {solo && gallery}
              {range && (
                <div className="pdp-card pdp-price">
                  <div className="pdp-price__row pdp-price__total">
                    <span className="pdp-price__label">Starting at</span>
                    <span className="pdp-price__value">{moneyWhole(range.low)}</span>
                  </div>
                  <small className="pdp-price__tax">{dealer.productPage.labels.taxNote}</small>
                </div>
              )}
              {pqr && <Pqr pqr={pqr} />}
            </div>
            <aside className="pdp__aside">
              <div className="pdp-card pdp-form">
                <LeadForm src={formSrc} origin={dealer.leadForm.origin} title={dealer.leadForm.title} />
              </div>
            </aside>
          </div>
        )}

        <ModelVideo url={model.video} title={model.title} />
        <ModelCards cards={model.cards ?? []} brand={model.brand} brandLogo={model.brandLogo} />

        {specs.length > 0 && (
          <section className="model-specs" aria-labelledby="model-specs">
            <h2 id="model-specs">Product Details</h2>
            <div className="model-specs__grid">
              {specs.map((g, i) => <SpecGroupView key={g.title + i} group={g} />)}
            </div>
            {optionSpecs.length > 0 && (
              <>
                <h3 className="model-specs__options">Options</h3>
                <div className="model-specs__grid">
                  {optionSpecs.map((g, i) => <SpecGroupView key={g.title + i} group={g} />)}
                </div>
              </>
            )}
          </section>
        )}
      </div>

      {inventory}

      <Reviews reviews={reviews} link={reviewLink(dealer)} />
    </>
  );
}

function SpecGroupView({ group }: { group: Model["details"][number] }) {
  return (
    <div className="model-specs__group">
      <h3>{group.title}</h3>
      <dl>
        {group.rows.map((r, i) => (
          <div key={r.label + i}>
            <dt>{r.label}</dt>
            <dd>{withoutColorCodes(r.value).split("\n").map((line, j) => <span key={j}>{line}</span>)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The live "Write A Review" button under the testimonials, when the dealer has a review link. */
export function reviewLink(dealer: DealerConfig) {
  const t = dealer.home.testimonials;
  // Product pages show it as the live red WRITE A REVIEW button.
  return t.reviewUrl ? { href: t.reviewUrl, label: "Write A Review", primary: true } : undefined;
}

/** YouTube id from a watch, youtu.be, shorts or embed link. */
function youtubeId(url: string): string | undefined {
  const m = url.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/)([\w-]{11})/);
  return m?.[1];
}

export function ModelVideo({ url, title }: { url?: string; title: string }) {
  const id = url && youtubeId(url);
  if (!id) return null;
  return (
    <section className="model-video" aria-label="Video">
      <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={`${title} video`} loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
    </section>
  );
}

/** Feature cards from the catalog. A card without a photo shows the brand logo, or the brand name. */
export function ModelCards({ cards, brand, brandLogo, heading = "Features" }: { cards: NonNullable<Model["cards"]>; brand?: string; brandLogo?: string; heading?: string }) {
  if (!cards.length) return null;
  return (
    <section className="model-cards" aria-labelledby="model-cards">
      <h2 id="model-cards">{heading}</h2>
      <ul className="model-cards__grid">
        {cards.map((c, i) => (
          <li key={c.title + i} className="model-card">
            <div className="model-card__media">
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image.url} alt={c.image.alt ?? c.title} width={c.image.width} height={c.image.height} loading="lazy" />
              ) : brandLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="model-card__logo" src={brandLogo} alt={brand ?? ""} loading="lazy" />
              ) : (
                <span className="model-card__brand">{brand}</span>
              )}
            </div>
            <div className="model-card__body">
              <h3>{c.title}</h3>
              {c.description && <p>{c.description}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
