import Image from "next/image";
import Link from "next/link";
import type { DealerConfig } from "@/lib/dealers/types";
import type { Model } from "@/lib/data";
import { moneyWhole } from "@/lib/format";
import { modelPrice } from "@/lib/listing";

/**
 * A model on a model listing, after the live `card-product-custom` snippet: photo, brand, title,
 * up to six spec glances, "Starting at" (left out when the model is priced on quote) and a button.
 */
export function ModelCard({ model, dealer, cta = "See Details", priority = false }: { model: Model; dealer: DealerConfig; cta?: string; priority?: boolean }) {
  const image = model.images[0];
  const href = `/products/${model.handle}`;
  const price = modelPrice(model);
  return (
    <article className={`unit-card model-card color-${dealer.schemes.card}`}>
      <Link href={href} className="unit-card__media" aria-label={model.title} tabIndex={-1}>
        {image ? (
          <Image src={image.url} alt={image.alt ?? model.title} width={image.width} height={image.height}
            sizes="(min-width: 990px) 33vw, (min-width: 750px) 50vw, 100vw" priority={priority} />
        ) : (
          <div className="unit-card__no-image">Photo coming soon</div>
        )}
      </Link>
      <div className="unit-card__body">
        {model.brand && <p className="unit-card__brand">{model.brand}</p>}
        <h3 className="unit-card__title"><Link href={href}>{model.title}</Link></h3>
        {model.glances && model.glances.length > 0 && (
          <dl className="unit-card__glances">
            {model.glances.slice(0, 6).map((g) => (
              <div key={g.label} className="glance">
                {/* eslint-disable-next-line @next/next/no-img-element -- small spec icons */}
                {dealer.glanceIcons[g.label] && <img src={dealer.glanceIcons[g.label]} alt="" width={30} height={30} className="glance__icon" loading="lazy" />}
                <dt>{g.label}</dt>
                <dd>{g.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className="unit-card__footer">
        {price > 0 && <p className="model-card__price">Starting at {moneyWhole(price)}</p>}
        <Link href={href} className="button button--primary unit-card__cta">{cta}</Link>
      </div>
    </article>
  );
}
