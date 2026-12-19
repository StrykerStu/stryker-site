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

Copy `dealers/default` (the clean starter) to `dealers/<id>` and `public/dealers/default` to `public/dealers/<id>`.
Set `id`, `name`, `domains`, logo, phone, lots, menus and `catalogBrands` (the catalog brands it sells), change the
colors in `theme.settings.json`, and register it in `src/lib/dealers/registry.ts`. Then add the domain to the same
Vercel project (Production). A domain no dealer claims shows the default starter; `DEALER_ID` overrides that.

Still Stryker-only, to move into settings: the configurator's red (`--bp-red` in globals.css), the model-page
banner button and inventory link reds (layout.ts), and the quote form host.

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

## Model pages

`/products/[handle]` also serves models (build-to-order lines, e.g. `horizon-het-gooseneck-tilt-trailer`): the route
tries a unit first, then a model. Layout after the live `main-product-line-specs` section: breadcrumb, title, gallery,
the configurator, "Price. Qualify. Reserve.", Product Details (spec groups, then option groups), Shop Inventory (units
in the model's inventory collection), testimonials. Product JSON-LD with an AggregateOffer.

- **Configurator** (`src/components/build/BuildAndPrice.tsx`) on a pure rules engine (`src/lib/build-price/engine.ts`),
  ported from the live `assets/build-price.js`: (1) length, plus an axle row when one length has several builds and an
  axle & suspension block when there are 6 or fewer packages; (2) powder coat color; (3) upgrades and options in
  sections. Rules come from the price book's wording: length limits, axle ratings and counts, parts that need another
  part, pick-one sets, telescopic/hoist and cab exclusions, per-foot and per-toolbox pricing, included options.
  Options that don't fit the current picks are hidden until they do, as on live.
- **Your build** card: total ("List price as built", or the file's `priceWord`), base + options, options added with
  remove buttons, standard features with "Upgraded on your build". A bar with "Get my quote" slides up when neither
  the total nor the form is on screen (phones; the column is sticky on desktop).
- **Quote form** gets the build as `build_details`, in the live text format. It reloads 900 ms after a change until the
  visitor starts typing; after that it shows "You've changed your build…" with an update link instead.
- `?variant=<SKU>` preselects a build and follows changes, so a build link can be shared. Live uses Shopify variant IDs
  there; old links with a numeric ID fall back to the default build.
- Models with no price file (e.g. `max-light-48-wedge-trailer`) show specs, "Starting at" (when priced) and the form.
- Price files are retail-only (`BUILD_PRICE_FIELDS` whitelist in `src/lib/build-price/types.ts`).
- Supplier names (Dexter, Apex) are removed from all copy: the exporter strips them, and `scrubCopy` in the data
  layer does it again for units, models and price files.

## Model listing pages

`/collections/[handle]` also serves model listings; an inventory collection wins if a handle is in both.

- **Model grids** (live template `build-trailers`, e.g. `tilt-deck-trailers`, `build-a-trailer`): the inventory
  listing's layout, filters, sort and paging, with model cards (brand, title, up to six spec glances, "Starting at"
  the lowest list price, hidden when priced on quote, "See Details"). Filters as on live: Pull Type, Brand, Model,
  Axle Capacity, Length, plus price. The "View Models / Shop Inventory" switch comes from the live `cross_links`.
- **Model hubs** (live `bold-grid`, e.g. `deckover-trailers`, `build-a-dump-trailer`, `equipment-trailers-models`):
  a tile per child grid (image, title, count, from the live "Bold Grid" menu), then a section of model cards per child.
  Under them, as on live: "Brands We Carry" (logos for brands found on the hub's models, `dealer.brands`), the
  Delivery / Financing / Customer Service boxes and the Locations list with map (`dealer.hubBlocks`, `dealer.lots`),
  and an inventory slider. Live fills that slider with the hub's models under an "… Inventory" title; here it shows
  the matching inventory collection's units (`inventoryCollection` on the hub).
- `src/lib/listing.ts` is now generic: the same filter counts, sorting, paging and URLs serve units and models
  (`unitFacets`, `modelFacets`). Model filter names follow the inventory ones; only pull type is confirmed on live.

## Custom and policy pages

`src/app/pages/[handle]/page.tsx` serves `/pages/{handle}` from `getPage` (handles match case-insensitively, as
Shopify does). Done so far:

- **Location pages** (live `page.location-new`, `location`, `location-distribution-center`): banner with the lot's name,
  sub-heading and page text; the lot's inventory slider; Brands We Carry; Expert Trailer Service and Flexible Financing
  with the lender logos; the lot's reviews; Visit Us Today (address with Google / Apple Maps links, phone, email, hours,
  social links, Google map); and the careers band. Per-lot data comes from the `locations_details` metaobject the page
  points to; the shared blocks are `dealer.locationPage`. Each page carries `AutoDealer` JSON-LD.
  Only the four lots in the live Locations list have a page; the other location pages (Michigan, San Antonio,
  Powderly, North Carolina, Ohio, Kansas City, Vienna, Seminole, Springdale) redirect (308) to `/pages/locations`
  (owner, 17 December 2026).
- **Locations** (`/pages/locations`): the four lots in the live list (Alabama, Florida, Distribution Center, Eloy) and
  the Accounting / Title office, beside the locations map.
- **Brand pages** (live `page.brand-landing-page`): for each model grid in the "Trailer Info" menu, the brand's models
  (a hub counts its child grids). Brands with no models show the live "No trailers are currently available" message.
- **Pre-approval, calculator and business financing** (live `page.zoho-approval`, `page.business-approval`): the
  application form from the dealer's form host (same resize messages as the quote form), the three ownership steps,
  benefits, a call to action back to the form, lender logos, reviews and, on pre-approval and calculator, the payment
  calculator. `PaymentCalculator` ports the live script's math unchanged (checked against it for every credit tier).
- **Customer service and parts request**: banner, the inquiries the team handles, and the BoldDesk help desk form.
- **About us**: intro, three image and text rows, "We Deliver" with the dealer's lots, partner logos and the finance
  block.
- **Careers** (`/pages/job-board`) and the 14 job posts: intro, then the Jobly job board in an iframe, as on live.
- **Return policy** and **deckover trailer options** as plain content pages.
- **Redirects** for pages the menus link to but Shopify does not serve: `/pages/contact` → customer service,
  `/pages/financing` → pre-approval (both unpublished on Shopify), `/pages/finance-alternate` → calculator (an older
  duplicate calculator with different rates), and `/pages/request-for-quote` and `/pages/quotes-history` (a Shopify
  quote app) → pre-approval, so old links still land somewhere. The footer's "Quote History" link was removed (owner,
  17 December 2026).

