import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandsWeCarry, InventorySlider, Locations, ServiceBoxes } from "@/components/hub/HubBlocks";
import { ListingView } from "@/components/listing/ListingView";
import { ModelCard } from "@/components/ModelCard";
import { UnitCard } from "@/components/UnitCard";
import { getCollectionModels, getModelCollection, getUnits, type Model, type ModelCollection, type Unit } from "@/lib/data";
import { getDealer } from "@/lib/dealers/current";
import type { DealerConfig } from "@/lib/dealers/types";
import {
  buildListing, getCollection, isFiltered, matchesCollection, modelFacets, modelPrice, parseQuery, unitFacets,
  type SearchParams,
} from "@/lib/listing";

type Props = { params: Promise<{ handle: string }>; searchParams: Promise<SearchParams> };

/** Models shown per child grid on a hub page before "View all". */
const HUB_SECTION_MAX = 8;

/**
 * /collections/{handle}: an inventory collection (units, live template `shop-trailers`),
 * a model grid (`build-trailers`) or a model hub (`bold-grid`). Inventory wins on a clash.
 */
async function load(props: Props) {
  const handle = (await props.params).handle.toLowerCase();
  const sp = await props.searchParams;
  const dealer = await getDealer();

  const col = getCollection(dealer, handle);
  if (col) {
    const facets = unitFacets(dealer);
    const base = { path: `/collections/${col.handle}`, defaultSort: col.defaultSort };
    const q = parseQuery(facets, base, sp);
    const units = (await getUnits(dealer)).filter((u) => matchesCollection(u, col));
    return { kind: "inventory", dealer, col, base, facets, q, listing: buildListing(units, facets, dealer.unitsPerPage, q) } as const;
  }

  const mc = await getModelCollection(dealer, handle);
  if (!mc) notFound();
  if (mc.kind === "hub") {
    const sections = await Promise.all((mc.children ?? []).map(async (c) => {
      const child = await getModelCollection(dealer, c.handle);
      return { ...c, collection: child, models: child ? await getCollectionModels(dealer, child) : [] };
    }));
    const invCol = mc.inventoryCollection ? getCollection(dealer, mc.inventoryCollection) : undefined;
    const inventory = invCol ? { title: invCol.title, href: `/collections/${invCol.handle}`, units: (await getUnits(dealer)).filter((u) => matchesCollection(u, invCol)) } : undefined;
    return { kind: "hub", dealer, mc, sections, inventory } as const;
  }
  // Layout settings: which filters, in what order, and the default sort for model grids.
  const set = dealer.layout.collection;
  const facets = set.modelFilters.flatMap((id) => modelFacets(dealer).filter((f) => f.id === id));
  const base = { path: `/collections/${mc.handle}`, defaultSort: set.modelSort as ModelCollection["defaultSort"] };
  const q = parseQuery(facets, base, sp);
  // Listings read `price` (lowest variant; 0 = on quote) for sorting and the price filter.
  const models = (await getCollectionModels(dealer, mc)).map((m) => Object.assign(m, { price: modelPrice(m) }));
  return { kind: "grid", dealer, mc, base, facets, q, listing: buildListing(models, facets, dealer.unitsPerPage, q) } as const;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const data = await load(props);
  const { dealer } = data;
  if (data.kind === "hub") {
    return {
      title: data.mc.title,
      description: `Explore ${data.mc.title.toLowerCase()} at ${dealer.name}: ${data.sections.map((s) => s.title).join(", ")}.`,
      alternates: { canonical: `/collections/${data.mc.handle}` },
    };
  }
  const { q, listing } = data;
  const title = data.kind === "inventory" ? data.col.title : data.mc.title;
  const seo = data.kind === "inventory" ? data.col.seo : undefined;
  const page = listing.page > 1 ? `?page=${listing.page}` : "";
  const description = seo?.description ?? (data.kind === "inventory"
    ? `Shop ${listing.total} ${title.replace(/ inventory$/i, "").toLowerCase()} in stock and on order at ${dealer.name}.`
    : `Build and price ${listing.total} ${title.toLowerCase()} at ${dealer.name}. Compare specs and list prices, then get a quote.`);
  return {
    title: seo?.title ? { absolute: seo.title } : title, // the layout adds " | dealer"
    description,
    alternates: { canonical: `${data.base.path}${page}` },
    // Filtered views stay usable and linkable but out of search results; the plain pages are indexed.
    robots: isFiltered(q) ? { index: false, follow: true } : undefined,
  };
}

