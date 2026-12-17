import Link from "next/link";

/** Page links in Dawn's style: previous, numbers with gaps, next. */
export function Pagination({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  const items: (number | "gap")[] = [];
  shown.forEach((p, i) => {
    if (i > 0 && p - shown[i - 1] > 1) items.push("gap");
    items.push(p);
  });
  return (
    <nav className="pagination" aria-label="Pagination">
      <ul>
        {page > 1 && (
          <li>
            <Link href={href(page - 1)} aria-label="Previous page" className="pagination__item">‹</Link>
          </li>
        )}
        {items.map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} className="pagination__gap">…</li>
          ) : (
            <li key={p}>
              {p === page ? (
                <span className="pagination__item is-current" aria-current="page">{p}</span>
              ) : (
                <Link href={href(p)} className="pagination__item" aria-label={`Page ${p}`}>{p}</Link>
              )}
            </li>
          ),
        )}
        {page < pages && (
          <li>
            <Link href={href(page + 1)} aria-label="Next page" className="pagination__item">›</Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
