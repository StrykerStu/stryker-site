"use client";

import { useMemo, useState, type ReactNode } from "react";
import { LeadForm } from "@/components/LeadForm";
import { PartSteps, type Updater } from "@/components/build/PartSteps";
import { useQuoteForm } from "@/components/build/useQuoteForm";
import type { BuildPriceFile } from "@/lib/build-price/types";
import {
  initialState, lineTotal, modelLabel, optText, optionSections, palette, perFt, pickLength, prepare, qtyOf, removeOption,
  summary, totals, usd, variantOf, cleanDesc, incl, type BuildState, type Prepared,
} from "@/lib/build-price/engine";

interface PartIn {
  part: { title: string; variants: { sku: string; length: number; price: number; compareAtPrice?: number }[] };
  file: BuildPriceFile;
}

interface Props {
  heading: string;
  subheading: string;
  trailers: (PartIn & { label: string })[];
  bin?: PartIn;
  maxBins: number;
  binNote?: string;
  productTitle: string;
  /** Quote form URL without the build; `&build_details=` is added here. */
  form: { src: string; origin: string; title: string };
  /** ?hitch=pintle&length=16 preselects, as on the live page. */
  initialHitch?: string;
  initialLength?: number;
  after?: ReactNode;
  /** Shown at the top of the main column, e.g. a lone photo beside the summary. */
  before?: ReactNode;
  disclaimer?: string;
  /** Color picked at start for the trailer and bins when offered (layout.json productPage.buildDefaultColor). */
  defaultColor?: string;
}

interface State { hitch: number; t: BuildState[]; b: BuildState | null; bins: number }

/**
 * Roll off package builder, after the live `build-package*` templates (assets/build-package.js):
 * pick a hitch, then that trailer's deck length, color and options, then how many bins (always the
 * trailer's deck length), their color and options. Each part keeps its own price file and site prices;
 * the package total and the build text for the quote form cover the trailer plus every bin.
 */
