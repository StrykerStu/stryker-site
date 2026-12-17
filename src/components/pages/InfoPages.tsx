import Image from "next/image";
import Link from "next/link";
import { BrandsWeCarry } from "@/components/hub/HubBlocks";
import { LeadForm } from "@/components/LeadForm";
import { PaymentCalculator } from "@/components/pages/PaymentCalculator";
import { Reviews } from "@/components/product/Reviews";
import type { AboutPage as AboutData, CareersPage as CareersData, FinancePage as FinanceData, PageImage, ServicePage as ServiceData } from "@/lib/data/types";
import type { DealerConfig } from "@/lib/dealers/types";
import { telHref } from "@/lib/format";
import { sanitizeRichHtml } from "@/lib/html";

/** Third-party pages embedded as on live (help desk forms, job board). Other hosts are not embedded. */
const EMBED_HOSTS = new Set(["strykertrailers.bolddesk.com", "jobly.inspon-cloud.com"]);

export function Embed({ src, title, height }: { src: string; title: string; height?: number }) {
  let ok = false;
  try { const u = new URL(src); ok = u.protocol === "https:" && EMBED_HOSTS.has(u.hostname); } catch { /* not a URL */ }
  if (!ok) return null;
  return (
    <div className="embed">
      <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        style={height ? { height } : undefined} className={height ? undefined : "embed__frame--tall"} />
      <p className="embed__fallback">Form not loading? <a href={src} target="_blank" rel="noopener">Open it in a new tab</a>.</p>
    </div>
  );
}

const Img = ({ img, className, sizes = "(min-width: 990px) 50vw, 100vw", alt = "" }: { img: PageImage; className?: string; sizes?: string; alt?: string }) => (
  <Image className={className} src={img.url} alt={alt} width={img.width} height={img.height} sizes={sizes} unoptimized={img.url.includes(".svg")} />
);

function Banner({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="page-banner">
      <div className="page-width">
        <h1 className="page-banner__title">{title}</h1>
        {subtitle && <p className="page-banner__sub">{subtitle}</p>}
      </div>
    </section>
  );
}

function LenderLogos({ lenders }: { lenders: FinanceData["lenders"] }) {
  if (lenders.length === 0) return null;
  return (
    <ul className="page-width lender-logos" aria-label="Financing partners">
      {lenders.map((l) => <li key={l.url}><Img img={l} sizes="160px" alt={l.name ?? "Financing partner"} /></li>)}
    </ul>
  );
}

/**
 * Pre-approval, business financing and calculator (live `page.zoho-approval` / `page.business-approval`):
 * the application form, the three ownership steps, benefits, a call to action back to the form,
 * lender logos, reviews and, where live has it, the payment calculator.
 */
