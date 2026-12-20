import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BrandsWeCarry, InventorySlider, ServiceBoxes } from "@/components/hub/HubBlocks";
import { Reviews } from "@/components/product/Reviews";
import { getCollectionModels, getModelCollection, getUnits, type Model, type ModelCollection } from "@/lib/data";
import { getDealer } from "@/lib/dealers/current";
import type { DealerConfig } from "@/lib/dealers/types";

export async function generateMetadata(): Promise<Metadata> {
  const dealer = await getDealer();
  return {
    title: { absolute: `${dealer.name} | Trailers for Sale, Financing and Delivery` },
    description: dealer.home.hero.text,
    alternates: { canonical: "/" },
  };
}

/** A model listing's models; a hub counts its child grids once each. */
async function listingModels(dealer: DealerConfig, col: ModelCollection): Promise<Model[]> {
  if (col.kind === "grid") return getCollectionModels(dealer, col);
  const children = await Promise.all((col.children ?? []).map(async (c) => {
    const child = await getModelCollection(dealer, c.handle);
    return child ? getCollectionModels(dealer, child) : [];
  }));
  return [...new Map(children.flat().map((m) => [m.handle, m])).values()];
}

/**
 * Home (live `templates/index.json`): video hero, trailer categories, brands, featured
 * inventory, testimonials, then the delivery / financing / customer service boxes.
 */
export default async function Home() {
  const dealer = await getDealer();
  const { hero, categories, featuredHeading, testimonials } = dealer.home;

  // Categories that are not built here yet, or hold none of this dealer's models, are left out.
  const tiles = (await Promise.all(categories.handles.map(async (h) => {
    const col = await getModelCollection(dealer, h);
    return col ? { col, count: (await listingModels(dealer, col)).length } : undefined;
  }))).filter((t): t is NonNullable<typeof t> => !!t && t.count > 0);

  // Live features a hand-picked list; those units have sold, so the newest units stand in.
  const featured = (await getUnits(dealer))
    .toSorted((a, b) => Date.parse(b.listedAt ?? "0") - Date.parse(a.listedAt ?? "0"))
    .slice(0, 12);

  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-hero-h">
        {hero.video ? (
          <video className="home-hero__media" autoPlay muted loop playsInline preload="metadata" poster={hero.poster.src} aria-hidden="true">
            {hero.video.map((v) => <source key={v.src} src={v.src} type="video/mp4" media={`(max-width: ${v.width}px)`} />)}
            <source src={hero.video[hero.video.length - 1].src} type="video/mp4" />
          </video>
        ) : (
          <Image className="home-hero__media" src={hero.poster.src} alt="" fill priority sizes="100vw" />
        )}
        <div className="home-hero__overlay" style={{ opacity: hero.overlay / 100 }} />
        <div className="page-width home-hero__content">
          <h1 id="home-hero-h" className="home-hero__title">{hero.heading}</h1>
          <p className="home-hero__text">{hero.text}</p>
          <p className="home-hero__buttons">
            {hero.buttons.map((b) => (
              <Link key={b.href} href={b.href} className={`button ${b.secondary ? "button--secondary home-hero__secondary" : "button--primary"}`}>{b.label}</Link>
            ))}
          </p>
        </div>
      </section>

      <div className="page-width">
        {tiles.length > 0 && (
          <section className="hub-block" aria-labelledby="home-cats-h">
            <h2 id="home-cats-h" className="hub-block__title">{categories.title}</h2>
            <ul className="home-cats">
              {tiles.map(({ col, count }, i) => (
                <li key={col.handle}>
                  <Link href={`/collections/${col.handle}`} className="home-cat">
                    {col.image && <Image src={col.image.url} alt="" width={col.image.width} height={col.image.height} sizes="(min-width: 990px) 33vw, 50vw" priority={i < 3} />}
                    <span className="home-cat__title">{col.title}</span>
                    <span className="home-cat__count">{count} {count === 1 ? "model" : "models"}</span>
                    <span className="home-cat__cta">Shop now →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <BrandsWeCarry dealer={dealer} />
        <InventorySlider dealer={dealer} title={featuredHeading} href="/collections/shop-trailers" units={featured} />
      </div>

      <div className="home__reviews">
        <Reviews reviews={{ heading: testimonials.heading, subheading: testimonials.subheading, items: testimonials.items }}
          link={testimonials.reviewUrl ? { href: testimonials.reviewUrl, label: testimonials.reviewLabel ?? "Write a review" } : undefined} />
      </div>

      <div className="page-width home__services">
        <ServiceBoxes dealer={dealer} />
      </div>
    </div>
  );
}
