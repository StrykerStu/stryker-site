import type { Metadata } from "next";
import { Badge } from "@/components/Badge";
import { Price } from "@/components/Price";
import { UnitCard } from "@/components/UnitCard";
import { getUnits } from "@/lib/data";
import { getDealer } from "@/lib/dealers/current";
import { dawnToTokens } from "@/lib/theme/dawn";

export const metadata: Metadata = { title: "Design framework", robots: { index: false } };

/** Living style guide: every token and component, rendered from the current dealer's config. */
export default async function DesignPage() {
  const dealer = await getDealer();
  const tokens = dawnToTokens(dealer.theme);
  const units = await getUnits(dealer);

  return (
    <div className="page-width design">
      <header className="design__intro">
        <p className="design__eyebrow">Design framework · {dealer.name}</p>
        <h1>Tokens and components</h1>
        <p>
          Every value here comes from the dealer&apos;s live theme settings (<code>dealers/{dealer.id}/theme.settings.json</code>
          ) and <code>brandTokens</code>. Change those and this page, the header, footer and cards all follow.
        </p>
      </header>

      <section>
        <h2>Layout settings</h2>
        <p>
          Widths, spacing, columns and text sizes, from <code>dealers/{dealer.id}/layout.json</code>. Sizes in pixels;
          &ldquo;from&rdquo; values are screen widths.
        </p>
        <div className="design__settings">
          {Object.entries(dealer.layout).filter(([k]) => !k.startsWith("_")).map(([group, values]) => (
            <table key={group}>
              <caption>{group}</caption>
              <tbody>
                {Object.entries(values as Record<string, unknown>).map(([k, v]) => (
                  <tr key={k}><th scope="row">{k}</th><td>{Array.isArray(v) ? v.join(", ") : v && typeof v === "object" ? Object.entries(v).map(([a, b]) => `${a}: ${b}`).join(", ") : String(v)}</td></tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
      </section>

      <section>
        <h2>Color schemes</h2>
        <div className="design__schemes">
          {Object.entries(dealer.theme.color_schemes).map(([id, { settings: c }]) => {
            const usedBy = Object.entries(dealer.schemes).filter(([, v]) => v === id).map(([k]) => k);
            return (
              <div key={id} className={`design__scheme color-${id}`}>
                <p className="design__scheme-name">
                  {id.length > 12 ? id.slice(0, 15) + "…" : id}
                  {usedBy.length > 0 && <span> · {usedBy.join(", ")}</span>}
                </p>
                <p>Text {c.text}</p>
                <span className="button button--primary">Button {c.button}</span>
                <p className="design__hex">Background {c.background}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2>Typography</h2>
        <p className="design__meta">
          Headings: {tokens.fonts.heading.family} {tokens.fonts.heading.weight} · Body: {tokens.fonts.body.family}{" "}
          {tokens.fonts.body.weight} · Page width {tokens.root["--page-width"]}
        </p>
        <p className="h1">Heading 1 — 32&apos; Gooseneck Deckover</p>
        <p className="h2">Heading 2 — Trailer Inventory</p>
        <p className="h3">Heading 3 — Upgrades</p>
        <p>
          Body text. At SDG we strive to meet the needs of trailer owners with professionalism, excellent customer
          service, and offering the best variety of trailers at reasonable prices.
        </p>
      </section>

      <section>
        <h2>Buttons and inputs</h2>
        <div className="design__row">
          <a className="button button--primary" href="#">View More</a>
          <a className="button button--secondary" href="#">Get a Quote</a>
        </div>
        <div className="design__row" style={{ maxWidth: 480 }}>
          <label className="visually-hidden" htmlFor="demo-input">Your name</label>
          <input id="demo-input" className="field__input" placeholder="Your name" />
        </div>
      </section>

      <section>
        <h2>Badges</h2>
        <p className="design__meta">
          On the live theme the On Order, In Transit and Arriving Soon image badges are switched off in theme settings;
          the status still shows in the card&apos;s location line.
        </p>
        <div className="design__row">
          <Badge tone="green">In Stock</Badge>
          <Badge tone="blue">On Order</Badge>
          <Badge tone="blue">In Transit</Badge>
          <Badge tone="blue">Arriving Soon</Badge>
          <Badge tone="red">Sold</Badge>
          <Badge tone="custom">Custom badge (PRO)</Badge>
          <Badge tone="new">New</Badge>
          <Badge tone="pre-owned">Pre-Owned</Badge>
        </div>
      </section>

      <section>
        <h2>Prices</h2>
        <div className="design__row design__prices">
          <Price price={14995} compareAtPrice={19995} closeout labels={{ closeout: "Closeout Price", compared: "MSRP", sale: "Sale Price", special: "Special Price" }} />
          <Price price={16995} compareAtPrice={21995} labels={{ closeout: "Closeout Price", compared: "MSRP", sale: "Sale Price", special: "Special Price" }} />
          <Price price={8495} labels={{ closeout: "Closeout Price", compared: "MSRP", sale: "Sale Price", special: "Special Price" }} />
        </div>
      </section>

      <section>
        <h2>Unit cards</h2>
        <p className="design__meta">Sample units from data/sample, read through the data layer.</p>
        <ul className="unit-grid">
          {units.map((u) => (
            <li key={u.handle}>
              <UnitCard unit={u} dealer={dealer} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Lots</h2>
        <ul className="design__lots">
          {dealer.lots.map((l) => (
            <li key={l.id}>
              <strong>{l.name}</strong>
              <span>{l.address ?? `${l.city}, ${l.state}`}</span>
              {l.phone && <span>{l.phone}</span>}
              {l.hours?.weekdays && <span>{l.hours.weekdays}</span>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
