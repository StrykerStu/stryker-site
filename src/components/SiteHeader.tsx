import Image from "next/image";
import Link from "next/link";
import { HeaderMenu } from "@/components/HeaderMenu";
import { HeaderMenuCloser } from "@/components/HeaderMenuCloser";
import type { DealerConfig } from "@/lib/dealers/types";

/**
 * Announcement bar + header, after v1.95's header group:
 * announcement (scheme-4 colors, phone, top menu) and a header with the logo
 * middle-left and dropdown menus (the phone lives in the announcement bar). Dropdowns are <details>, so the
 * header works without JavaScript; HeaderMenuCloser closes them on an outside click, a link, Escape or a page change.
 */
export function SiteHeader({ dealer }: { dealer: DealerConfig }) {
  const { announcement, topMenu, menus, logo } = dealer;
  return (
    <>
      {announcement && (
        <div className="announcement" style={{ background: announcement.background, color: announcement.color }}>
          <div className="page-width announcement__inner">
            {announcement.href ? (
              <a className="announcement__message" href={announcement.href}>
                <svg className="announcement__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"
                    d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" />
                </svg>
                {announcement.text}
              </a>
            ) : (
              <p className="announcement__message">{announcement.text}</p>
            )}
            {topMenu && (
              <nav aria-label="Top" className="announcement__menu">
                {topMenu.map((l) => (
                  <Link key={l.url} href={l.url}>
                    {l.title}
                  </Link>
                ))}
              </nav>
            )}
          </div>
        </div>
      )}

      <header className={`site-header color-${dealer.schemes.header}`}>
        <HeaderMenuCloser />
        <div className="page-width site-header__inner">
          <details className="site-header__drawer">
            <summary aria-label="Menu">
              <span className="burger" aria-hidden="true" />
            </summary>
            <nav aria-label="Main (mobile)" className="drawer-menu">
              {menus.main.map((item) => (
                <div key={item.url} className="drawer-menu__group">
                  <Link href={item.url} className="drawer-menu__item">
                    {item.title}
                  </Link>
                  {item.links?.map((sub) => (
                    <Link key={sub.url + sub.title} href={sub.url} className="drawer-menu__sub">
                      {sub.title}
                    </Link>
                  ))}
                </div>
              ))}
              {topMenu?.map((l) => (
                <Link key={l.url} href={l.url} className="drawer-menu__item">
                  {l.title}
                </Link>
              ))}
            </nav>
          </details>

          <Link href="/" className="site-header__logo">
            <Image
              src={logo.src}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              style={{ width: logo.displayWidth, height: "auto" }}
              priority
            />
          </Link>

          <nav aria-label="Main" className="site-header__menu">
            <HeaderMenu items={menus.main} dropdownScheme={dealer.schemes.page} />
          </nav>

          <div className="site-header__icons">
            <a href={`tel:+1${dealer.phone.replace(/\D/g, "")}`} className="site-header__phone" aria-label={`Call ${dealer.phone}`}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"
                  d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" />
              </svg>
            </a>
          </div>

        </div>
      </header>
    </>
  );
}
