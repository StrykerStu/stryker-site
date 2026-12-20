"use client";

import Image from "next/image";
import { useMemo, useState, type ReactNode } from "react";
import { LeadForm } from "@/components/LeadForm";
import { useQuoteForm } from "@/components/build/useQuoteForm";
import { usd } from "@/lib/build-price/engine";
import type { RollOffBin, RollOffPackageData } from "@/lib/rolloff";

interface Props {
  data: RollOffPackageData;
  heading: string;
  subheading: string;
  /** Quote form URL without the build; `&build_details=` is added here. */
  form: { src: string; origin: string; title: string };
  disclaimer?: string;
  /** Under the steps (specs, upgrades, Price. Qualify. Reserve.). */
  after?: ReactNode;
  /** Shown at the top of the main column, e.g. a lone photo beside the summary. */
  before?: ReactNode;
}

interface Group extends RollOffBin { key: string; units: RollOffBin[] }

const inStock = (s?: string) => /in stock/i.test(s ?? "");
const ft = (v: string | number) => `${String(v).replace(/['′]/g, "")}′`;
const msrp = (p: { price: number; compareAtPrice?: number }) => (p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : p.price);

/**
 * Roll off package from real inventory, after the live `inventory-rolloff` template (assets/inv-package.js):
 * this unit is the base trailer (fixed); add bin units at the same location that fit it, grouped when identical
 * (length, walls, color, upgrades, status, price). 14′ bins on a 16′ trailer each add a 2′ extension. A bundle opens
 * with its bins picked, and while every one of them is still picked the package sells at the bundle's price.
 */
