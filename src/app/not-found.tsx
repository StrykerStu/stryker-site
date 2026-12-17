import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-width" style={{ padding: "8rem 1.5rem", textAlign: "center" }}>
      <h1>Page not found</h1>
      <p>This trailer may have sold or the link may be out of date.</p>
      <p style={{ marginTop: "2.4rem" }}>
        <Link className="button button--primary" href="/collections/shop-trailers">Shop Trailer Inventory</Link>
      </p>
    </div>
  );
}
