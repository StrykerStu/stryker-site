import Image from "next/image";
import Link from "next/link";
import { UnitCard } from "@/components/UnitCard";
import type { Model, Unit } from "@/lib/data";
import type { DealerConfig } from "@/lib/dealers/types";
import { telHref } from "@/lib/format";

/** Inventory slider: the hub's matching in-stock units, scrolled sideways. */
export function InventorySlider({ dealer, title, href, units }: { dealer: DealerConfig; title: string; href: string; units: Unit[] }) {
  if (units.length === 0) return null;
  return (
    <section className="hub-block hub-inventory" aria-labelledby="hub-inventory-h">
      <div className="hub-block__head">
        <h2 id="hub-inventory-h" className="hub-block__title">{title}</h2>
        <Link href={href} className="related__all">View all ({units.length})</Link>
      </div>
      <ul className="hub-inventory__track">
        {units.slice(0, 12).map((u) => <li key={u.handle}><UnitCard unit={u} dealer={dealer} /></li>)}
      </ul>
    </section>
  );
}

/**
 * "Brands We Carry": logos of the brands found on the hub's models, in the order they appear,
 * or every brand the dealer carries when no models are given (location pages).
 */
export function BrandsWeCarry({ dealer, models, heading }: { dealer: DealerConfig; models?: Model[]; heading?: string }) {
  const seen = models && [...new Set(models.map((m) => m.brand?.trim().toLowerCase()).filter(Boolean))];
  const brands = seen ? seen.flatMap((b) => dealer.brands.filter((x) => x.name.toLowerCase() === b)) : dealer.brands;
  if (brands.length === 0) return null;
  const { brandsText } = dealer.hubBlocks;
  const brandsHeading = heading ?? dealer.hubBlocks.brandsHeading;
  return (
    <section className="hub-block hub-brands" aria-labelledby="hub-brands-h">
      <h2 id="hub-brands-h" className="hub-block__title">{brandsHeading}</h2>
      <p className="hub-brands__text">{brandsText}</p>
      <ul className="hub-brands__logos">
        {brands.map((b) => (
          <li key={b.name}>
            <Link href={b.href} aria-label={b.name}>
              <Image src={b.logo.src} alt={b.name} width={b.logo.width} height={b.logo.height} sizes="145px" unoptimized={b.logo.src.includes(".svg")} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Delivery / Financing / Customer Service boxes. */
export function ServiceBoxes({ dealer }: { dealer: DealerConfig }) {
  const boxes = dealer.hubBlocks.serviceBoxes;
  if (boxes.length === 0) return null;
  return (
    <section className="hub-block hub-services" aria-label="Delivery, financing and customer service">
      <ul className="hub-services__grid">
        {boxes.map((b) => (
          <li key={b.title} className="hub-service">
            <Image src={b.image.src} alt="" width={b.image.width} height={b.image.height} sizes="(min-width: 750px) 33vw, 100vw" />
            <h3>{b.title}</h3>
            {b.text && <p>{b.text}</p>}
            {b.phone && <a className="hub-service__phone" href={telHref(b.phone)}>{b.phone}</a>}
            {b.button && <Link href={b.button.href} className="button button--primary hub-service__button">{b.button.label}</Link>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Locations: the lots with address, phone and email, beside the locations map. */
export function Locations({ dealer }: { dealer: DealerConfig }) {
  const { locationsHeading, locationsMap } = dealer.hubBlocks;
  return (
    <section className="hub-block hub-locations" aria-labelledby="hub-locations-h">
      <h2 id="hub-locations-h" className="hub-block__title">{locationsHeading}</h2>
      <div className="hub-locations__layout">
        <ul className="hub-locations__list">
          {dealer.lots.map((l) => (
            <li key={l.id} className="hub-location">
              <h3>{l.page ? <Link href={l.page}>{l.name}</Link> : l.name}</h3>
              {l.address && <p>{l.address}</p>}
              {l.phone && <p><a href={telHref(l.phone)}>{l.phone}</a></p>}
              {l.email && <p><a href={`mailto:${l.email}`}>{l.email}</a></p>}
              {l.page && <Link href={l.page} className="hub-location__more">View location →</Link>}
            </li>
          ))}
        </ul>
        {locationsMap && (
          <Image className="hub-locations__map" src={locationsMap.src} alt={locationsMap.alt} width={locationsMap.width} height={locationsMap.height} sizes="(min-width: 990px) 45vw, 100vw" />
        )}
      </div>
    </section>
  );
}
