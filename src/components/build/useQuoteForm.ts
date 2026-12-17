"use client";

import { useEffect, useRef, useState } from "react";

const FORM_DEBOUNCE_MS = 900;

/**
 * Keeps the quote form's `build_details` in step with a build (live `formSync`): the form reloads with the
 * new build after a pause, until the visitor starts typing in it; then `stale` says the build has moved on.
 * Also drives the sticky price bar, shown when neither the total nor the quote card is on screen.
 */
export function useQuoteForm(src: string, text: string) {
  const desiredSrc = `${src}&build_details=${encodeURIComponent(text)}`;
  const [formSrc, setFormSrc] = useState(desiredSrc);
  const [touched, setTouched] = useState(false);
  const quoteRef = useRef<HTMLDivElement>(null);
  const totalRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState(false);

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

  return {
    formSrc,
    stale: touched && desiredSrc !== formSrc,
    /** Reload the form with the current build (the visitor re-enters their details). */
    refresh: () => { setTouched(false); setFormSrc(desiredSrc); },
    quoteRef,
    totalRef,
    bar,
  };
}
