import Image from "next/image";
import Link from "next/link";
import type { DealerConfig } from "@/lib/dealers/types";

/** Footer after v1.95's footer group: logo + blurb, then the three link lists. */
export function SiteFooter({ dealer }: { dealer: DealerConfig }) {
  const { logo } = dealer;
  return (
    <footer className={`site-footer color-${dealer.schemes.footer}`}>
      <div className="page-width site-footer__grid">
        <div className="site-footer__brand">
          <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} style={{ width: 295, height: "auto" }} />
          {dealer.footerBlurb && <p className="site-footer__info">{dealer.footerBlurb}</p>}
        </div>
        {dealer.menus.footer.map((col) => (
          <nav key={col.heading} aria-label={col.heading} className="site-footer__col">
            <h2 className="site-footer__heading">{col.heading}</h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.url + l.title}>
                  <Link href={l.url}>{l.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="page-width site-footer__bottom">
        © {new Date().getFullYear()} {dealer.name}
      </div>
    </footer>
  );
}
