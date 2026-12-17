import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { BrandPage, type BrandSection } from "@/components/pages/BrandPage";
import { AboutPage, CareersPage, FinancePage, JobPage, ServicePage } from "@/components/pages/InfoPages";
import { LocationPage } from "@/components/pages/LocationPage";
import { LocationsPage } from "@/components/pages/LocationsPage";
import { getCollectionModels, getModelCollection, getPage, getUnits, type Model, type SitePage } from "@/lib/data";
import { getDealer } from "@/lib/dealers/current";
import type { DealerConfig } from "@/lib/dealers/types";
import { sanitizeRichHtml } from "@/lib/html";
import { getCollection, matchesCollection } from "@/lib/listing";

type Props = { params: Promise<{ handle: string }> };

/** The model menu the brand pages walk (live: main-menu link to /collections/build-a-trailer). */
const MODELS_MENU_URL = "/collections/build-a-trailer";

const handleize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** A brand's models in each model grid of the "Trailer Info" menu (a hub counts all its child grids). */
async function brandSections(dealer: DealerConfig, brand: string): Promise<BrandSection[]> {
  const menu = dealer.menus.main.find((l) => l.url === MODELS_MENU_URL)?.links ?? [];
  const sections = await Promise.all(menu.map(async (link) => {
    const handle = link.url.replace(/^\/collections\//, "");
    if (link.url === MODELS_MENU_URL) return undefined;
    const collection = await getModelCollection(dealer, handle);
    if (!collection) return undefined;
    let models: Model[];
    if (collection.kind === "hub") {
      const children = await Promise.all((collection.children ?? []).map(async (c) => {
        const child = await getModelCollection(dealer, c.handle);
        return child ? getCollectionModels(dealer, child) : [];
      }));
      models = [...new Map(children.flat().map((m) => [m.handle, m])).values()];
    } else {
      models = await getCollectionModels(dealer, collection);
    }
    return { title: link.title, anchor: handleize(collection.title), collection, models: models.filter((m) => m.brand?.trim().toLowerCase() === brand) };
  }));
  return sections.filter((s): s is BrandSection => !!s);
}

async function load(props: Props) {
  const dealer = await getDealer();
  const page = await getPage(dealer, (await props.params).handle);
  if (!page) notFound();
  // Location pages for lots not in the live Locations list redirect there (owner, 17 December 2026).
  if (page.kind === "location" && !page.location.active) permanentRedirect("/pages/locations");
  if (page.kind === "redirect") permanentRedirect(page.to);
  return { dealer, page };
}

function describe(page: Exclude<SitePage, { kind: "redirect" }>, dealer: DealerConfig): string {
  switch (page.kind) {
    case "location": {
      const l = page.location;
      return `Visit ${dealer.name} in ${l.name}${l.address ? ` at ${l.address}` : ""}. Shop trailers in stock, service, parts and financing.`;
    }
    case "locations": return page.subtitle;
    case "brand": return `Shop ${page.title} trailers at ${dealer.name}: build and price models, compare specs and get a quote.`;
    case "content":
    case "about": return sanitizeRichHtml(page.bodyHtml).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
    case "finance": return `${page.form.title} with ${dealer.name}: a soft credit inquiry with zero credit impact. Finance, lease or rent to own your trailer.`;
    case "service": return page.banner.subtitle;
    case "careers": return `Careers at ${dealer.name}: open positions in trailer sales, service and customer care.`;
    case "job": return `${page.title}: a job opening at ${dealer.name}.`;
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { dealer, page } = await load(props);
  const title = page.kind === "location" ? page.location.name : page.title;
  return {
    title: page.seo?.title ? { absolute: page.seo.title } : title, // the layout adds " | dealer"
    description: page.seo?.description ?? describe(page, dealer),
    alternates: { canonical: `/pages/${page.handle}` },
  };
}

/** Structured data for a lot: a dealer with its address, phone and hours. */
function locationJsonLd(dealer: DealerConfig, page: Extract<SitePage, { kind: "location" }>) {
  const l = page.location;
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: `${dealer.name}: ${l.name}`,
    url: `https://${dealer.domains[0]}/pages/${page.handle}`,
    ...(l.address && { address: l.address }),
    ...(l.phone && { telephone: l.phone }),
    ...(l.email && { email: l.email }),
    ...(l.banner && { image: l.banner.url }),
    ...(l.social && { sameAs: Object.values(l.social) }),
  };
}

export default async function Page(props: Props) {
  const { dealer, page } = await load(props);
  switch (page.kind) {
    case "location": {
      const col = page.location.collection ? getCollection(dealer, page.location.collection) : undefined;
      const inventory = col ? { title: col.title, href: `/collections/${col.handle}`, units: (await getUnits(dealer)).filter((u) => matchesCollection(u, col)) } : undefined;
      return (
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(locationJsonLd(dealer, page)).replace(/</g, "\\u003c") }} />
          <LocationPage dealer={dealer} title={page.title} bodyHtml={page.bodyHtml} location={page.location} inventory={inventory} />
        </>
      );
    }
    case "locations":
      return <LocationsPage dealer={dealer} page={page} />;
    case "brand":
      return <BrandPage dealer={dealer} title={page.title} sections={await brandSections(dealer, page.brand)} />;
    case "finance":
      return <FinancePage dealer={dealer} page={page} />;
    case "service":
      return <ServicePage dealer={dealer} page={page} />;
    case "about":
      return <AboutPage dealer={dealer} title={page.title} bodyHtml={page.bodyHtml} page={page} />;
    case "careers":
      return <CareersPage page={page} />;
    case "job":
      return <JobPage title={page.title} embed={page.embed} />;
    case "content":
      return (
        <div className="content-page page-width page-width--narrow">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">{page.title}</span>
          </nav>
          <h1 className="content-page__title">{page.title}</h1>
          <div className="rte" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(page.bodyHtml) }} />
        </div>
      );
  }
}
