import Image from "next/image";
import Link from "next/link";
import { ModelCard } from "@/components/ModelCard";
import type { Model, ModelCollection } from "@/lib/data";
import type { DealerConfig } from "@/lib/dealers/types";

export interface BrandSection {
  title: string;
  /** Anchor on this page (live: the collection title, handleized). */
  anchor: string;
  collection: ModelCollection;
  models: Model[];
}

/**
 * A brand's page (live `page.brand-landing-page`): a card per model grid that has the brand's
 * models, then those models grouped by grid. Brands with no models get the live message.
 */
export function BrandPage({ dealer, title, sections }: { dealer: DealerConfig; title: string; sections: BrandSection[] }) {
  const shown = sections.filter((s) => s.models.length > 0);
  return (
    <div className="brand-page page-width">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{title}</span>
      </nav>
      <h1 className="collection__title brand-page__title">{title}</h1>
      {shown.length > 0 ? (
        <>
          <ul className="hub-tiles">
            {shown.map((s) => (
              <li key={s.anchor} className="hub-tile">
                <a href={`#${s.anchor}`}>
                  {s.collection.image && (
                    <Image src={s.collection.image.url} alt="" width={s.collection.image.width} height={s.collection.image.height} sizes="(min-width: 990px) 20vw, 45vw" />
                  )}
                  <span className="hub-tile__title">{s.title}</span>
                  <span className="hub-tile__count">{s.models.length} {s.models.length === 1 ? "result" : "results"}</span>
                </a>
              </li>
            ))}
          </ul>
          {shown.map((s) => (
            <section key={s.anchor} id={s.anchor} className="hub-section" aria-labelledby={`${s.anchor}-h`}>
              <h2 className="hub-section__title" id={`${s.anchor}-h`}>
                <Link href={`/collections/${s.collection.handle}`}>{s.title}</Link>
              </h2>
              <ul className="unit-grid">
                {s.models.map((m) => <li key={m.handle}><ModelCard model={m} dealer={dealer} /></li>)}
              </ul>
            </section>
          ))}
        </>
      ) : (
        <p className="brand-page__empty">
          No trailers are currently available for this brand. Please <Link href="/collections/shop-trailers">click here</Link> to view all of our inventory.
        </p>
      )}
    </div>
  );
}
