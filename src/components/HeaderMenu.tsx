"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MenuLink } from "@/lib/dealers/types";

/** Down arrow after a menu item with a dropdown (the live theme's 14 × 8 chevron). */
function Arrow() {
  return (
    <svg className="menu-arrow" viewBox="0 0 14 8" aria-hidden="true" focusable="false">
      <path d="M1 1l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const path = (url: string) => url.split(/[?#]/)[0].replace(/\/$/, "").toLowerCase();

/**
 * Desktop main menu. The item for the current page (or holding a link to it) is marked current,
 * which underlines it as the live theme does.
 */
export function HeaderMenu({ items, dropdownScheme }: { items: MenuLink[]; dropdownScheme: string }) {
  const here = path(usePathname() ?? "/");
  const isHere = (item: MenuLink) => path(item.url) === here || (item.links ?? []).some((l) => path(l.url) === here);
  return (
    <ul>
      {items.map((item) =>
        item.links?.length ? (
          <li key={item.url}>
            <details className="dropdown">
              <summary className="site-header__menu-item" aria-current={isHere(item) || undefined}>
                <span className="menu-label">{item.title}</span>
                <Arrow />
              </summary>
              <ul className={`dropdown__list color-${dropdownScheme}`}>
                {item.links.map((sub) => (
                  <li key={sub.url + sub.title}>
                    <Link href={sub.url} aria-current={path(sub.url) === here ? "page" : undefined}>{sub.title}</Link>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ) : (
          <li key={item.url}>
            <Link href={item.url} className="site-header__menu-item" aria-current={isHere(item) || undefined}>
              <span className="menu-label">{item.title}</span>
            </Link>
          </li>
        ),
      )}
    </ul>
  );
}
