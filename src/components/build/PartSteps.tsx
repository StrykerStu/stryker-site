"use client";

import { useState, type ReactNode } from "react";
import type { BuildPriceFile } from "@/lib/build-price/types";
import {
  AXLE_SET, axleBlock, axleStep, clearAll, clearSet, lengthChoices, optionSections, palette, pickLength, pickVariant,
  setQty, summary, toggle, usd, type BuildState, type OptionView, type Prepared,
} from "@/lib/build-price/engine";

export type Updater = (fn: (P: Prepared, s: BuildState) => BuildState) => void;

interface Props {
  P: Prepared;
  s: BuildState;
  update: Updater;
  /** Unique per configurator on the page: prefixes ids and radio names. */
  id: string;
  /** Number of the first step shown. */
  first?: number;
  lengthHeading?: string;
  lengthHelp?: ReactNode;
  /** Length is set elsewhere (bins follow the trailer): only the choice between same-length variants is shown. */
  lockLength?: boolean;
  /** Extra content at the end of the length step (e.g. "How many bins?"). */
  lengthExtra?: ReactNode;
  colorHeading?: string;
  colorHelp?: ReactNode;
  optionsHeading?: string;
  optionsHelp?: ReactNode;
  /** Shown beside the options heading, e.g. "Priced per bin". */
  optionsTag?: string;
  /** v2 layout (live build-and-price-line): color name beside the step title, help above the swatches, "Included" step. */
  v2?: { noColor: string; includedNote: string; addNote: string };
}

/**
 * The steps of one build-and-price part: deck length (and axle package), color, options.
 * Used by the single-model configurator and, once per part, by the package builder.
 */
