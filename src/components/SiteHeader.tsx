import Image from "next/image";
import Link from "next/link";
import type { DealerConfig } from "@/lib/dealers/types";

/**
 * Announcement bar + header, after v1.95's header group:
 * announcement (scheme-4 colors, phone, top menu) and a header with the logo
 * middle-left and dropdown menus (the phone lives in the announcement bar). Dropdowns are <details>, so the
 * header works without JavaScript.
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
            <ul>
              {menus.main.map((item) =>
                item.links?.length ? (
                  <li key={item.url}>
                    <details className="dropdown">
                      <summary className="site-header__menu-item">{item.title}</summary>
                      <ul className={`dropdown__list color-${dealer.schemes.page}`}>
                        {item.links.map((sub) => (
                          <li key={sub.url + sub.title}>
                            <Link href={sub.url}>{sub.title}</Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  </li>
                ) : (
                  <li key={item.url}>
                    <Link href={item.url} className="site-header__menu-item">
                      {item.title}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

        </div>
      </header>
    </>
  );
}
