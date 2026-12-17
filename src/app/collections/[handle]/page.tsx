import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingFilters, type FilterGroup } from "@/components/ListingFilters";
import { Pagination } from "@/components/Pagination";
import { UnitCard } from "@/components/UnitCard";
import { getUnits } from "@/lib/data";
import { getDealer } from "@/lib/dealers/current";
import { sanitizeHtml } from "@/lib/html";
import {
  PRICE_MAX_PARAM,
  PRICE_MIN_PARAM,
  SORT_OPTIONS,
  buildListing,
  getCollection,
  isFiltered,
  listingHref,
  matchesCollection,
  parseQuery,
  type SearchParams,
} from "@/lib/listing";
import { money } from "@/lib/format";

type Props = { params: Promise<{ handle: string }>; searchParams: Promise<SearchParams> };

/** Filter groups open by default (live: the first three). Groups with an active filter always open. */
const OPEN_BY_DEFAULT = 3;

async function load(props: Props) {
  const { handle } = await props.params;
  const dealer = await getDealer();
  const col = getCollection(dealer, handle.toLowerCase());
  if (!col) notFound();
  const q = parseQuery(dealer, col, await props.searchParams);
  const units = (await getUnits(dealer)).filter((u) => matchesCollection(u, col));
  return { dealer, col, q, listing: buildListing(dealer, units, q) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { dealer, col, q, listing } = await load(props);
  const page = listing.page > 1 ? `?page=${listing.page}` : "";
  return {
    title: col.seo?.title ?? `${col.title} | ${dealer.name}`,
    description:
      col.seo?.description ??
      `Shop ${listing.total} ${col.title.replace(/ inventory$/i, "").toLowerCase()} in stock and on order at ${dealer.name}.`,
    alternates: { canonical: `/collections/${col.handle}${page}` },
    // Filtered views stay usable and linkable but out of search results; the plain pages are indexed.
    robots: isFiltered(q) ? { index: false, follow: true } : undefined,
  };
}

export default async function CollectionPage(props: Props) {
  const { dealer, col, q, listing } = await load(props);

  const visible = listing.facets.filter((f) => f.values.length > 1 || f.activeCount > 0);
  const groups: FilterGroup[] = visible.map((f, i) => ({
    id: f.config.id,
    label: f.config.label,
    param: f.config.param,
    values: f.values,
    activeCount: f.activeCount,
    open: f.activeCount > 0 || i < OPEN_BY_DEFAULT,
  }));

  const pills = listing.facets.flatMap((f) =>
    f.values
      .filter((v) => v.active)
      .map((v) => ({ label: `${f.config.label}: ${v.value}`, href: listingHref(dealer, col, q, { toggle: { facet: f.config.id, value: v.value } }) })),
  );
  if (q.priceMin != null || q.priceMax != null) {
    const label = q.priceMax != null ? `${money(q.priceMin ?? 0)} - ${money(q.priceMax)}` : `${money(q.priceMin ?? 0)} and up`;
    pills.push({ label, href: listingHref(dealer, col, q, { clearPrice: true }) });
  }

  return (
    <div className="collection page-width">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{col.title}</span>
      </nav>
      <h1 className="collection__title">{col.title}</h1>

      <div className="collection__layout">
        <aside className="collection__sidebar">
          <ListingFilters
            action={`/collections/${col.handle}`}
            groups={groups}
            pills={pills}
            removeAllHref={listingHref(dealer, col, q, { clearFacets: true })}
            price={{ minParam: PRICE_MIN_PARAM, maxParam: PRICE_MAX_PARAM, min: q.priceMin, max: q.priceMax, bounds: listing.priceBounds }}
            sort={{ value: q.sort, defaultValue: col.defaultSort, options: SORT_OPTIONS }}
          />
        </aside>

        <section className="collection__results" aria-label="Results">
          {listing.total > 0 ? (
            <>
              <p className="collection__count" role="status">
                <strong>
                  {listing.from} - {listing.to}
                </strong>{" "}
                of {listing.total} {listing.total === 1 ? "result" : "results"}
              </p>
              <ul className="unit-grid">
                {listing.items.map((u, i) => (
                  <li key={u.handle}>
                    <UnitCard unit={u} dealer={dealer} priority={i < 3} />
                  </li>
                ))}
              </ul>
              <Pagination page={listing.page} pages={listing.pages} href={(p) => listingHref(dealer, col, q, { page: p })} />
            </>
          ) : (
            <div className="collection__empty" role="status">
              <h2>No products found</h2>
              <p>
                {isFiltered(q) ? (
                  <>
                    Use fewer filters or <Link href={listingHref(dealer, col, q, { clearFacets: true })}>remove all</Link>
                  </>
                ) : (
                  <>
                    Nothing here right now. <Link href="/collections/shop-trailers">Shop all trailer inventory</Link>
                  </>
                )}
              </p>
            </div>
          )}
        </section>
      </div>

      {col.description && (
        <section
          className="collection__description"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(col.description) }}
        />
      )}
    </div>
  );
}
