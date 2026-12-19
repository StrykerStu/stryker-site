"use client";

import { useEffect, useRef, useState } from "react";

const LOAD_TIMEOUT_MS = 8000;

/**
 * The quick-quote form, embedded from the dealer's form host as on the live site
 * (snippets/new-glance-inventory.liquid). The host sizes the frame with
 * `stryker:resize` messages and reports `stryker:lead_submitted`, which is
 * re-dispatched on window for analytics. The first resize message is the ready
 * signal: unlike the live snippet, the iframe's `load` event is not trusted, since
 * it also fires for a browser error page. No resize within 8s drops the frame and
 * shows a "Get Quick Quote" button that retries.
 */
export function LeadForm({ src, origin, title, retryLabel = "Get Quick Quote" }: { src: string; origin: string; title: string; retryLabel?: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(() => setState((s) => (s === "loading" ? "failed" : s)), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [state, attempt]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== origin || !e.data || e.data.version !== 1) return;
      if (e.source !== frame.current?.contentWindow) return;
      if (e.data.type === "stryker:resize") {
        const h = Number(e.data.height);
        if (!Number.isFinite(h) || h < 20 || h > 8000 || !frame.current) return;
        frame.current.style.height = `${h}px`;
        setState("ready");
      } else if (e.data.type === "stryker:lead_submitted") {
        window.dispatchEvent(new CustomEvent("stryker:lead_submitted", { detail: e.data }));
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [origin]);

  if (!origin) {
    // No form host: a plain contact button (dealer.leadForm with an empty origin).
    return (
      <div className="lead-form" data-state="ready">
        <a className="button button--primary lead-form__retry" href={src.replace(/[?&].*$/, "")}>{title}</a>
      </div>
    );
  }

  return (
    <div className="lead-form" data-state={state}>
      {state === "loading" && (
        <div className="lead-form__skeleton" aria-hidden="true">
          <span /><span /><span /><span className="lead-form__skeleton--cta" />
        </div>
      )}
      {state === "failed" ? (
        <button type="button" className="button button--primary lead-form__retry"
          onClick={() => { setState("loading"); setAttempt((a) => a + 1); }}>
          {retryLabel}
        </button>
      ) : (
        <iframe
          key={attempt}
          ref={frame}
          src={src}
          title={title}
          loading="eager"
          referrerPolicy="no-referrer-when-downgrade"
          scrolling="no"
          className="lead-form__frame"
        />
      )}
    </div>
  );
}