Third-party iframes are limited to an allowlist (`EMBED_HOSTS` in `InfoPages.tsx`: BoldDesk and Jobly); the finance
forms must come from the dealer's own form host.
- **Policies** (`src/app/policies/[handle]/page.tsx`): privacy, terms of service, refund, shipping and contact
  information, at Shopify's `/policies/{handle}` URLs.

Page and policy HTML from Shopify goes through `sanitizeRichHtml` (`src/lib/html.ts`): formatting tags without
attributes, plus links (`href` only); scripts, iframes, inline styles and meta tags are dropped. Absolute links to the
live store were made site-relative in the export.

## Home page

`src/app/page.tsx` follows the live home template, set in `dealer.home` (`dealers/stryker/dealer.ts`):

- Video hero (the live Shopify video at 480p, 720p and 1080p, picked by screen width, with the poster image) and the
  live heading and text. Two buttons were added here (Get Pre-Approved and Shop Inventory); the live hero has none.
- Trailer category tiles from `dealer.home.categories`, linking to the model listings, with model counts. A tile is
  skipped until its listing is built (Roll Off Packages is skipped for now).
- Brands We Carry, then Featured Inventory: the 12 newest in-stock units. The live section picks 8 units by hand, but
  those units are sold and no longer in Shopify, so the newest units stand in.
