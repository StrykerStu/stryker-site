import Image from "next/image";
import Link from "next/link";
import type { DealerConfig } from "@/lib/dealers/types";
import type { Unit } from "@/lib/data";
import { brandLabel } from "@/lib/brand";
import { Badge } from "./Badge";
import { Price } from "./Price";

/** Status line and badge, following v1.95's status logic. */
function statusInfo(unit: Unit) {
  if (unit.arrivingSoon && (unit.status === "On Order" || unit.status === "In Transit")) {
    return { line: "Arriving Soon", tone: "blue" as const, badgeSetting: "show_arriving_soon_badge" };
  }
  switch (unit.status) {
    case "On Order":
      return { line: "On Order", tone: "blue" as const, badgeSetting: "show_on_order_badge" };
    case "In Transit":
      return { line: "In Transit", tone: "blue" as const, badgeSetting: "show_in_transit_badge" };
    case "Sold":
      return { line: "Sold at", tone: "red" as const, badgeSetting: null };
    default:
      return { line: `${unit.status} at`, tone: "green" as const, badgeSetting: null };
  }
}

export function UnitCard({ unit, dealer, priority = false }: { unit: Unit; dealer: DealerConfig; priority?: boolean }) {
  const s = dealer.theme;
  const image = unit.images[0];
  const status = statusInfo(unit);
  const showStatusBadge = status.badgeSetting != null && s[status.badgeSetting] === true;
  const href = `/products/${unit.handle}`;

  return (
    <article className={`unit-card color-${dealer.schemes.card}`}>
      <Link href={href} className="unit-card__media" aria-label={unit.title}>
        {image ? (
          <Image
            src={image.url}
            alt={image.alt ?? unit.title}
            width={image.width}
            height={image.height}
            sizes="(min-width: 990px) 33vw, (min-width: 750px) 50vw, 100vw"
            priority={priority}
          />
        ) : (
          <div className="unit-card__no-image">Photo coming soon</div>
        )}
        <div className="unit-card__badges">
          {showStatusBadge && <Badge tone={status.tone}>{status.line}</Badge>}
          {unit.badge && <Badge tone="custom">{unit.badge}</Badge>}
        </div>
      </Link>

      <div className="unit-card__body">
        {unit.brand && <p className="unit-card__brand">{brandLabel(dealer, unit.brand)}</p>}
        <h3 className="unit-card__title">
          <Link href={href}>{unit.title}</Link>
        </h3>
        {s.show_upgrades_subtitle === true && unit.upgrades && (
          <p className="unit-card__subtitle">{unit.upgrades}</p>
        )}
        <p className="unit-card__location">
          <span>
            {status.line} <strong>{unit.location}</strong>
          </span>
          {unit.stockNumber && (
            <span className="unit-card__stock">
              Stock #: <strong>{unit.stockNumber}</strong>
            </span>
          )}
        </p>
        {unit.glances && unit.glances.length > 0 && (
          <dl className="unit-card__glances">
            {unit.glances.slice(0, 6).map((gl) => (
              <div key={gl.label} className="glance">
                {/* eslint-disable-next-line @next/next/no-img-element -- tiny icons from the glance metaobject */}
                {gl.icon && <img src={gl.icon} alt="" width={24} height={24} className="glance__icon" />}
                <dt>{gl.label}</dt>
                <dd>{gl.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="unit-card__footer">
        <div className="unit-card__prices">
          <Price
            price={unit.price}
            compareAtPrice={unit.compareAtPrice}
            closeout={unit.closeout}
            labels={{
              closeout: String(s.clearance_price_title ?? "Closeout Price"),
              compared: String(s.clearance_compared_price_title ?? "MSRP"),
              sale: "Sale Price",
              special: "Special Price",
            }}
          />
          {unit.monthlyPayment && (
            <div className="unit-card__monthly">
              <span>From</span> <strong>{unit.monthlyPayment}</strong>
            </div>
          )}
        </div>
        <Link href={href} className="button button--primary unit-card__cta">
          View More
        </Link>
      </div>
    </article>
  );
}