export function InvPackage({ data, heading, subheading, form, disclaimer, after, before }: Props) {
  const { trailer: T, extension: X, maxBins } = data;
  const needsExt = (g: { length: number }) => !!X && g.length !== T.length;

  const { groups, preset } = useMemo(() => {
    const byKey = new Map<string, Group>();
    data.bins.forEach((b) => {
      const key = [b.brand, b.model, b.length, b.height, b.color, b.upgrades, b.status, b.price, b.compareAtPrice].join("|");
      const g = byKey.get(key) ?? { ...b, key, units: [] };
      g.units.push(b);
      byKey.set(key, g);
    });
    const list = [...byKey.values()].sort((a, b) =>
      Number(a.deck) - Number(b.deck) || Number(b.brand === T.brand) - Number(a.brand === T.brand) || Number(needsExt(a)) - Number(needsExt(b))
      || Number(inStock(b.status)) - Number(inStock(a.status)) || a.price - b.price || String(a.color).localeCompare(String(b.color)));
    // A bundle's own bins first in each group, and picked.
    const ids = new Set(data.bundle?.preset ?? []);
    const pick: Record<string, number> = {};
    let n = 0;
    if (ids.size) list.forEach((g) => {
      const mine = g.units.filter((u) => ids.has(u.handle));
      if (!mine.length) return;
      g.units = [...mine, ...g.units.filter((u) => !ids.has(u.handle))];
      pick[g.key] = Math.min(mine.length, maxBins - n);
      n += pick[g.key];
    });
    return { groups: list, preset: pick };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const [pick, setPick] = useState<Record<string, number>>(preset);
  const [onlyStock, setOnlyStock] = useState(false);
  const count = Object.values(pick).reduce((a, k) => a + k, 0);

  const binName = (g: RollOffBin) =>
    `${ft(g.length)}${g.brand ? ` ${g.brand}` : ""}${g.model ? ` ${g.model}` : ""} ${g.deck ? "deck" : "bin"}${g.height ? ` · ${ft(g.height)} walls` : ""}${g.color ? ` · ${g.color}` : ""}`;
  const stocks = (g: Group, k: number) => g.units.slice(0, k).map((u) => u.stock || u.sku).filter(Boolean) as string[];

  const lines = groups.filter((g) => pick[g.key]).map((g) => [g, pick[g.key]] as const);
  const bins = lines.reduce((a, [g, k]) => a + k * g.price, 0);
  const binsStd = lines.reduce((a, [g, k]) => a + k * msrp(g), 0);
  const extN = lines.reduce((a, [g, k]) => a + (needsExt(g) ? k : 0), 0);
  const ext = X ? extN * X.price : 0;
  const extStd = X ? extN * msrp(X) : 0;
  // The bundle's discount: only while every pre-picked bin is still picked; never below zero or above the trailer price.
  const disc = (() => {
    const B = data.bundle;
    if (!B || !(B.price > 0) || !B.preset.length) return 0;
    const picked = new Set(lines.flatMap(([g, k]) => g.units.slice(0, k).map((u) => u.handle)));
    let parts = T.price;
    for (const h of B.preset) {
      if (!picked.has(h)) return 0;
      const g = groups.find((x) => x.units.some((u) => u.handle === h));
      if (!g) return 0;
      parts += g.price;
    }
    return Math.max(0, Math.min(parts - B.price, T.price));
  })();
  const total = T.price + bins + ext - disc;
  const std = msrp(T) + binsStd + extStd;

  const text = `${T.title} | Roll off package from inventory at ${T.location} | Trailer: Stock # ${T.stock || "?"} (${T.sku || "no SKU"})${T.spec ? ` ${T.spec}` : ""} ${usd(T.price)} [${T.status || "status ?"}]`
    + (count ? ` | Bins: ${lines.map(([g, k]) => `${k} x ${binName(g)}${g.upgrades ? ` (${g.upgrades})` : ""} [${g.status || "?"}] Stock # ${stocks(g, k).join(", ")} @ ${usd(g.price)}`).join("; ")}` : " | Bins: none picked")
    + (extN && X ? ` | 2' extensions: ${extN} x ${usd(X.price)}` : "")
    + (disc ? ` | Package ${data.bundle?.stock ?? ""} price: −${usd(disc)}` : "")
    + (std > total ? ` | Standard price: ${usd(std)} | You save: ${usd(std - total)}` : "")
    + ` | Package sale price: ${usd(total)}`;
  const { formSrc, stale, refresh, quoteRef, totalRef, bar } = useQuoteForm(form.src, text);

  const change = (g: Group, d: number) => setPick((p) => {
    const cur = p[g.key] ?? 0;
    const room = maxBins - Object.values(p).reduce((a, k) => a + k, 0);
    const next = Math.max(0, Math.min(g.units.length, cur + d, cur + Math.max(0, room)));
    const out = { ...p, [g.key]: next };
    if (!next) delete out[g.key];
    return out;
  });
  const toggleStock = (on: boolean) => {
    setOnlyStock(on);
    if (on) setPick((p) => Object.fromEntries(Object.entries(p).filter(([k]) => inStock(groups.find((g) => g.key === k)?.status))));
  };

  const shown = groups.filter((g) => !onlyStock || inStock(g.status));
  const exact = shown.filter((g) => !needsExt(g));
  const withExt = shown.filter(needsExt);
  const binsWord = (n: number) => `${n} bin${n === 1 ? "" : "s"}`;
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const row = (g: Group) => {
    const k = pick[g.key] ?? 0, save = msrp(g) - g.price;
    return (
      <li key={g.key} className={`ipk-bin${k ? " is-on" : ""}`}>
        {g.image ? <Image src={g.image} alt="" width={480} height={360} sizes="240px" /> : <span className="ipk-bin__ph" aria-hidden="true" />}
        <div className="ipk-bin__text">
          <strong>{binName(g)}</strong>
          {g.upgrades && <span className="ipk-bin__up">{g.upgrades}</span>}
          <span className={`ipk-bin__status${inStock(g.status) ? " is-in" : ""}`}>
            {inStock(g.status) ? <>In Stock at <b>{T.location}</b></> : g.status || "On Order"}
          </span>
        </div>
        <div className="ipk-bin__price">
          <strong>{usd(g.price)}</strong>
          {save > 0 && <s>{usd(msrp(g))}</s>}
          <small>{g.units.length} available</small>
        </div>
        <div className="ipk-qty" role="group" aria-label={`How many ${binName(g)}`}>
          <button type="button" disabled={!k} aria-label="One fewer" onClick={() => change(g, -1)}>−</button>
          <output aria-live="polite">{k}</output>
          <button type="button" disabled={k >= g.units.length || count >= maxBins} aria-label="One more" onClick={() => change(g, 1)}>+</button>
        </div>
      </li>
    );
  };

  return (
    <div className="bp ipk">
      <div className="bp__main">
        {before}
        <div className="bpk__intro">
          <h2 className="bp__heading">{heading}</h2>
          <p>{subheading}</p>
        </div>

        <section className="bp-step" aria-labelledby="ipk-step-1">
          <h3 className="bp-step__title" id="ipk-step-1"><span className="bp-step__num">1</span>Your base trailer</h3>
          <div className="ipk-trailer">
            {T.image && <Image src={T.image.url} alt={T.title} width={640} height={480} sizes="(min-width: 750px) 320px, 40vw" />}
            <div>
              <strong>{T.title}</strong>
              {T.spec && <p className="ipk-meta">{T.spec}</p>}
              <p className="ipk-meta">
                {inStock(T.status) ? <>In Stock at <b>{T.location}</b></> : T.status}
                {T.stock && <> · Stock #: <b>{T.stock}</b></>}
              </p>
              {T.upgrades && T.upgrades.length > 0 && (
                <div className="ipk-ups">
                  <p className="ipk-ups__title">Upgrades</p>
                  <ul>{T.upgrades.map((u) => <li key={u} className="ipk-bin__up">{u}</li>)}</ul>
                </div>
              )}
            </div>
          </div>
          {T.compareAtPrice && T.compareAtPrice > T.price && (
            <div className="bpk-save">
              <div><span>Standard Price</span><s>{usd(T.compareAtPrice)}</s></div>
              <div className="is-save"><span>You Save</span><b>{usd(T.compareAtPrice - T.price)}</b></div>
              <div><span>Sale Price</span><b>{usd(T.price)}</b></div>
            </div>
          )}
        </section>

        <section className="bp-step" id="ipk-bins" aria-labelledby="ipk-step-2">
          <div className="bp-step__head">
            <h3 className="bp-step__title" id="ipk-step-2"><span className="bp-step__num">2</span>Add roll off bins</h3>
            <label className="ipk-toggle"><input type="checkbox" checked={onlyStock} onChange={(e) => toggleStock(e.target.checked)} /> In stock only</label>
          </div>
          <p className="bp-step__help">Bins at {T.location} that fit your {T.length}′ trailer. Pick how many of each; we&apos;ll match the exact units in your quote.</p>
          {exact.length > 0 && (
            <>
              <p className="bp-sub">{ft(T.length)} bins for your {ft(T.length)} trailer</p>
              <ul className="ipk-bins">{exact.map(row)}</ul>
            </>
          )}
          {withExt.length > 0 && X && (
            <>
              <p className="bp-sub">{ft(14)} bins with a {ft(2)} extension</p>
              <p className="bp-step__help">Each {ft(14)} bin rides your {ft(T.length)} trailer on a {ft(2)} extension, added for you at {usd(X.price)} each.</p>
              <ul className="ipk-bins">{withExt.map(row)}</ul>
            </>
          )}
          {!exact.length && !withExt.length && (
            <p className="bp-step__help">
              {onlyStock
                ? "No matching bins in stock at this location right now. Uncheck “In stock only” to see bins on order."
                : "No matching bins at this location right now. Ask in your quote and we'll find bins for you."}
            </p>
          )}
          {count >= maxBins && <p className="bp-step__help">Up to {maxBins} bins per package. Need more? Tell us in your quote.</p>}
        </section>

        {after}
      </div>

      <aside className="bp__aside">
        <div className="bp-summary pdp-card">
          <h2 className="bp-summary__heading">Your package</h2>
          <p className="bp-summary__title">{T.title}</p>
          <p className="bp-chips">
            {T.stock && <span className="bp-chip">Stock # {T.stock}</span>}
            <span className="bp-chip">{inStock(T.status) ? `In Stock at ${T.location}` : T.status}</span>
            {count
              ? <span className="bp-chip">{binsWord(count)}</span>
              : <button type="button" className="bp-chip bp-chip--add" onClick={() => scrollTo("ipk-bins")}>+ Add bins</button>}
          </p>
          {std > total && (
            <div className="bpk-save bpk-save--sum">
              <div><span>Standard Price</span><s>{usd(std)}</s></div>
              <div className="is-save"><span>You Save</span><b>{usd(std - total)}</b></div>
            </div>
          )}
          <div className="bp-total" ref={totalRef}>
            <span className="bp-total__label">{std > total ? "Sale Price" : "Package price"}</span>
            <span className="bp-total__value">{usd(total)}</span>
            <small className="bp-total__split">
              {count ? `${usd(T.price)} trailer + ${usd(bins + ext)} for ${binsWord(count)}${extN ? " and extensions" : ""}` : "Add bins to build your package"}
            </small>
          </div>
          <div className="bp-added">
            <p className="bp-added__title">In your package</p>
            <ul>
              <li>
                <span>{ft(T.length)} base trailer<small className="ipk-sub">{[T.stock ? `Stock # ${T.stock}` : "", T.spec].filter(Boolean).join(" · ")}</small></span>
                <span className="bp-added__price">{usd(T.price)}</span>
              </li>
              {lines.map(([g, k]) => (
                <li key={g.key}>
                  <span>{k} × {binName(g)}{k > 1 ? ` (${usd(g.price)} each)` : ""}<small className="ipk-sub">Stock # {stocks(g, k).join(", ")}</small></span>
                  <span className="bp-added__price">{usd(k * g.price)}</span>
                  <button type="button" className="bp-added__remove" aria-label={`Remove ${binName(g)}`} onClick={() => change(g, -k)}>×</button>
                </li>
              ))}
              {extN > 0 && X && (
                <li><span>{extN} × {X.title}{extN > 1 ? ` (${usd(X.price)} each)` : ""}</span><span className="bp-added__price">{usd(ext)}</span></li>
              )}
              {disc > 0 && (
                <li><span>Package {data.bundle?.stock ?? ""} price<small className="ipk-sub">Bundle price with these bins</small></span><span className="bp-added__price">−{usd(disc)}</span></li>
              )}
            </ul>
          </div>
          {disclaimer && <p className="bp-summary__note">{disclaimer}</p>}
        </div>

        <div className="pdp-card pdp-form bp-quote" id="bp-quote" ref={quoteRef}>
          <p className="bp-quote__note">
            {stale ? (
              <>You&apos;ve changed your package since you started the form.{" "}
                <button type="button" className="link-button" onClick={refresh}>Update the form with your changes</button>{" "}(you&apos;ll re-enter your details).</>
            ) : "Your package is attached. Fill in your details and send."}
          </p>
          <LeadForm key={formSrc} src={formSrc} origin={form.origin} title={form.title} />
        </div>
      </aside>

      <div className={`bp-bar${bar ? " is-on" : ""}`} aria-hidden={!bar}>
        <div className="bp-bar__text">
          <small>Package price · {ft(T.length)} trailer + {binsWord(count)}</small>
          <strong>{usd(total)}</strong>
        </div>
        <button type="button" className="button button--primary" tabIndex={bar ? 0 : -1} onClick={() => scrollTo("bp-quote")}>Get my quote</button>
      </div>
    </div>
  );
}
