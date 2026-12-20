import Image from "next/image";
import type { ProductPageConfig } from "@/lib/dealers/types";

/** Testimonials band shown on every product page. */
export function Reviews({ reviews, link }: { reviews: ProductPageConfig["reviews"]; link?: { href: string; label: string; primary?: boolean } }) {
  if (reviews.items.length === 0) return null;
  return (
    <section className="reviews">
      <div className="page-width">
        <h2 className="reviews__heading">{reviews.heading}</h2>
        <p className="reviews__sub">{reviews.subheading}</p>
        <ul className="reviews__track">
          {reviews.items.map((r, i) => (
            <li key={i} className="review">
              <blockquote>{r.text}</blockquote>
              <p className="review__author">
                {r.avatar
                  ? <Image className="review__avatar" src={r.avatar.src} alt="" width={r.avatar.width} height={r.avatar.height} />
                  : r.name && <span className="review__avatar" aria-hidden="true">{r.name.charAt(0).toUpperCase()}</span>}
                <span>{r.name}<span className="review__stars" aria-label="5 stars">★★★★★</span></span>
              </p>
            </li>
          ))}
        </ul>
        {link && <p className="reviews__link"><a href={link.href} target="_blank" rel="noopener" className={`button ${link.primary ? "button--primary reviews__write" : "button--secondary"}`}>{link.label}</a></p>}
      </div>
    </section>
  );
}
