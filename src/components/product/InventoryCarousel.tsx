"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * "Shop Inventory" on a model page, after the live `inventory-carousel` section: heading and unit count,
 * "View all inventory" and previous / next buttons, then a row of unit cards that scrolls sideways
 * (4 across on desktop; on phones one card with the next peeking). Sizes are in layout.json productPage.
 */
export function InventoryCarousel({ heading, count, viewAll, children }: {
  heading: string;
  /** e.g. "23 units available". */
  count: string;
  viewAll?: { href: string; label: string };
  children: ReactNode;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEnds({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  // One page of cards at a time.
  const go = (dir: 1 | -1) => {
    const el = track.current;
    const slide = el?.querySelector("li");
    if (!el || !slide) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = slide.getBoundingClientRect().width + gap;
    const perView = Math.max(1, Math.floor((el.clientWidth + gap) / step));
    el.scrollBy({ left: dir * step * perView, behavior: "smooth" });
  };

  return (
    <section className="pls__width inv-carousel" aria-labelledby="inv-carousel-heading">
      <div className="inv-carousel__head">
        <div>
          <h2 id="inv-carousel-heading" className="inv-carousel__heading">{heading}</h2>
          <p className="inv-carousel__count">{count}</p>
        </div>
        <div className="inv-carousel__tools">
          {viewAll && <a className="inv-carousel__all" href={viewAll.href}>{viewAll.label}</a>}
          <button type="button" className="inv-carousel__btn" aria-label="Previous units" disabled={ends.start} onClick={() => go(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" className="inv-carousel__btn" aria-label="Next units" disabled={ends.end} onClick={() => go(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>
      <ul className="inv-carousel__track" ref={track} onScroll={measure}>
        {Children.map(children, (c) => <li className="inv-carousel__slide">{c}</li>)}
      </ul>
    </section>
  );
}