- The live testimonials (names, avatars, Google review link), then the three service boxes.

## Roll off packages

- Listings: `/collections/roll-off` (hub: Roll Off Packages, Roll Off Base Trailers), `/collections/roll-off-builds`
  (the three package models) and `/collections/roll-off-base-trailers` (Horizon HRD, with its own build & price).
- Package builder (`src/components/build/PackageBuilder.tsx`), after the live `build-package*` templates: pick a
  hitch, that trailer's deck length, color and options, then 1 to 4 bins built to the trailer's deck length, their
  color and options (priced per bin). Each part keeps its own price file and site price; Standard Price / You Save
  shows where a part has a compare-at price (the Stryker parts). The quote form gets the build in the live package
  text format. `?hitch=pintle&length=20` preselects, as on the live page. The parts are the live "Build to Order"
  products the templates name (`data/sample/stryker/package-parts.json`).
- The configurator steps are shared by the single-model builder and the package builder (`PartSteps.tsx`), and so
  is the quote form sync (`useQuoteForm.ts`).
- `/collections/<handle>/<tag>`: a collection's units with that tag, as on Shopify. A tag no unit has goes to the
  whole collection (temporary redirect) rather than an empty page. The live menu's Roll Off Packages link
  (`/collections/roll-off-packages/Roll-off-Trailer-Packages`) is one: no product on Shopify has that tag, so the
  live link shows an empty list today.
- Inventory roll off page (`src/components/build/InvPackage.tsx`, units on the live `inventory-rolloff` template:
  base trailers and bundles): the unit is the base trailer; pick bins from the same location (1 to 4), matched by
  the dealer's brand rules (Stryker trailers take Stryker bins, Horizon takes Horizon or Stryker, Dura-Haul takes
  Dura-Haul), same length, and no 6′ walls under 8K axles. A 16′ Stryker trailer also lists 14′ bins with a 2′
  extension added per bin. Identical bins are grouped with a count; "In stock only" filters On Order bins. A bundle
  (e.g. B-1010) opens with its bins picked and its bundle price while those bins stay picked. The rules live in the
  dealer config (`rollOff`) and `src/lib/rolloff.ts`.
- Not built yet: the bins step's "Same as trailer" color swatch.

## Out of scope for now (owner, 17 December 2026)

- Parts (e.g. Dexter and Apex axle parts): no parts pages or parts data.
- Truck accessories (truck caps, tonneau covers): no pages or data. The "Truck Accessories" menu links stay as on the
  live site but have no pages here yet.

## Not done yet

- Glance icons (Shopify metaobject `templates_glance_groups` images) and the "Get a Quote" card button.
- Form host lookup by PRO unit ID instead of Shopify product ID; per-lot testimonials (live uses one list).
- The product page's video and feature blocks (`product-description-no-tab`), not yet in PRO's data.
- Listing grid/list switch and the collection banner images (`custom.desktop_banner` / `mobile_banner`).
- Payload hubs (payload collections not exported); the "Chat Now!" link (no chat widget
  yet); hub banner images (`custom.desktop_banner` / `mobile_banner`).
- The model page's featured
  video, and the options table under Product Details.
- `/pages/truck` (truck accessories, out of scope) and the `/blogs/news` footer link.
- Redirects and the PRO export (field mapping and gaps: `docs/pro-feed.md`).

## Catalog data (preview)

Models, model content (feature cards, video), configurations, model collections, price files and
package parts come from the Stryker trailer catalog when these are set; otherwise sample JSON is used.
Inventory, pages and policies stay on sample data.

| Variable | Value |
| --- | --- |
| `CATALOG_URL` | `https://ackhsorhrygptwhzwzpx.supabase.co` |
| `CATALOG_KEY` | the catalog's publishable key (public, read-only) |
| `SITE_INDEXABLE` | leave unset on previews (adds `noindex` and a disallow-all robots.txt); `1` only at cut-over |
| `PREVIEW_PASSWORD` | optional: when set, every page asks for this password (any user name) |

Only active models have pages. Catalog reads are reused for 60 seconds.