export function FinancePage({ dealer, page }: { dealer: DealerConfig; page: FinanceData }) {
  const formOrigin = new URL(page.form.src).origin;
  return (
    <div className="finance-page">
      <section className="finance-form page-width" id="apply">
        <h1 className="finance-form__title">{page.form.title}</h1>
        <div className="rte finance-form__text" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(page.form.html) }} />
        {formOrigin === dealer.leadForm.origin
          ? <LeadForm src={page.form.src} origin={formOrigin} title={page.form.frameTitle} retryLabel={`Open the ${page.form.title} form`} />
          : null}
      </section>

      <section className="steps" aria-labelledby="steps-h">
        <div className="page-width">
          <h2 id="steps-h" className="hub-block__title">{page.steps.title}</h2>
          <ol className="steps__list">
            {page.steps.items.map((s, i) => (
              <li key={s.title} className="step">
                <p className="step__head"><span className="step__number" aria-hidden="true">{i + 1}</span><span><strong>Step {i + 1}</strong><br />{s.text}</span></p>
                <div className="step__card">
                  <h3 className="step__title">{s.title.toUpperCase()}</h3>
                  <p className="step__subtitle">{s.subtitle}</p>
                  <ul className="step__features">{s.features.map((f) => <li key={f}>{f}</li>)}</ul>
                  <a href="#apply" className="button button--primary">{page.steps.button}</a>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="split" aria-labelledby="benefits-h">
        <div className="page-width split__inner">
          <Img img={page.benefits.image} className="split__image" />
          <div className="split__text">
            <h2 id="benefits-h">{page.benefits.heading}</h2>
            <ul className="benefits">
              {page.benefits.items.map((b) => (
                <li key={b.title}>
                  <Img img={b.icon} sizes="48px" />
                  <div><h3>{b.title}</h3><div className="rte" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(b.html) }} /></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="split split--tinted split--reverse" aria-labelledby="fin-cta-h">
        <div className="page-width split__inner">
          <Img img={page.cta.image} className="split__image" />
          <div className="split__text">
            <h2 id="fin-cta-h">{page.cta.heading}</h2>
            <p>{page.cta.text}</p>
            <p><a href="#apply" className="button button--primary">{page.cta.button}</a></p>
          </div>
        </div>
        <LenderLogos lenders={page.lenders} />
      </section>

      {page.reviews.length > 0 && (
        <Reviews reviews={{ heading: "Customer Reviews", subheading: `See what our happy customers have to say about their experience at ${dealer.name}!`, items: page.reviews.map((text) => ({ text })) }} />
      )}

      {page.calculator && <div className="page-width"><PaymentCalculator config={page.calculator} /></div>}
    </div>
  );
}

/** Customer service and parts request: banner, what the team handles, and the help desk form. */
export function ServicePage({ dealer, page }: { dealer: DealerConfig; page: ServiceData }) {
  return (
    <div className="service-page">
      <Banner title={page.banner.title} subtitle={page.banner.subtitle} />
      <div className="page-width service-page__layout">
        {page.details && (
          <aside className="service-page__details">
            <h2>{page.details.title}</h2>
            <p>{page.details.text}</p>
            <p className="service-page__phone">Call <a href={telHref(dealer.phone)}>{dealer.phone}</a></p>
            <h3>{page.details.listTitle}</h3>
            <ul className="icon-list icon-list--single">
              {page.details.items.map((i) => <li key={i.title}><Img img={i.icon} sizes="48px" /><span>{i.title}</span></li>)}
            </ul>
          </aside>
        )}
        <section className="service-page__form" aria-label={page.form.title}>
          <h2>{page.form.title}</h2>
          <Embed src={page.form.src} title={page.form.title} height={page.form.height} />
        </section>
      </div>
    </div>
  );
}

/** About us (live `page.about-us`): intro, three image and text rows, delivery by lot, partners, finance. */
export function AboutPage({ dealer, title, bodyHtml, page }: { dealer: DealerConfig; title: string; bodyHtml: string; page: AboutData }) {
  return (
    <div className="about-page">
      <Banner title={title} />
      <div className="page-width page-width--narrow rte about-page__intro" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(bodyHtml) }} />
      {page.sections.map((s, i) => (
        <section key={s.title} className={`split${s.imageSide === "right" ? " split--reverse" : ""}${i % 2 ? " split--tinted" : ""}`} aria-labelledby={`about-${i}`}>
          <div className="page-width split__inner">
            <Img img={s.image} className="split__image" />
            <div className="split__text">
              <h2 id={`about-${i}`}>{s.title}</h2>
              <div className="rte" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(s.html) }} />
            </div>
          </div>
        </section>
      ))}

      <section className="page-width delivery" aria-labelledby="about-delivery">
        <h2 id="about-delivery" className="hub-block__title">{page.delivery.title}</h2>
        <p className="delivery__sub">{page.delivery.subtitle} <a href={telHref(dealer.phone)}>{dealer.phone}</a></p>
        <ul className="delivery__lots">
          {dealer.lots.map((l) => (
            <li key={l.id} className="location-card">
              <h3>{l.name}</h3>
              {l.address && <p>{l.address}</p>}
              {l.phone && <p><a href={telHref(l.phone)}>{l.phone}</a></p>}
              {l.page && <Link href={l.page} className="hub-location__more">More Info →</Link>}
            </li>
          ))}
        </ul>
      </section>

      <div className="page-width about-page__partners">
        <BrandsWeCarry dealer={dealer} heading={page.partnersHeading} />
      </div>

      <section className="split split--tinted" aria-labelledby="about-finance">
        <div className="page-width split__inner">
          <Img img={page.finance.image} className="split__image" />
          <div className="split__text">
            <h2 id="about-finance">{page.finance.heading}</h2>
            <div className="rte" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(page.finance.html) }} />
            <ul className="tick-list">{page.finance.options.map((o) => <li key={o}>{o}</li>)}</ul>
            <p className="service-page__phone">Call <a href={telHref(dealer.phone)}>{dealer.phone}</a></p>
            <p><Link href={page.finance.button.href} className="button button--primary">{page.finance.button.label}</Link></p>
          </div>
        </div>
      </section>
    </div>
  );
}

/** Careers (live `page.careers`): intro beside a photo, then the job board. */
export function CareersPage({ page }: { page: CareersData }) {
  return (
    <div className="careers-page">
      <section className="split">
        <div className="page-width split__inner">
          <Img img={page.hero.image} className="split__image" />
          <div className="split__text">
            <p className="careers-page__caption">{page.hero.caption}</p>
            <h1>{page.hero.heading}</h1>
            <div className="rte" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(page.hero.html) }} />
          </div>
        </div>
      </section>
      <section className="page-width" aria-label="Open positions">
        <Embed src={page.embed} title="Open positions" />
      </section>
    </div>
  );
}

/** A job post: title, then the posting and application from the job board. */
export function JobPage({ title, embed }: { title: string; embed: string }) {
  return (
    <div className="content-page page-width">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <Link href="/pages/job-board">Careers</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{title}</span>
      </nav>
      <h1 className="content-page__title">{title}</h1>
      <Embed src={embed} title={title} />
    </div>
  );
}
