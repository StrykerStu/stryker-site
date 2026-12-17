"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { LeadForm } from "@/components/LeadForm";
import type { BuildPriceFile } from "@/lib/build-price/types";
import { PartSteps } from "@/components/build/PartSteps";
import { useQuoteForm } from "@/components/build/useQuoteForm";
import { buildText, initialState, modelLabel, palette, prepare, removeOption, summary, usd, type BuildState } from "@/lib/build-price/engine";

interface Props {
  file: BuildPriceFile;
  /** The site's variants (list prices win over the price file's). */
  shopVariants: { sku?: string; length?: number; price: number }[];
  productTitle: string;
  /** Quote form URL without the build; `&build_details=` is added here. */
  form: { src: string; origin: string; title: string };
  initialSku?: string;
  /** Shown under the configurator steps (e.g. the "Price. Qualify. Reserve." block). */
  after?: ReactNode;
}

/**
 * Build & price configurator, after the live "Build & Price Line" template
 * (assets/build-price.js): pick a length (and axle package), a color and options;
 * the "Your build" card totals list prices and the quote form receives the build as text.
 */
export function BuildAndPrice({ file, shopVariants, productTitle, form, initialSku, after }: Props) {
  const P = useMemo(() => prepare(file, shopVariants), [file, shopVariants]);
  const [s, setS] = useState<BuildState>(() => initialState(P, initialSku));

  const update = useCallback((fn: (P: ReturnType<typeof prepare>, s: BuildState) => BuildState) => setS((cur) => fn(P, cur)), [P]);

  // Keep ?variant= in step with the build, so the link can be shared.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("variant") === s.sku) return;
    url.searchParams.set("variant", s.sku);
    window.history.replaceState(window.history.state, "", url);
  }, [s.sku]);

  const { formSrc, stale, refresh, quoteRef, totalRef, bar } = useQuoteForm(form.src, buildText(P, s, productTitle));

  const sum = summary(P, s);
  const colors = palette(P);
  const colorStep = !file.noColor;
  const optionsStep = colorStep ? 3 : 2;
  const priceWord = file.priceWord || "List price";
  const label = modelLabel(P, s);
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="bp">
      <div className="bp__main">
        <h2 className="bp__heading">Configure your {file.noun || "trailer"}</h2>

        <PartSteps P={P} s={s} update={update} id="bp" />

        {after}
      </div>

      <aside className="bp__aside">
        <div className="bp-summary pdp-card">
          <h2 className="bp-summary__heading">Your build</h2>
          <p className="bp-summary__title">{productTitle}</p>
          <p className="bp-chips">
            <span className="bp-chip">{label}</span>
            {colorStep && (s.color
              ? <span className="bp-chip"><span className="bp-chip__dot" style={{ background: colors.find((c) => c[0] === s.color)?.[1] }} />{s.color}</span>
              : <button type="button" className="bp-chip bp-chip--add" onClick={() => scrollTo("bp-color")}>+ Pick a color</button>)}
          </p>
          <div className="bp-total" ref={totalRef}>
            <span className="bp-total__label">{priceWord} as built</span>
            <span className="bp-total__value">{sum.base ? usd(sum.total) : "Price on quote"}</span>
            {sum.base > 0 && <small className="bp-total__split">{usd(sum.base)} base + {usd(sum.opt)} options</small>}
          </div>
          {sum.canAdd && (
            <div className="bp-added">
              <p className="bp-added__title">Options added{sum.added.length ? ` (${sum.added.length})` : ""}</p>
              {sum.added.length ? (
                <ul>
                  {sum.added.map((a) => (
                    <li key={a.key}>
                      <span>{a.name}</span>
                      <span className="bp-added__price">{a.price}</span>
                      <button type="button" className="bp-added__remove" aria-label={`Remove ${a.name}`} onClick={() => update((P, s) => removeOption(P, s, a.key))}>×</button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="bp-added__empty">None yet. Add options in step {optionsStep}.</p>
              )}
            </div>
          )}
          {sum.standardCount > 0 && (
            <details className="bp-standard">
              <summary>Standard features ({sum.standardCount}){sum.upgradedCount ? ` · ${sum.upgradedCount} upgraded` : ""}</summary>
              {sum.upgraded.length > 0 && (
                <div className="bp-standard__group">
                  <p className="bp-standard__title">Upgraded on your build</p>
                  <dl>{sum.upgraded.map((r) => <div key={r.label}><dt>{r.label}</dt><dd><s>{r.value}</s> → {r.upgradedTo}</dd></div>)}</dl>
                </div>
              )}
              {sum.standardGroups.map((g) => (
                <div key={g.title} className="bp-standard__group">
                  <p className="bp-standard__title">{g.title}</p>
                  <dl>{g.rows.map((r, i) => <div key={r.label + i}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>
                </div>
              ))}
            </details>
          )}
        </div>

        <div className="pdp-card pdp-form bp-quote" id="bp-quote" ref={quoteRef}>
          <p className="bp-quote__note">
            {stale ? (
              <>You&apos;ve changed your build since you started the form.{" "}
                <button type="button" className="link-button" onClick={refresh}>
                  Update the form with your changes
                </button>{" "}(you&apos;ll re-enter your details).</>
            ) : "Your build is attached. Fill in your details and send."}
          </p>
          <LeadForm key={formSrc} src={formSrc} origin={form.origin} title={form.title} />
        </div>
      </aside>

      <div className={`bp-bar${bar ? " is-on" : ""}`} aria-hidden={!bar}>
        <div className="bp-bar__text">
          <small>{priceWord} as built · {label}{sum.added.length ? ` · ${sum.added.length} option${sum.added.length === 1 ? "" : "s"}` : ""}</small>
          <strong>{sum.base ? usd(sum.total) : "Price on quote"}</strong>
        </div>
        <button type="button" className="button button--primary" tabIndex={bar ? 0 : -1} onClick={() => scrollTo("bp-quote")}>Get my quote</button>
      </div>
    </div>
  );
}
