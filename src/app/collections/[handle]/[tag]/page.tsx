import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ListingView } from "@/components/listing/ListingView";
import { UnitCard } from "@/components/UnitCard";
import { getModelCollection, getUnits } from "@/lib/data";
import { getDealer } from "@/lib/dealers/current";
import { buildListing, getCollection, isFiltered, matchesCollection, parseQuery, unitFacets, type SearchParams } from "@/lib/listing";

type Props = { params: Promise<{ handle: string; tag: string }>; searchParams: Promise<SearchParams> };

/** Shopify's tag handle: lowercase, runs of anything but letters and digits become "-". */
const tagHandle = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * /collections/{handle}/{tag}: the collection's units with that tag, as Shopify serves tag URLs.
 * A tag no unit carries (e.g. the live menu's "Roll-off-Trailer-Packages") goes to the whole collection
 * instead of an empty page. A temporary redirect, since the tag may be used again.
 */
async function load(props: Props) {
  const { handle, tag } = await props.params;
  const dealer = await getDealer();
  const col = getCollection(dealer, handle.toLowerCase());
  if (!col) {
    if (await getModelCollection(dealer, handle.toLowerCase())) redirect(`/collections/${handle.toLowerCase()}`);
    notFound();
  }
  const want = tagHandle(decodeURIComponent(tag));
  const all = await getUnits(dealer);
  const tagName = all.flatMap((u) => u.tags ?? []).find((t) => tagHandle(t) === want);
  if (!tagName) redirect(`/collections/${col.handle}`);
  const facets = unitFacets(dealer);
  const base = { path: `/collections/${col.handle}/${want}`, defaultSort: col.defaultSort };
  const q = parseQuery(facets, base, await props.searchParams);
  const units = all.filter((u) => matchesCollection(u, col) && (u.tags ?? []).some((t) => tagHandle(t) === want));
  return { dealer, col, tagName, base, facets, q, listing: buildListing(units, facets, dealer.unitsPerPage, q) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { dealer, col, tagName, base, q, listing } = await load(props);
  return {
    title: `${col.title}: ${tagName}`,
    description: `Shop ${listing.total} ${tagName.toLowerCase()} in ${col.title.toLowerCase()} at ${dealer.name}.`,
    alternates: { canonical: base.path },
    robots: isFiltered(q) ? { index: false, follow: true } : undefined,
  };
}

export default async function CollectionTagPage(props: Props) {
  const { dealer, col, tagName, base, facets, q, listing } = await load(props);
  return (
    <ListingView title={`${col.title}: ${tagName}`} base={base} facets={facets} q={q} listing={listing} description={col.description}
      cards={listing.items.map((u, i) => <UnitCard key={u.handle} unit={u} dealer={dealer} priority={i < 3} />)}
      emptyLink={{ href: `/collections/${col.handle}`, text: `See all ${col.title.toLowerCase()}` }} />
  );
}