export function PackageBuilder({ heading, subheading, trailers, bin, maxBins, binNote, productTitle, form, initialHitch, initialLength, after, before, disclaimer, defaultColor }: Props) {
  const PB = useMemo(() => (bin ? prepare(bin.file, bin.part.variants) : null), [bin]);
  const PT = useMemo(() => {
    const binLens = PB ? new Set(PB.variants.map((v) => v.length)) : null;
    return trailers.map((t) => {
      const P = prepare(t.file, t.part.variants);
      return { label: t.label, P: { ...P, variants: P.variants.filter((v) => !binLens || binLens.has(v.length)) } as Prepared };
    }).filter((t) => t.P.variants.length);
  }, [trailers, PB]);
  // Standard Price / You Save: from the parts' compare-at prices.
  const compare = useMemo(() => {
    const m = new Map<string, number>();
    [...trailers, ...(bin ? [bin] : [])].forEach((p) => p.part.variants.forEach((v) => { if (v.compareAtPrice && v.compareAtPrice > v.price) m.set(v.sku, v.compareAtPrice); }));
    return m;
  }, [trailers, bin]);

  const [st, setSt] = useState<State>(() => {
    const h = initialHitch ? PT.findIndex((t) => t.label.toLowerCase().startsWith(initialHitch.toLowerCase())) : -1;
    const hitch = Math.max(0, h);
    const t = PT.map(({ P }) => { const s = initialState(P, undefined, defaultColor); return initialLength ? pickLength(P, s, initialLength) : s; });
    const L = variantOf(PT[hitch].P, t[hitch]).length;
    const b = PB ? pickLength(PB, initialState(PB, undefined, defaultColor), L) : null;
    return { hitch, t, b, bins: 1 };
  });

  /** Bins always follow the trailer's deck length. */
  const follow = (s: State): State => {
    if (!PB || !s.b) return s;
    const L = variantOf(PT[s.hitch].P, s.t[s.hitch]).length;
    return variantOf(PB, s.b).length === L ? s : { ...s, b: pickLength(PB, s.b, L) };
  };
  const cur = PT[st.hitch];
  const ts = st.t[st.hitch];
  const updateTrailer: Updater = (fn) => setSt((s) => follow({ ...s, t: s.t.map((x, i) => (i === s.hitch ? fn(PT[i].P, x) : x)) }));
  const updateBin: Updater = (fn) => setSt((s) => (PB && s.b ? { ...s, b: fn(PB, s.b) } : s));
  const pickHitch = (i: number) => setSt((s) => {
    // Keep the deck length, and the color if the other trailer has none yet.
    const L = variantOf(PT[s.hitch].P, s.t[s.hitch]).length;
    const color = s.t[s.hitch].color;
    const t = s.t.map((x, j) => {
      if (j !== i) return x;
      const y = pickLength(PT[j].P, x, L);
      return y.color || !color || !palette(PT[j].P).some(([n]) => n === color) ? y : { ...y, color };
    });
    return follow({ ...s, hitch: i, t });
  });

  const tt = totals(cur.P, ts);
  const tv = variantOf(cur.P, ts);
  const bt = PB && st.b ? totals(PB, st.b) : null;
  const bv = PB && st.b ? variantOf(PB, st.b) : null;
  const total = tt.total + (bt ? st.bins * bt.total : 0);
  const msrp = (v: { sku: string; price: number }) => compare.get(v.sku) ?? v.price;
  const standard = total + (msrp(tv) - tv.price) + (bv ? st.bins * (msrp(bv) - bv.price) : 0);
  const L = tv.length;
  const model = cur.P.D.model;
  const binName = PB && st.b && bv
    ? `${bv.length}′ ${PB.D.model}${PB.variants.filter((x) => x.length === bv.length).length > 1 && bv.axleLabel ? `, ${bv.axleLabel}` : ""}`
    : "";
  const binsWord = (n: number) => `${n} bin${n === 1 ? "" : "s"}`;

  // The build text, in the live package format.
  const text = `${productTitle} | Trailer: ${model} ${cur.label} ${modelLabel(cur.P, ts)} (${tv.sku}) ${usd(tv.price)} | Trailer color: ${ts.color || "not picked"}`
    + ` | Trailer options: ${optText(cur.P, ts) || "none"}`
    + (!PB || !st.b || !bt || !bv ? ` | Price as built: ${usd(total)}`
      : ` | Bins: ${st.bins} x ${binName} (${bv.sku}) ${usd(bv.price)} each | Bin color: ${st.b.color || "not picked"}`
        + ` | Bin options (each bin): ${optText(PB, st.b) || "none"} | Bins as built: ${st.bins} x ${usd(bt.total)} = ${usd(st.bins * bt.total)}`
        + ` | Package price as built: ${usd(total)}`);
  const { formSrc, stale, refresh, quoteRef, totalRef, bar } = useQuoteForm(form.src, text);

  // Step numbers: 1 hitch, then the trailer's steps, then the bins'.
  const trailerSteps = 1 + (cur.P.D.noColor ? 0 : 1) + (optionSections(cur.P, ts).length ? 1 : 0);
  // One trailer (a package per hitch): no hitch step.
  const oneHitch = PT.length === 1;
  const binFirst = (oneHitch ? 1 : 2) + trailerSteps;
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const tSum = summary(cur.P, ts);
  const bSum = PB && st.b ? summary(PB, st.b) : null;
  const swatch = (P: Prepared, name: string | null) => palette(P).find(([n]) => n === name)?.[1];
  const tSave = msrp(tv) - tv.price;

  return (
    <div className="bp bp--v2 bpk">
      <div className="bp__main">
        {before}
        <div className="bpk__intro">
          <h2 className="bp__heading">{heading}</h2>
          <p>{subheading}</p>
        </div>

        {!oneHitch && <section className="bp-step" aria-labelledby="bpk-step-hitch">
          <h3 className="bp-step__title" id="bpk-step-hitch"><span className="bp-step__num">1</span>Hitch</h3>
          <p className="bp-step__help">Pick how you tow it.</p>
          <div className="bp-lengths" role="radiogroup" aria-label="Hitch">
            {PT.map((t, i) => (
              <button key={t.label} type="button" role="radio" aria-checked={i === st.hitch} className={`bp-card${i === st.hitch ? " is-on" : ""}`} onClick={() => pickHitch(i)}>
                <span className="bp-card__title bp-card__title--small">{t.label}</span>
                <span className="bp-card__price">trailer from {usd(Math.min(...t.P.variants.map((v) => v.price)))}</span>
              </button>
            ))}
          </div>
        </section>}

        <PartSteps
          key={`t${st.hitch}`}
          P={cur.P}
          s={ts}
          update={updateTrailer}
          id={`bpk-t${st.hitch}`}
          first={oneHitch ? 1 : 2}
          lengthHeading="Trailer deck length"
          lengthHelp={`Every trailer includes all standard features.${PB ? " Bins are built to match the deck length." : ""}`}
          lengthExtra={tSave > 0 ? (
            <div className="bpk-save">
              <p className="bpk-save__title">{L}′ {cur.label} base trailer</p>
              <div><span>Standard Price</span><s>{usd(msrp(tv))}</s></div>
              <div className="is-save"><span>You Save</span><b>{usd(tSave)}</b></div>
              <div><span>Sale Price</span><b>{usd(tv.price)}</b></div>
            </div>
          ) : undefined}
          colorHeading="Trailer color"
          colorHelp="Powder coat is included at no charge. Swatches are approximate; ask to see a sample."
          optionsHeading="Trailer options"
          optionsHelp="Add the options you need. Where only one choice makes sense, picking one replaces the other."
        />

        {PB && st.b && bt && (
          <div className="bpk__bins" id="bpk-bins">
            <PartSteps
              P={PB}
              s={st.b}
              update={updateBin}
              id="bpk-b"
              first={binFirst}
              lockLength
              lengthHeading="Roll off bins"
              lengthHelp={`${L}′ ${PB.D.model} bins to fit your ${L}′ trailer${binNote ? `. ${binNote}` : ""}`}
              lengthExtra={(
                <>
                  <p className="bp-sub">How many bins?</p>
                  <div className="bp-lengths" role="radiogroup" aria-label="How many bins?">
                    {Array.from({ length: maxBins }, (_, i) => i + 1).map((n) => (
                      <button key={n} type="button" role="radio" aria-checked={n === st.bins} className={`bp-card${n === st.bins ? " is-on" : ""}`}
                        onClick={() => setSt((s) => ({ ...s, bins: n }))}>
                        <span className="bp-card__title">{n}</span>
                        <span className="bp-card__price">{n === 1 ? "bin" : "bins"} · {usd(n * bt.total)}</span>
                      </button>
                    ))}
                  </div>
                  <p className="bp-step__help">Every bin in the package is built the same way. Need bins set up differently? Tell us in your quote.</p>
                </>
              )}
              colorHeading="Bin color"
              colorHelp="Bin color is included at no charge. Swatches are approximate; ask to see a sample."
              optionsHeading="Bin options"
              optionsTag="Priced per bin"
              optionsHelp="Options apply to every bin in the package."
            />
          </div>
        )}

        {after}
      </div>

      <aside className="bp__aside">
        <div className="bp-summary pdp-card">
          <h2 className="bp-summary__heading">Your package</h2>
          <p className="bp-summary__title">{productTitle}</p>
          <p className="bp-chips">
            <span className="bp-chip">{cur.label}</span>
            <span className="bp-chip">{modelLabel(cur.P, ts)}</span>
            {ts.color
              ? <span className="bp-chip"><span className="bp-chip__dot" style={{ background: swatch(cur.P, ts.color) }} />Trailer: {ts.color}</span>
              : <button type="button" className="bp-chip bp-chip--add" onClick={() => scrollTo(`bpk-t${st.hitch}-color`)}>+ Pick trailer color</button>}
            {PB && st.b && <span className="bp-chip">{binsWord(st.bins)}</span>}
            {PB && st.b && (st.b.color
              ? <span className="bp-chip"><span className="bp-chip__dot" style={{ background: swatch(PB, st.b.color) }} />Bins: {st.b.color}</span>
              : <button type="button" className="bp-chip bp-chip--add" onClick={() => scrollTo("bpk-b-color")}>+ Pick bin color</button>)}
          </p>
          <div className="bp-total" ref={totalRef}>
            {standard > total && (
              <div className="bpk-save bpk-save--sum">
                <div><span>Standard Price</span><s>{usd(standard)}</s></div>
                <div className="is-save"><span>You Save</span><b>{usd(standard - total)}</b></div>
              </div>
            )}
            <span className="bp-total__label">{standard > total ? "Sale Price" : "Package price as built"}</span>
            <span className="bp-total__value">{usd(total)}</span>
            <small className="bp-total__split">
              {bt ? `${usd(tt.total)} trailer + ${usd(st.bins * bt.total)} for ${binsWord(st.bins)}` : tt.opt ? `${usd(tt.base)} base + ${usd(tt.opt)} options` : ""}
            </small>
          </div>
          <div className="bp-added">
            <p className="bp-added__title">In your package</p>
            <ul>
              <li><span>{modelLabel(cur.P, ts)} {model} {cur.label} trailer</span><span className="bp-added__price">{usd(tv.price)}</span></li>
              {tt.picks.filter((o) => !incl(o)).map((o) => (
                <li key={"t" + o.key}>
                  <span>{cleanDesc(o.desc)}{qtyOf(cur.P, ts, o) > 1 && !perFt(o) ? ` × ${qtyOf(cur.P, ts, o)}` : ""}</span>
                  <span className="bp-added__price">+{usd(lineTotal(cur.P, ts, o))}</span>
                  <button type="button" className="bp-added__remove" aria-label={`Remove ${cleanDesc(o.desc)}`} onClick={() => updateTrailer((P, s) => removeOption(P, s, o.key))}>×</button>
                </li>
              ))}
              {PB && st.b && bt && bv && (
                <>
                  <li><span>{st.bins} × {binName} bin{st.bins === 1 ? "" : "s"}{st.bins > 1 ? ` (${usd(bv.price)} each)` : ""}</span><span className="bp-added__price">{usd(st.bins * bv.price)}</span></li>
                  {bt.picks.filter((o) => !incl(o)).map((o) => (
                    <li key={"b" + o.key}>
                      <span>{cleanDesc(o.desc)}{st.bins > 1 ? ` (${st.bins} × ${usd(lineTotal(PB, st.b!, o))})` : ""}</span>
                      <span className="bp-added__price">+{usd(st.bins * lineTotal(PB, st.b!, o))}</span>
                      <button type="button" className="bp-added__remove" aria-label={`Remove ${cleanDesc(o.desc)}`} onClick={() => updateBin((P, s) => removeOption(P, s, o.key))}>×</button>
                    </li>
                  ))}
                </>
              )}
            </ul>
          </div>
          {(tSum.standardCount > 0 || (bSum && bSum.standardCount > 0)) && (
            <details className="bp-standard">
              <summary>Standard features ({tSum.standardCount + (bSum?.standardCount ?? 0)})</summary>
              {[["Trailer", tSum] as const, ...(bSum ? [["Each bin", bSum] as const] : [])].map(([name, sum]) => (
                <div key={name} className="bp-standard__part">
                  <p className="bp-standard__part-title">{name}</p>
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
                </div>
              ))}
            </details>
          )}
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
          <small>Package price as built · {bt ? `${L}′ trailer + ${binsWord(st.bins)}` : `${L}′ ${cur.label}`}</small>
          <strong>{usd(total)}</strong>
        </div>
        <button type="button" className="button button--primary" tabIndex={bar ? 0 : -1} onClick={() => scrollTo("bp-quote")}>Get my quote</button>
      </div>
    </div>
  );
}
