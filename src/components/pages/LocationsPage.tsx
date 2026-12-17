import Image from "next/image";
import Link from "next/link";
import { MapLinks } from "@/components/pages/LocationPage";
import type { SitePage } from "@/lib/data";
import type { DealerConfig } from "@/lib/dealers/types";
import { telHref } from "@/lib/format";

type LocationsData = Extract<SitePage, { kind: "locations" }>;

/** /pages/locations (live `page.locations`): banner, then the lots beside the locations map. */
export function LocationsPage({ dealer, page }: { dealer: DealerConfig; page: LocationsData }) {
  const map = dealer.hubBlocks.locationsMap;
  return (
    <div className="locations-page">
      <section className="page-banner">
        <div className="page-width">
          <h1 className="page-banner__title">{page.title}</h1>
          <p className="page-banner__sub">{page.subtitle}</p>
        </div>
      </section>
      <div className="page-width locations-page__layout">
        <ul className="locations-page__list">
          {page.locations.map((l) => (
            <li key={l.id} className="location-card">
              <h2>{l.page ? <Link href={l.page}>{l.name}</Link> : l.name}</h2>
              {l.address && <p>{l.address}<MapLinks maps={l.maps} /></p>}
              {l.phone && <p><a href={telHref(l.phone)}>{l.phone}</a></p>}
              {l.email && <p><a href={`mailto:${l.email}`}>{l.email}</a></p>}
              {l.hours && <p className="location-card__hours">{[l.hours.weekdays, l.hours.weekend].filter(Boolean).join(" · ")}</p>}
              {l.page && <Link href={l.page} className="hub-location__more">View location →</Link>}
            </li>
          ))}
          {page.offices.map((o) => (
            <li key={o.title} className="location-card">
              <h2>{o.title}</h2>
              {o.address && <p>{o.address}<MapLinks maps={o.maps} /></p>}
              {o.phone && <p><a href={telHref(o.phone)}>{o.phone}</a></p>}
            </li>
          ))}
        </ul>
        {map && (
          <Image className="locations-page__map" src={map.src} alt={map.alt} width={map.width} height={map.height} sizes="(min-width: 990px) 50vw, 100vw" priority />
        )}
      </div>
    </div>
  );
}
