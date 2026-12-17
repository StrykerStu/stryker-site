import Image from "next/image";
import Link from "next/link";
import { BrandsWeCarry, InventorySlider } from "@/components/hub/HubBlocks";
import { Reviews } from "@/components/product/Reviews";
import type { LocationInfo, Unit } from "@/lib/data";
import type { DealerConfig } from "@/lib/dealers/types";
import { telHref } from "@/lib/format";
import { sanitizeRichHtml } from "@/lib/html";

/** Address with "Google Maps" / "Apple Maps" links, as the live map popup offers. */
export function MapLinks({ maps }: { maps?: LocationInfo["maps"] }) {
  if (!maps?.google && !maps?.apple) return null;
  return (
    <span className="map-links">
      {maps.google && <a href={maps.google} target="_blank" rel="noopener">Google Maps</a>}
      {maps.apple && <a href={maps.apple} target="_blank" rel="noopener">Apple Maps</a>}
    </span>
  );
}

/**
 * One lot's page (live `page.location-new`): banner with the page text, the lot's inventory,
 * brands, service and financing blocks, reviews, contact details with the map, careers.
 */
export function LocationPage({ dealer, title, bodyHtml, location: loc, inventory }: {
  dealer: DealerConfig;
  title: string;
  bodyHtml: string;
  location: LocationInfo;
  inventory?: { title: string; href: string; units: Unit[] };
}) {
  const cfg = dealer.locationPage;
  const body = sanitizeRichHtml(bodyHtml);
  return (
    <div className="location-page">
      <section className="location-hero" style={loc.banner ? { backgroundImage: `url("${loc.banner.url}&width=1920")` } : undefined}>
        <div className="page-width location-hero__inner">
          <h1 className="location-hero__title">{loc.name || title}</h1>
          {loc.subheading && <p className="location-hero__sub">{loc.subheading}</p>}
          {body && <div className="rte location-hero__body" dangerouslySetInnerHTML={{ __html: body }} />}
        </div>
      </section>

      <div className="page-width">
        {inventory && <InventorySlider dealer={dealer} title={cfg.inventoryHeading} href={inventory.href} units={inventory.units} />}
        <BrandsWeCarry dealer={dealer} />
      </div>

      <section className="split split--tinted" aria-labelledby="loc-service-h">
        <div className="page-width split__inner">
          <Image className="split__image" src={cfg.service.image.src} alt="" width={cfg.service.image.width} height={cfg.service.image.height} sizes="(min-width: 990px) 50vw, 100vw" />
          <div className="split__text">
            <h2 id="loc-service-h">{cfg.service.heading}</h2>
            <p>{cfg.service.text}</p>
            <h3 className="split__list-title">{cfg.service.listTitle}</h3>
            <ul className="icon-list">
              {cfg.service.items.map((i) => (
                <li key={i.title}>
                  <Image src={i.icon.src} alt="" width={i.icon.width} height={i.icon.height} unoptimized={i.icon.src.includes(".svg")} />
                  <span>{i.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="split split--reverse" aria-labelledby="loc-finance-h">
        <div className="page-width split__inner">
          <Image className="split__image" src={cfg.financing.image.src} alt="" width={cfg.financing.image.width} height={cfg.financing.image.height} sizes="(min-width: 990px) 50vw, 100vw" />
          <div className="split__text">
            <h2 id="loc-finance-h">{cfg.financing.heading}</h2>
            <p>{cfg.financing.text}</p>
            <p><Link href={cfg.financing.button.href} className="button button--primary">{cfg.financing.button.label}</Link></p>
            <p className="split__note">{cfg.financing.note}</p>
          </div>
        </div>
        {cfg.lenders.length > 0 && (
          <ul className="page-width lender-logos" aria-label="Financing partners">
            {cfg.lenders.map((l) => (
              <li key={l.src}><Image src={l.src} alt={l.name ?? "Financing partner"} width={l.width} height={l.height} sizes="160px" /></li>
            ))}
          </ul>
        )}
      </section>

      {loc.reviews.length > 0 && (
        <Reviews reviews={{ heading: cfg.reviews.heading, subheading: cfg.reviews.subheading, items: loc.reviews }} />
      )}

      <section className="visit page-width" aria-labelledby="loc-visit-h">
        <h2 id="loc-visit-h" className="hub-block__title">{cfg.visitHeading}</h2>
        <div className="visit__layout">
          <dl className="visit__details">
            {loc.address && (<><dt>Address</dt><dd>{loc.address}<MapLinks maps={loc.maps} /></dd></>)}
            {loc.phone && (<><dt>Phone</dt><dd><a href={telHref(loc.phone)}>{loc.phone}</a></dd></>)}
            {loc.email && (<><dt>Email</dt><dd><a href={`mailto:${loc.email}`}>{loc.email}</a></dd></>)}
            {loc.hours && (
              <><dt>Store Hours</dt><dd>{loc.hours.weekdays}{loc.hours.weekdays && loc.hours.weekend && <br />}{loc.hours.weekend && <>Weekends: {loc.hours.weekend}</>}</dd></>
            )}
            {loc.social && (
              <><dt>Social Media</dt><dd className="visit__social">
                {loc.social.facebook && <a href={loc.social.facebook} target="_blank" rel="noopener">Facebook</a>}
                {loc.social.instagram && <a href={loc.social.instagram} target="_blank" rel="noopener">Instagram</a>}
              </dd></>
            )}
          </dl>
          {loc.mapEmbed && (
            <iframe className="visit__map" src={loc.mapEmbed} title={`Map of ${loc.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          )}
        </div>
        {loc.detailsHtml && <div className="rte visit__text" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(loc.detailsHtml) }} />}
      </section>

      <section className="cta-band" aria-labelledby="loc-careers-h">
        <div className="page-width">
          <h2 id="loc-careers-h">{cfg.careers.heading}</h2>
          <p>{cfg.careers.text}</p>
          <Link href={cfg.careers.button.href} className="button button--primary">{cfg.careers.button.label}</Link>
        </div>
      </section>
    </div>
  );
}
