import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPolicy } from "@/lib/data";
import { getDealer } from "@/lib/dealers/current";
import { sanitizeRichHtml } from "@/lib/html";

type Props = { params: Promise<{ handle: string }> };

/** /policies/{handle}: the store policies, at the same URLs Shopify serves them. */
async function load(props: Props) {
  const dealer = await getDealer();
  const policy = await getPolicy(dealer, (await props.params).handle);
  if (!policy) notFound();
  return { dealer, policy };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { policy } = await load(props);
  return { title: policy.title, alternates: { canonical: `/policies/${policy.handle}` } };
}

export default async function PolicyPage(props: Props) {
  const { policy } = await load(props);
  return (
    <div className="content-page page-width page-width--narrow">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{policy.title}</span>
      </nav>
      <h1 className="content-page__title">{policy.title}</h1>
      <div className="rte" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(policy.bodyHtml) }} />
    </div>
  );
}
