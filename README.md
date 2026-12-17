# stryker-site

Storefront for strykertrailers.com, replacing Shopify, built so other dealers can run on it. Read
[HANDOFF.md](HANDOFF.md) first: it holds the decisions and the owner's rules.

Next.js 16 (App Router, TypeScript). The bundled docs in `node_modules/next/dist/docs/` match this version.

```bash
npm install
npm run dev        # http://localhost:3000, /design shows the design framework
npm run build && npm run lint
```

## Layout

| Path | What it is |
|---|---|
| `dealers/<id>/dealer.ts` | One dealer: domains, phone, logo, menus, lots, footer, color-scheme mapping, lead routing |
| `dealers/<id>/theme.settings.json` | Read-only copy of the dealer's live Shopify theme settings (`settings_data.json` → `current`, design keys only) |
| `src/lib/dealers/` | Dealer types, registry, and `getDealer()` (picks the dealer from the request host; `DEALER_ID` env as fallback) |
| `src/lib/theme/dawn.ts` | Turns Dawn 15 theme settings into CSS custom properties with Dawn's own names (`--color-button`, `--product-card-radius`, …) |
| `src/lib/data/` | The one data layer. Sample JSON now, the StrykerPRO read API later. `PUBLIC_UNIT_FIELDS` is the export whitelist |
| `data/sample/<id>/` | Sample data (see its README) |
| `src/components/` | Header, footer, unit card, badge, price |
| `src/app/design/` | Living style guide: every token and component for the current dealer |

## Design framework

Taken read-only from the live theme **v1.95 · Package photo on all cards** (role MAIN) on 2026-12-17:

- Tokens: fonts (Poppins 800 headings, 400 body), color schemes, page width 1340, radii, shadows, grid spacing, from
  `config/settings_data.json`.
- Colors the theme sets in stylesheets, not settings (badge fills, muted text, menu hover): `brandTokens` in
  `dealers/stryker/dealer.ts`, with the CSS file each came from noted in `globals.css`.
- Header and footer: `sections/header-group.json`, `footer-group.json`, menus `main-menu`, `top-menu`, `footer`,
  `footer-more-info`, `manufacturers`.
- Unit card: `snippets/card-product-custom.liquid`: brand, title, upgrades subtitle, status + lot line, up to six
  glance specs, MSRP/Sale Price over Closeout/Special Price, "View More". Status image badges follow the theme
  switches (`show_on_order_badge` etc., all off today).

To refresh after a theme change, re-read `settings_data.json` from the MAIN theme and replace
`theme.settings.json` (design keys only). Never write to a Shopify theme.

## Inventory product page

`/products/[handle]`, after the live template `product.new-glance-inventory`: breadcrumb, brand and title, gallery
(main photo, four thumbnails, "Photos (N)" full-screen viewer), status with lot and ETA (only while On Order / In
Transit, hidden for Arriving Soon), stock number and VIN, spec tiles, upgrades, "Price. Qualify. Reserve.", price
card (MSRP, Savings, Closeout or Your Price, tax note), the quote form, the lot's address and phone, description,
testimonials and related units. Product JSON-LD for search.

- Unknown handle → 404. Sold unit → 308 to its `inventoryCollection` (falls back to `shop-trailers`).
- The quote form is the live one, embedded from `forms.strykertrailers.com` (`leadForm` in the dealer config);
  submitting it creates the PRO customer portal as today. It is ready on its first `stryker:resize` message; with no
  answer in 8 s it shows a "Get Quick Quote" retry button. It still looks units up by Shopify product ID
  (`leadFormRef`); the form host must accept a PRO unit ID before cut-over.

## Adding a dealer

Add `dealers/<id>/dealer.ts` + `theme.settings.json`, register it in `src/lib/dealers/registry.ts`, and add its
sample data. Nothing in `src/` is dealer-specific.

## Inventory listing pages

`/collections/[handle]`, after the live `collection.shop-trailers` template: breadcrumb, title, a sidebar with sort,
filters and active-filter pills, "1 - 12 of N results", 12 cards a page and page links. On phones the sidebar opens
from "Filter and sort".

- Collections live in `dealers/<id>/collections.ts`: handle, title, rules and default sort, copied from the live
  smart collections (trailer types, wider groups, clearance and the four lot pages). Only unsold units are listed.
  An unknown handle gives 404; model and brand collections come with the model listing pages.
- Filters and their counts (`src/lib/listing.ts`): each filter's counts apply the other active filters, as Shopify
  does. Groups with one value are hidden. The query parameters are the live store's (`filter.p.m.custom.*`,
  `filter.v.price.gte/lte`, `sort_by`, `page`), so current links keep working. Filtered pages are `noindex, follow`.
- Sold units redirect to the first trailer-type collection they match (`soldRedirect`), else their lot, else
  `shop-trailers`. The product page breadcrumb uses the same rule.

## Not done yet

- Glance icons (Shopify metaobject `templates_glance_groups` images) and the "Get a Quote" card button.
- Form host lookup by PRO unit ID instead of Shopify product ID; per-lot testimonials (live uses one list).
- The product page's video and feature blocks (`product-description-no-tab`), not yet in PRO's data.
- Listing grid/list switch and the collection banner images (`custom.desktop_banner` / `mobile_banner`).
- `/collections/<handle>/<tag>` URLs (e.g. the Roll Off Packages menu link).
- The remaining page types in HANDOFF.md (models, model listings, custom and policy pages), redirects, and the PRO export.