export default async function CollectionPage(props: Props) {
  const data = await load(props);
  if (data.kind === "hub") return <Hub dealer={data.dealer} mc={data.mc} sections={data.sections} inventory={data.inventory} />;
  if (data.kind === "inventory") {
    const { dealer, col, base, facets, q, listing } = data;
    return (
      <ListingView title={col.title} base={base} facets={facets} q={q} listing={listing} description={col.description}
        cards={listing.items.map((u, i) => <UnitCard key={u.handle} unit={u} dealer={dealer} priority={i < 3} />)}
        emptyLink={{ href: "/collections/shop-trailers", text: "Shop all trailer inventory" }} />
    );
  }
  const { dealer, mc, base, facets, q, listing } = data;
  return (
    <ListingView title={mc.title} base={base} facets={facets} q={q} listing={listing} description={mc.description} crossLinks={mc.crossLinks}
      openFilters={dealer.layout.collection.filtersOpen} priceFilter={dealer.layout.collection.modelPriceFilter}
      cards={listing.items.map((m, i) => <ModelCard key={m.handle} model={m} dealer={dealer} priority={i < 3} />)}
      emptyLink={{ href: "/collections/build-a-trailer", text: "See all models" }} />
  );
}

/** Hub page (live `main-collection-product-bold-grid`): tiles for each child grid, then a section per child. */
function Hub({ dealer, mc, sections, inventory }: {
  dealer: DealerConfig;
  mc: ModelCollection;
  sections: { title: string; handle: string; collection?: ModelCollection; models: Model[] }[];
  inventory?: { title: string; href: string; units: Unit[] };
}) {
  const shown = sections.filter((s) => s.collection);
  return (
    <div className="hub page-width">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{mc.title}</span>
      </nav>
      <div className="collection__head">
        <h1 className="collection__title hub__title">{mc.title}</h1>
        {mc.crossLinks && mc.crossLinks.length > 1 && (
          <nav className="cross-links" aria-label="Models or inventory">
            {mc.crossLinks.map((l) => <Link key={l.href} href={l.href} aria-current={l.current ? "page" : undefined}>{l.text}</Link>)}
          </nav>
        )}
      </div>
      <ul className="hub-tiles">
        {shown.map((s) => (
          <li key={s.handle} className="hub-tile">
            {/* Jump to the section below when it has models; otherwise open the category page. */}
            <Link href={s.models.length > 0 ? `#${s.handle}` : `/collections/${s.handle}`}>
              {s.collection?.image && <Image src={s.collection.image.url} alt="" width={s.collection.image.width} height={s.collection.image.height} sizes="130px" />}
              <span className="hub-tile__title">{s.title}</span>
              <span className="hub-tile__count">{s.models.length} {s.models.length === 1 ? "result" : "results"}</span>
            </Link>
          </li>
        ))}
      </ul>
      {shown.filter((s) => s.models.length > 0).map((s) => (
        <section key={s.handle} id={s.handle} className="hub-section" aria-labelledby={`${s.handle}-h`}>
          <h2 className="hub-section__title" id={`${s.handle}-h`}>
            <Link href={`/collections/${s.handle}`}>{s.title}</Link><small>({s.models.length})</small>
          </h2>
          <ul className="unit-grid">
            {s.models.slice(0, HUB_SECTION_MAX).map((m) => <li key={m.handle}><ModelCard model={m} dealer={dealer} cta="Learn More" /></li>)}
          </ul>
          {s.models.length > HUB_SECTION_MAX && (
            <p className="hub-section__more"><Link href={`/collections/${s.handle}`} className="button button--secondary">View all {s.models.length}</Link></p>
          )}
        </section>
      ))}
      <BrandsWeCarry dealer={dealer} models={shown.flatMap((s) => s.models)} />
      <ServiceBoxes dealer={dealer} />
      <Locations dealer={dealer} />
      {inventory && <InventorySlider dealer={dealer} {...inventory} />}
    </div>
  );
}
