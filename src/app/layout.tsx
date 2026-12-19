import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getDealer } from "@/lib/dealers/current";
import { dawnToTokens, tokensToCss } from "@/lib/theme/dawn";
import { layoutCss } from "@/lib/theme/layout";
import "./globals.css";
import themeInfo from "../../theme.json";

export async function generateMetadata(): Promise<Metadata> {
  const dealer = await getDealer();
  return {
    title: { default: dealer.name, template: `%s | ${dealer.name}` },
    icons: dealer.favicon ? [{ url: dealer.favicon }] : undefined,
    other: { "theme-version": `${themeInfo.version} · ${themeInfo.label}` },
  };
}

/** Google Fonts URL for the dealer's heading/body families (the live theme loads Poppins 300–900 this way). */
function fontHref(families: string[]): string {
  const unique = [...new Set(families)];
  const q = unique.map((f) => `family=${f.replace(/ /g, "+")}:wght@300;400;500;600;700;800;900`).join("&");
  return `https://fonts.googleapis.com/css2?${q}&display=swap`;
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const dealer = await getDealer();
  const tokens = dawnToTokens(dealer.theme);
  const css = tokensToCss(tokens, dealer.brandTokens) + layoutCss(dealer.layout);

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={fontHref([tokens.fonts.heading.family, tokens.fonts.body.family])} />
        <style id="dealer-tokens" dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body className={`color-${dealer.schemes.page}`}>
        <SiteHeader dealer={dealer} />
        <main id="main">{children}</main>
        <SiteFooter dealer={dealer} />
      </body>
    </html>
  );
}
