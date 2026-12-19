"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * The header's dropdowns and mobile drawer are <details>, so they open without JavaScript. This closes them
 * the way the live theme does: on a click anywhere outside, on picking a link inside, on Escape, when another
 * dropdown opens, and after the page changes.
 */
export function HeaderMenuCloser() {
  const pathname = usePathname();

  useEffect(() => {
    const open = () => Array.from(document.querySelectorAll<HTMLDetailsElement>(".site-header details[open]"));
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      for (const d of open()) {
        if (!target || !d.contains(target)) d.open = false; // click outside, or on another dropdown
        else if (target.closest("a")) d.open = false; // picked a link inside
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      for (const d of open()) {
        d.open = false;
        if (d.contains(document.activeElement)) d.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    for (const d of document.querySelectorAll<HTMLDetailsElement>(".site-header details[open]")) d.open = false;
  }, [pathname]);

  return null;
}
