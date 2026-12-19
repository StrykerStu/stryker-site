import Link from "next/link";
import type { ReactNode } from "react";
import { ListingFilters, type FilterGroup } from "@/components/ListingFilters";
import { Pagination } from "@/components/Pagination";
import { money } from "@/lib/format";
import { sanitizeHtml } from "@/lib/html";
import {
  PRICE_MAX_PARAM, PRICE_MIN_PARAM, SORT_OPTIONS, isFiltered, listingHref,
  type Facet, type Listing, type ListingBase, type ListingQuery,
} from "@/lib/listing";

/** Filter groups open by default (live: the first three). Groups with an active filter always open. */
const OPEN_BY_DEFAULT = 3;

interface Props<T> {
  title: string;
  base: ListingBase;
  facets: Facet<T>[];
  q: ListingQuery;
  listing: Listing<T>;
  cards: ReactNode[];
  /** "View Models" / "Shop Inventory" switch. */
  crossLinks?: { text: string; href: string; current: boolean }[];
  description?: string;
  emptyLink: { href: string; text: string };
  /** Filter ids open by default; without it, the first three are. */
  openFilters?: string[];
  /** Show the price filter (default yes). */
  priceFilter?: boolean;
}

/** A filtered, sorted, paged listing: shared by inventory and model collections. */
export function ListingView<T>({ title, base, facets, q, listing, cards, crossLinks, description, emptyLink, openFilters, priceFilter = true }: Props<T>) {
  const href = (change: Parameters<typeof listingHref>[3]) => listingHref(facets, base, q, change);
  const visible = listing.facets.filter((f) => f.values.length > 1 || f.activeCount > 0);
  const groups: FilterGroup[] = visible.map((f, i) => ({
    id: f.config.id,
    label: f.config.label,
    param: f.config.param,
    values: f.values,
    activeCount: f.activeCount,
    open: f.activeCount > 0 || (openFilters ? openFilters.includes(f.config.id) : i < OPEN_BY_DEFAULT),
  }));
  const pills = listing.facets.flatMap((f) =>
    f.values.filter((v) => v.active).map((v) => ({ label: `${f.config.label}: ${v.value}`, href: href({ toggle: { facet: f.config.id, value: v.value } }) })),
  );
  if (q.priceMin != null || q.priceMax != null) {
    const label = q.priceMax != null ? `${money(q.priceMin ?? 0)} - ${money(q.priceMax)}` : `${money(q.priceMin ?? 0)} and up`;
    pills.push({ label, href: href({ clearPrice: true }) });
  }

  return (
    <div className="collection page-width">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{title}</span>
      </nav>
      <div className="collection__head">
        <h1 className="collection__title">{title}</h1>
        {crossLinks && crossLinks.length > 1 && (
          <nav className="cross-links" aria-label="Models or inventory">
            {[...crossLinks].sort((a, b) => Number(b.text === "View Models") - Number(a.text === "View Models")).map((l) => (
              <Link key={l.href} href={l.href} aria-current={l.current ? "page" : undefined}>{l.text}</Link>
            ))}
          </nav>
        )}
      </div>

      <div className="collection__layout">
        <aside className="collection__sidebar">
          <ListingFilters
            action={base.path}
            groups={groups}
            pills={pills}
            removeAllHref={href({ clearFacets: true })}
            showPrice={priceFilter}
            price={{ minParam: PRICE_MIN_PARAM, maxParam: PRICE_MAX_PARAM, min: q.priceMin, max: q.priceMax, bounds: listing.priceBounds }}
            sort={{ value: q.sort, defaultValue: base.defaultSort, options: SORT_OPTIONS }}
          />
        </aside>

        <section className="collection__results" aria-label="Results">
          {listing.total > 0 ? (
            <>
              <p className="collection__count" role="status">
                <strong>{listing.from} - {listing.to}</strong> of {listing.total} {listing.total === 1 ? "result" : "results"}
              </p>
              <ul className="unit-grid">{cards.map((c, i) => <li key={i}>{c}</li>)}</ul>
              <Pagination page={listing.page} pages={listing.pages} href={(p) => href({ page: p })} />
            </>
          ) : (
            <div className="collection__empty" role="status">
              <h2>No products found</h2>
              <p>
                {isFiltered(q) ? (
                  <>Use fewer filters or <Link href={href({ clearFacets: true })}>remove all</Link></>
                ) : (
                  <>Nothing here right now. <Link href={emptyLink.href}>{emptyLink.text}</Link></>
                )}
              </p>
            </div>
          )}
        </section>
      </div>

      {description && <section className="collection__description" dangerouslySetInnerHTML={{ __html: sanitizeHtml(description) }} />}
    </div>
  );
}
