"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition } from "react";

export interface FilterGroup {
  id: string;
  label: string;
  param: string;
  values: { value: string; count: number; active: boolean }[];
  activeCount: number;
  open: boolean;
}

interface Props {
  action: string;
  groups: FilterGroup[];
  pills: { label: string; href: string }[];
  removeAllHref: string;
  /** Show the price filter. */
  showPrice?: boolean;
  price: { minParam: string; maxParam: string; min?: number; max?: number; bounds?: { min: number; max: number } };
  sort: { value: string; defaultValue: string; options: { value: string; label: string }[] };
}

/**
 * The listing sidebar: sort, filters and active-filter pills, as one GET form.
 * With JavaScript a change applies at once (no reload of the page shell); without it, "Apply" submits.
 * On phones the sidebar opens from a "Filter and sort" button.
 */
export function ListingFilters({ action, groups, pills, removeAllHref, price, sort, showPrice = true }: Props) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const panelId = useId();

  function apply() {
    if (!form.current) return;
    const params = new URLSearchParams();
    for (const [k, v] of new FormData(form.current)) {
      const s = String(v).trim();
      if (!s || (k === "sort_by" && s === sort.defaultValue)) continue;
      params.append(k, s);
    }
    const qs = params.toString();
    startTransition(() => router.push(`${action}${qs ? `?${qs}` : ""}`, { scroll: false }));
  }

  const activeTotal = pills.length;

  return (
    <div className="facets" data-pending={pending || undefined}>
      <button
        type="button"
        className="facets__toggle button button--secondary"
        aria-expanded={mobileOpen}
        aria-controls={panelId}
        onClick={() => setMobileOpen((o) => !o)}
      >
        Filter and sort{activeTotal > 0 && ` (${activeTotal})`}
      </button>

      <form
        ref={form}
        id={panelId}
        action={action}
        method="get"
        className={`facets__form${mobileOpen ? " is-open" : ""}`}
        onChange={apply}
        onSubmit={(e) => {
          e.preventDefault();
          apply();
        }}
      >
        <div className="facets__heading">
          <h2 className="facets__title">Filters:</h2>
          {activeTotal > 0 && (
            <Link href={removeAllHref} scroll={false} className="facets__remove-all">
              Remove all
            </Link>
          )}
        </div>

        {pills.length > 0 && (
          <ul className="facets__pills" aria-label="Active filters">
            {pills.map((p) => (
              <li key={p.href + p.label}>
                <Link href={p.href} scroll={false} className="facet-pill" aria-label={`Remove filter ${p.label}`}>
                  {p.label} <span aria-hidden="true">×</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="facets__sort field">
          <label htmlFor={`${panelId}-sort`}>Sort by:</label>
          <select id={`${panelId}-sort`} name="sort_by" defaultValue={sort.value} key={sort.value} className="select__select">
            {sort.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {groups.map((g) => (
          <details key={g.id + g.activeCount} className="facet" open={g.open}>
            <summary className="facet__summary">
              <span>
                {g.label}
                {g.activeCount > 0 && ` (${g.activeCount})`}
              </span>
              <span className="facet__icon" aria-hidden="true" />
            </summary>
            <fieldset className="facet__values">
              <legend className="visually-hidden">{g.label}</legend>
              {g.values.map((v) => (
                <label key={v.value} className={`facet__value${v.count === 0 ? " is-empty" : ""}`}>
                  <input type="checkbox" name={g.param} value={v.value} defaultChecked={v.active} key={String(v.active)} />
                  <span>
                    {v.value} ({v.count})
                  </span>
                </label>
              ))}
            </fieldset>
          </details>
        ))}

        {showPrice && <details className="facet" open={price.min != null || price.max != null}>
          <summary className="facet__summary">
            <span>Price</span>
            <span className="facet__icon" aria-hidden="true" />
          </summary>
          <div className="facet__price">
            <label>
              <span>From $</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                name={price.minParam}
                defaultValue={price.min}
                key={`min-${price.min}`}
                placeholder={price.bounds ? String(Math.floor(price.bounds.min)) : "0"}
              />
            </label>
            <label>
              <span>To $</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                name={price.maxParam}
                defaultValue={price.max}
                key={`max-${price.max}`}
                placeholder={price.bounds ? String(Math.ceil(price.bounds.max)) : ""}
              />
            </label>
          </div>
        </details>}

        <noscript>
          <button type="submit" className="button">
            Apply
          </button>
        </noscript>
        <Link href={removeAllHref} scroll={false} className="button button--secondary facets__clear">
          Clear all
        </Link>
      </form>
    </div>
  );
}
