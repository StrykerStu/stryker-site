import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { LeadForm } from "@/components/LeadForm";
import type { Model } from "@/lib/data";
import type { DealerConfig } from "@/lib/dealers/types";

type SpecGroup = Model["details"][number];

/**
 * The live `product-line-specs` template (models with no options, e.g. the water tankers):
 * breadcrumb and title, a wide gallery, "At a Glance" with colors beside a quote box
 * (form, Shop Inventory, Experts Available), the delivery and finance banners, then a gray
 * band with Product Features and Product Details. Sizes are in dealers/<id>/layout.json
 * (productPage); words and links in dealer.productPage.lineSpecs.
 */
export function ProductLineSpecs({ dealer, model, formSrc, inventoryHref, after }: {
  dealer: DealerConfig; model: Model; formSrc: string; inventoryHref?: string; after?: React.ReactNode;
}) {
  const content = dealer.productPage.lineSpecs;
  const settings = dealer.layout.productPage;
  const glances = glanceItems(model, settings.glance);
  const colors = (specValue(model, "Colors")?.split(/[,\n]/) ?? []).map((c) => c.trim()).filter(Boolean).map((c) => {
    const m = c.match(/^(.*?)\s*\((#[0-9a-f]{3,8})\)$/i);
    return m ? { name: m[1], hex: m[2] } : { name: c, hex: settings.colorSwatches[c] ?? "#cccccc" };
  });
  const specs = model.details.filter((g) => !g.options);
  const optionSpecs = model.details.filter((g) => g.options);
  const brand = model.brand ?? dealer.name;
  const crumb = content.breadcrumb;
  const crumbHref = crumb.href.replace("{brand}", brand.toLowerCase().replace(/[^a-z0-9]+/g, "-"));

  return (
    <div className="pls">
      <div className="pls__head">
        <div className="pls__width pls__titles">
          <nav aria-label="Breadcrumb" className="breadcrumb pls__crumbs">
            <Link href="/" className="pls__home">Home</Link>
            <span aria-hidden="true" className="pls__home">›</span>
            <span>{crumb.before} <Link href={crumbHref}>{crumb.link.replace("{brand}", brand)}</Link> {crumb.after}</span>
          </nav>
          <h1 className="pls__title">{model.title}</h1>
        </div>
        <div className="pls__gallery">
          <Gallery images={model.images} title={model.title} />
        </div>
      </div>

      <div className="pls__width">
        <div className="pls__main">
          <div className="pls__glance">
            {glances.length > 0 && (
              <section aria-labelledby="pls-glance">
                <h2 id="pls-glance" className="pls__glance-title">{settings.glanceHeading}</h2>
                <dl className="pls__glance-items">
                  {glances.map((g) => (
                    <div key={g.label} className="pls__glance-item">
                      {(settings.glanceIconOverrides[g.label] ?? dealer.glanceIcons[g.label])
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={settings.glanceIconOverrides[g.label] ?? dealer.glanceIcons[g.label]} alt="" width={30} height={30} />
                        : <span className="pls__glance-blank" />}
                      <div><dt>{g.label}</dt><dd>{g.value}</dd></div>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {colors.length > 0 && (
              <dl className="pls__colors">
                <dt>Colors:</dt>
                <dd>
                  {colors.map((c) => (
                    <span key={c.name} className="pls__swatch">
                      <span className="pls__swatch-box"><span style={{ background: c.hex }} /></span>
                      <strong>{c.name}</strong>
                    </span>
                  ))}
                </dd>
              </dl>
            )}
          </div>

          <aside className="pls__side">
            <LeadForm src={formSrc} origin={dealer.leadForm.origin} title={dealer.leadForm.title} />
            {inventoryHref && <Link href={inventoryHref} className="pls__inventory">{content.inventoryButton}</Link>}
            <div className="pls__experts">
              <h2>{content.expertsHeading}</h2>
              <a href={`tel:${content.phoneHref}`}>
                <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                {content.phone}
              </a>
            </div>
          </aside>
        </div>

        <div className="pls__banners">
          {content.banners.map((b) => (
            <div key={b.title} className="pls__banner" style={{ backgroundImage: `url(${b.background})` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="pls__banner-icon" src={b.icon} alt="" width={64} height={65} />
              <div className="pls__banner-text">
                <h2>{b.title}</h2>
                <p>{b.text}</p>
                {b.button && <a className="pls__banner-button" href={b.button.href}>{b.button.label}</a>}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {b.art && <img className="pls__banner-art" src={b.art} alt="" width={143} height={66} />}
            </div>
          ))}
        </div>
      </div>

      <section className="pls__band">
        <div className="pls__width">
          {(model.cards?.length ?? 0) > 0 && (
            <section aria-labelledby="pls-features">
              <h2 id="pls-features" className="pls__features-title">{settings.featuresHeading}</h2>
              <ul className="pls__features">
                {model.cards!.map((c, i) => (
                  <li key={c.title + i} className="feature-card">
                    <div className="feature-card__media">
                      {c.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.image.url} alt={c.image.alt ?? c.title} width={c.image.width} height={c.image.height} loading="lazy" />
                      ) : model.brandLogo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="feature-card__logo" src={model.brandLogo} alt={model.brand ?? ""} loading="lazy" />
                      ) : <span className="feature-card__brand">{model.brand}</span>}
                    </div>
                    <div className="feature-card__body">
                      <h3>{c.title}</h3>
                      {c.description && <p>{c.description}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {specs.length > 0 && (
            <section className="pls__details" aria-labelledby="pls-details">
              <h2 id="pls-details" className="pls__details-title">Product Details</h2>
              <div className="pls__details-box">
                {model.description && <p className="pls__details-text">{model.description}</p>}
                <SpecColumns groups={specs} columns={settings.specColumns} />
                {optionSpecs.length > 0 && (
                  <>
                    <h3 className="pls__options-title">Options</h3>
                    <SpecColumns groups={optionSpecs} columns={settings.specColumns} />
                  </>
                )}
              </div>
            </section>
          )}
        </div>
      </section>
      {after}
    </div>
  );
}

/** Groups split into contiguous columns of about equal height, in order (as the live page reads). */
function SpecColumns({ groups, columns }: { groups: SpecGroup[]; columns: number }) {
  return (
    <div className="pls__specs">
      {splitColumns(groups, columns).map((col, i) => (
        <div key={i} className="pls__spec-col">
          {col.map((g, j) => (
            <div key={g.title + j} className="pls__spec-group">
              <h3>{g.title}</h3>
              <dl>
                {g.rows.map((r, k) => (
                  <div key={r.label + k}>
                    <dt>{r.label}</dt>
                    <dd>{r.value.split("\n").map((line, n) => <span key={n}>{line}</span>)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Smallest tallest-column split of groups into `n` contiguous columns; a heading counts as two rows. */
export function splitColumns<T extends { rows: unknown[] }>(groups: T[], n: number): T[][] {
  const w = groups.map((g) => g.rows.length + 2);
  const cols = Math.max(1, Math.min(n, groups.length));
  const sum = (a: number, b: number) => w.slice(a, b).reduce((s, x) => s + x, 0);
  // best[k][i]: least possible tallest column placing groups i.. into k columns
  const memo = new Map<string, { h: number; cut: number }>();
  const best = (k: number, i: number): { h: number; cut: number } => {
    const key = `${k}:${i}`;
    if (memo.has(key)) return memo.get(key)!;
    let r = { h: sum(i, w.length), cut: w.length };
    if (k > 1) for (let j = i + 1; j <= w.length - (k - 1); j++) {
      const h = Math.max(sum(i, j), best(k - 1, j).h);
      if (h < r.h) r = { h, cut: j };
    }
    memo.set(key, r);
    return r;
  };
  const out: T[][] = [];
  let i = 0;
  for (let k = cols; k >= 1; k--) {
    const cut = k === 1 ? groups.length : best(k, i).cut;
    out.push(groups.slice(i, cut));
    i = cut;
  }
  return out.filter((c) => c.length);
}

function norm(s: string) { return s.toLowerCase().replace(/[^a-z0-9]/g, ""); }

function specValue(model: Model, label: string): string | undefined {
  for (const g of model.details) for (const r of g.rows) if (norm(r.label) === norm(label)) return r.value;
}

/** "At a Glance" in the order the settings list: brand and model code, the card glances, then spec rows. */
function glanceItems(model: Model, labels: string[]) {
  return labels.map((label) => {
    const n = norm(label);
    const value = n === "brand" ? model.brand
      : n === "model" ? model.model
      : model.glances?.find((g) => norm(g.label) === n)?.value ?? specValue(model, label);
    return value ? { label, value } : null;
  }).filter((g): g is { label: string; value: string } => !!g);
}
