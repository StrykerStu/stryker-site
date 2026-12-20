"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LeadForm } from "@/components/LeadForm";
import type { BuildPriceFile } from "@/lib/build-price/types";
import type { DealerConfig } from "@/lib/dealers/types";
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
  /** Shown at the top of the main column, e.g. a lone photo beside the summary. */
  before?: ReactNode;
  /** v2 layout and words (live build-and-price-line template). */
  v2?: DealerConfig["productPage"]["buildV2"];
  /** Color picked at start when the model offers it (layout.json productPage.buildDefaultColor). */
  defaultColor?: string;
}

/**
 * Build & price configurator, after the live "Build & Price Line" template
 * (assets/build-price.js): pick a length (and axle package), a color and options;
 * the "Your build" card totals list prices and the quote form receives the build as text.
 */
export function BuildAndPrice({ file, shopVariants, productTitle, form, initialSku, after, before, v2, defaultColor }: Props) {
  const P = useMemo(() => prepare(file, shopVariants), [file, shopVariants]);
  const [s, setS] = useState<BuildState>(() => initialState(P, initialSku, defaultColor));

  const update = useCallback((fn: (P: ReturnType<typeof prepare>, s: BuildState) => BuildState) => setS((cur) => fn(P, cur)), [P]);

  // Keep ?variant= in step with the build, so the link can be shared.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("variant") === s.sku) return;
    url.searchParams.set("variant", s.sku);
    window.history.replaceState(window.history.state, "", url);
  }, [s.sku]);

  const { formSrc, stale, refresh, quoteRef, totalRef, bar } = useQuoteForm(form.src, buildText(P, s, productTitle));

  // v2: an aside taller than the window sticks by its bottom edge (live --pls-sticky-top), so the form can be reached.
  const asideRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = asideRef.current;
    if (!v2 || !el) return;
    const fit = () => {
      const over = el.offsetHeight - window.innerHeight;
      if (over > -110) el.style.setProperty("--bp-sticky-top", `${-over}px`);
      else el.style.removeProperty("--bp-sticky-top");
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); };
  }, [v2]);

  const sum = summary(P, s);
  const colors = palette(P);
  const colorStep = !file.noColor;
  const optionsStep = colorStep ? 3 : 2;
  const priceWord = file.priceWord || "List price";
  const label = modelLabel(P, s);
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  if (v2) {
    const chips = (
      <p className="bp-chips">
        <span className="bp-chip">{label}</span>
        {colorStep && (s.color
          ? <span className="bp-chip"><span className="bp-chip__dot" style={{ background: colors.find((c) => c[0] === s.color)?.[1] }} />{s.color}</span>
          : <button type="button" className="bp-chip bp-chip--add" onClick={() => scrollTo("bp-color")}>{v2.pickColor}</button>)}
      </p>
    );
    const premium = sum.color > 0 ? [{ key: "_color", name: `Premium color: ${s.color}`, price: "+" + usd(sum.color) }] : [];
    const added = [...premium, ...sum.added];
    const optsLabel = `${sum.added.length} option${sum.added.length === 1 ? "" : "s"}`;
    return (
      <div className="bp bp--v2">
        <div className="bp__main">
          {before}
          <div className="bp-intro">
            {/* A file with its own noun ("bin") swaps it in: "Configure your bin", "Choose your size…". */}
            <h2 className="bp__heading">{file.noun ? v2.heading.replace(/\btrailer\b/i, file.noun) : v2.heading}</h2>
            <p>{file.noun ? v2.intro.replace(/\bdeck length\b/i, "size") : v2.intro}</p>
          </div>
          <div className="bp-steps">
            <PartSteps P={P} s={s} update={update} id="bp" lengthHelp={file.step1Help ?? v2.lengthHelp} colorHelp={file.colorNote ?? v2.colorHelp}
              optionsHeading={v2.optionsHeading} v2={v2} />
          </div>
          {after && <div className="bp-after">{after}</div>}
        </div>

        <aside className="bp__aside" ref={asideRef}>
          <div className="bp-sum2" aria-live="polite">
            <div className="bp-sum2__head">
              <small>{v2.summaryEyebrow}</small>
              <h3>{productTitle}</h3>
              {chips}
            </div>
            <div className="bp-sum2__price" ref={totalRef}>
              <span>{priceWord} as built</span>
              <strong>{sum.base ? usd(sum.total) : "On quote"}</strong>
              {sum.base > 0 && sum.opt > 0 && <small>{usd(sum.base)} base + {usd(sum.opt)} options</small>}
            </div>
            <div className="bp-sum2__body">
              {sum.canAdd && (
                <>
                  <p className="bp-sum2__sh"><span>{v2.optionsAdded}</span><b>{added.length}</b></p>
                  {added.length ? (
                    <ul className="bp-sum2__list">
                      {added.map((a) => (
                        <li key={a.key}>
                          <span>{a.name}</span><b>{a.price}</b>
                          {a.key !== "_color" && (
                            <button type="button" className="bp-x" aria-label={`Remove ${a.name}`} onClick={() => update((P, s) => removeOption(P, s, a.key))}>
                              <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" /></svg>
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="bp-sum2__empty">{v2.noneYet} <button type="button" className="link-button" onClick={() => scrollTo("bp-options")}>{v2.addInStep.replace("{n}", String(colorStep ? 3 : 2))}</button></p>
                  )}
                </>
              )}
              {sum.standardCount > 0 && (
                <details className={`bp-sum2__std${sum.canAdd ? "" : " is-only"}`} open={!sum.canAdd}>
                  <summary><span>{v2.standardFeatures}{sum.upgradedCount ? ` · ${sum.upgradedCount} upgraded` : ""}</span><b>{sum.standardCount}</b></summary>
                  <div className="bp-sum2__stdbody">
                    {sum.upgraded.length > 0 && (
                      <>
                        <p className="bp-sum2__g">Upgraded on your build</p>
                        <ul className="bp-sum2__list">{sum.upgraded.map((r) => <li key={r.label} className="is-up"><span>{r.label}</span><b><s>{r.value}</s>{r.upgradedTo}</b></li>)}</ul>
                      </>
                    )}
                    {sum.standardGroups.map((g) => (
                      <div key={g.title}>
                        <p className="bp-sum2__g">{g.title}</p>
                        <ul className="bp-sum2__list">{g.rows.map((r, i) => <li key={r.label + i}><span>{r.label}</span><b>{r.value}</b></li>)}</ul>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>
            <p className="bp-sum2__fine">{v2.finePrint}</p>
          </div>

          <div className="bp-quote" id="bp-quote" ref={quoteRef}>
            <p className="bp-quote__note">
              {stale ? (
                <>You&apos;ve changed your build since you started the form.{" "}
                  <button type="button" className="link-button" onClick={refresh}>
                    Update the form with your changes
                  </button>{" "}(you&apos;ll re-enter your details).</>
              ) : v2.formReady}
            </p>
            <LeadForm key={formSrc} src={formSrc} origin={form.origin} title={form.title} />
          </div>
        </aside>

        <div className={`bp-bar bp-bar--v2${bar ? " is-on" : ""}`} aria-hidden={!bar}>
          <div className="bp-bar__text">
            <small>{priceWord} as built · {label} · {optsLabel}</small>
            <strong>{sum.base ? usd(sum.total) : "On quote"}</strong>
          </div>
          <button type="button" className="bp-bar__button" tabIndex={bar ? 0 : -1} onClick={() => scrollTo("bp-quote")}>{v2.barButton}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="bp">
      <div className="bp__main">
        {before}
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
