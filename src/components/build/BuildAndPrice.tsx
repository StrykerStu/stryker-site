"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LeadForm } from "@/components/LeadForm";
import type { BuildPriceFile } from "@/lib/build-price/types";
import {
  AXLE_SET, axleBlock, axleStep, buildText, clearAll, clearSet, initialState, lengthChoices, modelLabel, optionSections,
  palette, pickLength, pickVariant, prepare, removeOption, setQty, summary, toggle, usd, type BuildState, type OptionView,
} from "@/lib/build-price/engine";

const FORM_DEBOUNCE_MS = 900;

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
  const [open, setOpen] = useState<Set<string>>(() => new Set(P.initialOpen));

  const update = useCallback((fn: (P: ReturnType<typeof prepare>, s: BuildState) => BuildState) => setS((cur) => fn(P, cur)), [P]);

  // Keep ?variant= in step with the build, so the link can be shared.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("variant") === s.sku) return;
    url.searchParams.set("variant", s.sku);
    window.history.replaceState(window.history.state, "", url);
  }, [s.sku]);

  // ---- quote form sync (live formSync) ----
  const desiredSrc = `${form.src}&build_details=${encodeURIComponent(buildText(P, s, productTitle))}`;
  const [formSrc, setFormSrc] = useState(desiredSrc);
  const [touched, setTouched] = useState(false);
  const quoteRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (touched || desiredSrc === formSrc) return;
    const t = setTimeout(() => setFormSrc(desiredSrc), FORM_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [desiredSrc, formSrc, touched]);
  useEffect(() => {
    // Focus moving into the form's iframe blurs the window: the visitor has started typing.
    const onBlur = () => setTimeout(() => {
      const a = document.activeElement;
      if (a instanceof HTMLIFrameElement && quoteRef.current?.contains(a)) setTouched(true);
    }, 0);
    const onLead = () => setTouched(true);
    window.addEventListener("blur", onBlur);
    window.addEventListener("stryker:lead_submitted", onLead);
    return () => { window.removeEventListener("blur", onBlur); window.removeEventListener("stryker:lead_submitted", onLead); };
  }, []);
  const stale = touched && desiredSrc !== formSrc;

  // ---- sticky bar: shown when neither the total nor the quote card is on screen ----
  const totalRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState(false);
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const els = [totalRef.current, quoteRef.current].filter(Boolean) as Element[];
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      setBar(els.every((el) => seen.get(el) === false));
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const sum = summary(P, s);
  const steps = lengthChoices(P, s);
  const sections = optionSections(P, s);
  const showAxles = axleStep(P, s);
  const axles = showAxles ? axleBlock(P, s) : null;
  const colors = palette(P);
  const colorStep = !file.noColor;
  const optionsStep = colorStep ? 3 : 2;
  const priceWord = file.priceWord || "List price";
  const label = modelLabel(P, s);
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const row = (o: OptionView) => (
    <li key={o.key} className={`bp-opt${o.on ? " is-on" : ""}${o.disabled && !o.included ? " is-off" : ""}${o.child ? " bp-opt--child" : ""}`}>
      <label className="bp-opt__main">
        <input
          type={o.control}
          name={o.radioName}
          checked={o.on}
          disabled={o.disabled}
          readOnly
          onClick={() => update((P, s) => toggle(P, s, o.key))}
        />
        <span className="bp-opt__text">
          <span className="bp-opt__name">{o.name}</span>
          {o.notes.map((n) => <small key={n} className="bp-opt__note">{n}</small>)}
          {o.why && !o.included && <small className="bp-opt__why">{o.why}</small>}
        </span>
        <span className="bp-opt__price">
          <strong>{o.price}</strong>
          {o.sub && <small>{o.sub}</small>}
        </span>
      </label>
      {o.qty != null && (
        <label className="bp-opt__qty">
          Qty
          <input type="number" min={1} max={24} value={o.qty} onChange={(e) => update((P, s) => setQty(P, s, o.key, Number(e.target.value)))} />
        </label>
      )}
      {o.children.length > 0 && <ul className="bp-opt__children">{o.children.map(row)}</ul>}
    </li>
  );

  return (
    <div className="bp">
      <div className="bp__main">
        <h2 className="bp__heading">Configure your {file.noun || "trailer"}</h2>

        {/* Step 1: length / model */}
        <section className="bp-step" aria-labelledby="bp-step-1">
          <h3 className="bp-step__title" id="bp-step-1"><span className="bp-step__num">1</span>{file.step1Heading || "Deck length"}</h3>
          {file.step1Help && <p className="bp-step__help">{file.step1Help}</p>}
          {steps.showLengths && (
            <div className="bp-lengths" role="radiogroup" aria-label={file.step1Heading || "Deck length"}>
              {steps.lengths.map((l) => (
                <button key={l.length} type="button" role="radio" aria-checked={l.active} className={`bp-card${l.active ? " is-on" : ""}`}
                  onClick={() => update((P, s) => pickLength(P, s, l.length))}>
                  <span className="bp-card__title">{l.length}′</span>
                  {l.axleLabel && <span className="bp-card__sub">{l.axleLabel}</span>}
                  <span className="bp-card__price">{l.from ? `${l.fromWord ? "From " : ""}${usd(l.from)}` : "Price on quote"}</span>
                </button>
              ))}
            </div>
          )}
          {steps.axles && (
            <div className="bp-axles">
              <p className="bp-sub">{steps.axles.label}</p>
              <div className="bp-lengths" role="radiogroup" aria-label={steps.axles.label}>
                {steps.axles.items.map((a) => (
                  <button key={a.sku} type="button" role="radio" aria-checked={a.active} className={`bp-card${a.active ? " is-on" : ""}`}
                    onClick={() => update((P, s) => pickVariant(P, s, a.sku))}>
                    <span className="bp-card__title bp-card__title--small">{a.label}</span>
                    {a.note && <span className="bp-card__sub">{a.note}</span>}
                    <span className="bp-card__price">{usd(a.price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {axles && (
            <div className="bp-axles">
              <p className="bp-sub">{axles.heading}</p>
              <ul className="bp-opts">
                <li className={`bp-opt${axles.included.on ? " is-on" : ""}`}>
                  <label className="bp-opt__main">
                    <input type="radio" name={`bp-${file.code}-${AXLE_SET}`} checked={axles.included.on} readOnly
                      onClick={() => update((P, s) => clearSet(P, s, AXLE_SET))} />
                    <span className="bp-opt__text">
                      <span className="bp-opt__name">{axles.included.name}</span>
                      <small className="bp-opt__note">{axles.included.detail}</small>
                    </span>
                    <span className="bp-opt__price"><strong>Included</strong></span>
                  </label>
                </li>
              </ul>
              {axles.groups.map((g) => (
                <div key={g.title} className="bp-group">
                  <p className="bp-family">{g.title}{g.detail && <small>{g.detail}</small>}</p>
                  <ul className="bp-opts">{g.items.map(row)}</ul>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Step 2: color */}
        {colorStep && (
          <section className="bp-step" id="bp-color" aria-labelledby="bp-step-2">
            <h3 className="bp-step__title" id="bp-step-2"><span className="bp-step__num">2</span>Color</h3>
            <div className="bp-swatches" role="radiogroup" aria-label="Powder coat color">
              {colors.map(([name, hex, premium]) => (
                <button key={name} type="button" role="radio" aria-checked={s.color === name} aria-label={name} title={name}
                  className={`bp-swatch${s.color === name ? " is-on" : ""}`}
                  onClick={() => setS((cur) => ({ ...cur, color: cur.color === name ? null : name }))}>
                  <span className="bp-swatch__chip" style={{ background: hex }} />
                  <span className="bp-swatch__name">{name}{premium && file.premiumMsrp ? <small> +{usd(file.premiumMsrp)}</small> : null}</span>
                </button>
              ))}
            </div>
            <p className="bp-step__help">{s.color ? <>Color: <strong>{s.color}</strong></> : "No color picked yet"}</p>
            {file.colorNote && <p className="bp-step__help">{file.colorNote}</p>}
          </section>
        )}

        {/* Step 3: options */}
        {sections.length > 0 && (
          <section className="bp-step" id="bp-options" aria-labelledby="bp-step-3">
            <div className="bp-step__head">
              <h3 className="bp-step__title" id="bp-step-3"><span className="bp-step__num">{optionsStep}</span>Upgrades &amp; options</h3>
              <p className="bp-step__tools">
                <button type="button" className="link-button" onClick={() => setOpen(open.size === sections.length ? new Set() : new Set(sections.map((x) => x.key)))}>
                  {open.size === sections.length ? "Collapse all" : "Expand all"}
                </button>
                {sum.added.length > 0 && <> · <button type="button" className="link-button" onClick={() => update(clearAll)}>Clear options</button></>}
              </p>
            </div>
            {sections.map((sec) => (
              <details key={sec.key} className="bp-sec" open={open.has(sec.key)}
                onToggle={(e) => {
                  const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                  setOpen((cur) => { if (cur.has(sec.key) === isOpen) return cur; const n = new Set(cur); if (isOpen) n.add(sec.key); else n.delete(sec.key); return n; });
                }}>
                <summary>
                  <span className="bp-sec__label">{sec.label}</span>
                  <span className={`bp-sec__meta${sec.metaOn ? " is-on" : ""}`}>{sec.meta}</span>
                </summary>
                <div className="bp-sec__body">
                  {sec.blocks.map((b, i) =>
                    b.type === "head" ? (
                      <div key={i} className="bp-set">
                        <p className="bp-set__title">{b.title} <span className="bp-set__tag">{b.tag}</span></p>
                        {b.detail && <p className="bp-set__detail">{b.detail}</p>}
                      </div>
                    ) : b.type === "family" ? (
                      <p key={i} className="bp-family">{b.title}{b.detail && <small>{b.detail}</small>}</p>
                    ) : (
                      <ul key={i} className="bp-opts">{b.items.map(row)}</ul>
                    ),
                  )}
                </div>
              </details>
            ))}
          </section>
        )}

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
                <button type="button" className="link-button" onClick={() => { setTouched(false); setFormSrc(desiredSrc); }}>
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
