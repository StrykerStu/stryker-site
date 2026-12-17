"use client";

import { useId, useState } from "react";
import type { CalculatorConfig } from "@/lib/data/types";

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export interface CalcResult {
  totalDeal: number;
  down: number;
  financed: number;
  /** The down payment field is set by the tier and cannot be edited. */
  downLocked: boolean;
  hint: string;
  options: { months: number; monthly: number }[];
}

/**
 * The live payment calculator's math (custom liquid on `page.zoho-approval`), unchanged:
 * total = price + tax + fees; the tier sets the APR and down payment rules; loans use the
 * standard amortized payment; rent to own divides the financed amount by a fixed divisor.
 */
export function calculate(cfg: CalculatorConfig, input: { price: number; taxPct: number; fees: number; tier: string; down: number }): CalcResult {
  const tier = cfg.tiers.find((t) => t.id === input.tier) ?? cfg.tiers[0];
  const totalDeal = input.price + input.price * (input.taxPct / 100) + input.fees;
  let down = input.down;
  let hint = "Optional (default $0)";
  let downLocked = false;
  if (tier.fixedDown !== undefined) {
    down = tier.fixedDown; downLocked = true; hint = `Fixed ${money(tier.fixedDown).replace(".00", "")} down`;
  } else if (tier.fixedDownPct !== undefined) {
    down = totalDeal * (tier.fixedDownPct / 100); downLocked = true; hint = `Fixed ${tier.fixedDownPct}% down`;
  } else if (tier.minDownPct) {
    hint = `Minimum ${tier.minDownPct}% required`;
    down = Math.max(down, totalDeal * (tier.minDownPct / 100));
  }
  const financed = Math.max(0, totalDeal - down);
  const terms = tier.divisors ? Object.keys(tier.divisors).map(Number) : cfg.terms;
  const options = terms.map((months) => {
    if (tier.divisors) return { months, monthly: financed / tier.divisors[String(months)] };
    const r = (tier.apr ?? 0) / 100 / 12;
    const monthly = financed <= 0 || r === 0 ? financed / months : (financed * (r * (1 + r) ** months)) / ((1 + r) ** months - 1);
    return { months, monthly };
  });
  return { totalDeal, down, financed, downLocked, hint, options };
}

/** Payment calculator: estimates only, nothing is sent anywhere. */
export function PaymentCalculator({ config }: { config: CalculatorConfig }) {
  const id = useId();
  const [price, setPrice] = useState(String(config.price));
  const [taxPct, setTaxPct] = useState(config.taxDefault);
  const [fees, setFees] = useState(String(config.fees));
  const [tier, setTier] = useState(config.tiers[0].id);
  const [down, setDown] = useState("0");
  const result = calculate(config, { price: Number(price) || 0, taxPct, fees: Number(fees) || 0, tier, down: Number(down) || 0 });
  const note = config.tiers.find((t) => t.id === tier)?.note;
  const f = (name: string) => `${id}-${name}`;

  return (
    <section className="calc" aria-labelledby={f("h")}>
      <h2 id={f("h")}>Payment Calculator</h2>
      <div className="calc__grid">
        <label htmlFor={f("price")}>Unit Price ($)
          <input id={f("price")} type="number" inputMode="decimal" min={0} max={999999} value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label htmlFor={f("tax")}>Sales Tax (%)
          <select id={f("tax")} value={taxPct} onChange={(e) => setTaxPct(Number(e.target.value))}>
            {config.taxRates.map((r) => <option key={r} value={r}>{r}%</option>)}
          </select>
        </label>
        <label htmlFor={f("fees")}>Fees ($)
          <input id={f("fees")} type="number" inputMode="decimal" min={0} value={fees} onChange={(e) => setFees(e.target.value)} />
        </label>
        <label htmlFor={f("tier")} className="calc__wide">Credit Tier
          <select id={f("tier")} value={tier} onChange={(e) => { setTier(e.target.value); setDown("0"); }}>
            {config.tiers.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </label>
        <label htmlFor={f("down")} className="calc__wide">Down Payment ($)
          <input id={f("down")} type="number" inputMode="decimal" min={0} step="0.01" aria-describedby={f("hint")}
            value={result.downLocked || Number(down) < result.down ? result.down.toFixed(2) : down}
            disabled={result.downLocked} onChange={(e) => setDown(e.target.value)} />
          <small id={f("hint")} className="calc__hint">{result.hint}</small>
        </label>
      </div>
      <div className="calc__result" aria-live="polite">
        <p><strong>Total Deal:</strong> {money(result.totalDeal)}</p>
        <p><strong>Financed:</strong> {money(result.financed)}</p>
        <h3>Monthly Payment Options</h3>
        <ul className="calc__options">
          {result.options.map((o) => (
            <li key={o.months}>
              <span>{o.months} Months</span>
              <strong>{money(o.monthly)}<small>/mo</small></strong>
              {note && <small>{note}</small>}
            </li>
          ))}
        </ul>
      </div>
      <p className="calc__disclaimer">{config.disclaimer}</p>
    </section>
  );
}