export function PartSteps({
  P, s, update, id, first = 1, lengthHeading, lengthHelp, lockLength, lengthExtra,
  colorHeading = "Color", colorHelp, optionsHeading = "Upgrades & options", optionsHelp, optionsTag, v2,
}: Props) {
  const file: BuildPriceFile = P.D;
  const [open, setOpen] = useState<Set<string>>(() => new Set(P.initialOpen));
  const sum = summary(P, s);
  const steps = lengthChoices(P, s);
  const sections = optionSections(P, s);
  const showAxles = axleStep(P, s);
  const axles = showAxles ? axleBlock(P, s) : null;
  const colors = palette(P);
  const colorStep = !file.noColor;
  const showLengthStep = !lockLength || !!steps.axles || !!lengthExtra;
  let n = first;
  const lengthNum = showLengthStep ? n++ : 0;
  const colorNum = colorStep ? n++ : 0;
  const optionsNum = sections.length > 0 ? n++ : 0;
  const heading1 = lengthHeading || file.step1Heading || "Deck length";
  // Every option is part of the model (e.g. the HSE's upgrades): shown as an "Included" checklist.
  const allIncluded = !!v2 && P.options.length > 0 && P.options.every((o) => o.unit === "INCLUDED");
  // v2: one "Options" step. Options that come with the build are highlighted, locked boxes; the rest can be added.
  const anyIncluded = P.options.some((o) => o.unit === "INCLUDED");
  const optionsTitle = optionsHeading;
  const optionsNote = v2 && anyIncluded ? (allIncluded ? v2.includedNote : `${v2.includedNote} ${v2.addNote}`) : optionsHelp;
  const colorHelpText = colorHelp ?? file.colorNote;
  // Pages built from catalog configs: one grid of option cards, no categories (owner).
  const flat = !!P.D.flatOptions;

  const row = (o: OptionView) => (
    <li key={o.key} className={`bp-opt${o.on ? " is-on" : ""}${o.disabled && !o.included ? " is-off" : ""}${o.child ? " bp-opt--child" : ""}${o.included ? " is-incl" : ""}`}>
      <label className="bp-opt__main">
        <input
          type={o.control}
          name={o.radioName ? `${id}-${o.radioName}` : undefined}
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
    <>
      {showLengthStep && (
        <section className="bp-step" aria-labelledby={`${id}-step-length`}>
          <h3 className="bp-step__title" id={`${id}-step-length`}><span className="bp-step__num">{lengthNum}</span>{heading1}</h3>
          {(lengthHelp ?? file.step1Help) && <p className="bp-step__help">{lengthHelp ?? file.step1Help}</p>}
          {!lockLength && steps.showLengths && (
            <div className="bp-lengths" role="radiogroup" aria-label={heading1}>
              {steps.lengths.map((l) => (
                <button key={l.length} type="button" role="radio" aria-checked={l.active} className={`bp-card${l.active ? " is-on" : ""}`}
                  onClick={() => update((P, s) => pickLength(P, s, l.length))}>
                  <span className="bp-card__title">{l.length}′</span>
                  {l.axleLabel && <span className="bp-card__sub">{l.axleLabel}</span>}
                  <span className="bp-card__price">{l.from ? `${l.fromWord ? "from " : ""}${usd(l.from)}` : "Price on quote"}</span>
                </button>
              ))}
            </div>
          )}
          {steps.axles && (
            <div className="bp-axles">
              <p className="bp-sub">{steps.axles.label}</p>
              <div className="bp-lengths" role="radiogroup" aria-label={steps.axles.label}>
                {steps.axles.items.map((a) => (
                  <button key={a.key} type="button" role="radio" aria-checked={a.active} className={`bp-card${a.active ? " is-on" : ""}`}
                    onClick={() => update((P, s) => pickVariant(P, s, a.sku))}>
                    <span className="bp-card__title bp-card__title--small">{a.label}</span>
                    {a.note && <span className="bp-card__sub">{a.note}</span>}
                    <span className="bp-card__price">{usd(a.price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {steps.platforms && (
            <div className="bp-axles">
              <p className="bp-sub">{steps.platforms.label}</p>
              <div className="bp-lengths" role="radiogroup" aria-label={steps.platforms.label}>
                {steps.platforms.items.map((a) => (
                  <button key={a.key} type="button" role="radio" aria-checked={a.active} className={`bp-card${a.active ? " is-on" : ""}`}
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
                    <input type="radio" name={`${id}-${file.code}-${AXLE_SET}`} checked={axles.included.on} readOnly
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
          {lengthExtra}
        </section>
      )}

      {colorStep && (
        <section className="bp-step" id={`${id}-color`} aria-labelledby={`${id}-step-color`}>
          <h3 className="bp-step__title" id={`${id}-step-color`}><span className="bp-step__num">{colorNum}</span>{colorHeading}
            {v2 && <span className="bp-step__aside">{s.color ?? v2.noColor}</span>}
          </h3>
          {v2 && colorHelpText && <p className="bp-step__help">{colorHelpText}</p>}
          <div className="bp-swatches" role="radiogroup" aria-label={colorHeading}>
            {colors.map(([name, hex, premium]) => (
              <button key={name} type="button" role="radio" aria-checked={s.color === name} aria-label={name} title={name}
                className={`bp-swatch${s.color === name ? " is-on" : ""}`}
                onClick={() => update((_, cur) => ({ ...cur, color: cur.color === name ? null : name }))}>
                <span className="bp-swatch__chip" style={{ background: hex }} />
                <span className="bp-swatch__name">{name}{premium && file.premiumMsrp ? <small> +{usd(file.premiumMsrp)}</small> : null}</span>
              </button>
            ))}
          </div>
          {!v2 && <p className="bp-step__help">{s.color ? <>Color: <strong>{s.color}</strong></> : "No color picked yet"}</p>}
          {!v2 && colorHelpText && <p className="bp-step__help">{colorHelpText}</p>}
        </section>
      )}

      {sections.length > 0 && (
        <section className="bp-step" id={`${id}-options`} aria-labelledby={`${id}-step-options`}>
          <div className="bp-step__head">
            <h3 className="bp-step__title" id={`${id}-step-options`}>
              <span className="bp-step__num">{optionsNum}</span>{optionsTitle}
              {optionsTag && <span className="bp-step__tag">{optionsTag}</span>}
            </h3>
            {flat ? (sum.added.length > 0 && <p className="bp-step__tools">
              <button type="button" className="link-button" onClick={() => update(clearAll)}>Clear options</button>
            </p>) : !allIncluded && <p className="bp-step__tools">
              <button type="button" className="link-button" onClick={() => setOpen(open.size === sections.length ? new Set() : new Set(sections.map((x) => x.key)))}>
                {open.size === sections.length ? "Collapse all" : "Expand all"}
              </button>
              {sum.added.length > 0 && <> · <button type="button" className="link-button" onClick={() => update(clearAll)}>Clear options</button></>}
            </p>}
          </div>
          {!(flat && v2) && optionsNote && <p className="bp-step__help">{optionsNote}</p>}
          {/* Catalog-config pages: no categories, just the option cards in catalog order. */}
          {flat && <ul className="bp-opts">{sections.flatMap((sec) => sec.blocks.flatMap((b) => (b.type === "cards" ? b.items : []))).map(row)}</ul>}
          {!flat && sections.map((sec) => (
            <details key={sec.key} className="bp-sec" open={open.has(sec.key)}
              onToggle={(e) => {
                const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                setOpen((cur) => { if (cur.has(sec.key) === isOpen) return cur; const n = new Set(cur); if (isOpen) n.add(sec.key); else n.delete(sec.key); return n; });
              }}>
              <summary>
                <span className="bp-sec__label">{sec.label}</span>
                <span className={`bp-sec__meta${sec.metaOn ? " is-on" : ""}`}>{sec.meta}</span>
              </summary>
              <div className={`bp-sec__body${!v2 && sec.blocks.every((b) => b.type === "cards" && b.items.every((o) => o.included)) ? " bp-sec__body--incl" : ""}`}>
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
    </>
  );
}
