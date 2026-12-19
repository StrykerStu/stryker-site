# Theme versions

Every change to the site's look or behavior bumps `version` in `theme.json` (1.0 → 1.1 → 1.2 …)
and adds a line here, newest first. The live version shows at /catalog-status and in each page's
`<meta name="theme-version">`.

## 1.4 · Own icons, brand breadcrumb link (2026-12-19)
- Spec icons (all 23) copied from Shopify into the catalog's storage (`catalog/icons/`); the site no longer loads them from Shopify.
- Model page breadcrumb: "See more **Stryker Trailers** for sale", the brand name linking to /collections/stryker-trailers, as on Shopify.
- New model page /collections/stryker-trailers (catalog), with Shopify's list of Stryker models; only active ones show.
- Delivery banner ends "…delivering your new trailer to your driveway."

## 1.3 · Model page: product-line-specs (2026-12-19)
Models on Shopify's `product-line-specs` template with no options (the three Stryker water tankers; also the
Stryker bumper pull equipment and equipment tilt trailers, which use the same template) now match strykertrailers.com.
Settings under `productPage` in layout.json; words and links under `productPage.lineSpecs` in dealer.ts.
- Breadcrumb "Home > See more Stryker Trailers for sale"; title 36px (24px on phones) in the 1280px content width; no brand line.
- Wide gallery (up to 1580px): large photo plus four thumbnails, gray edges, 8px corners, "Photos (N)" button.
  Phones: photo first, edge to edge, above the title.
- New "At a Glance": Brand, Model, Pull type, Tank Capacity, Trailer Type, GVWR, Length, Width, Axle Capacity, Axles
  (4 across, 2 on phones), from the catalog's brand, model code, card specs and spec rows. Colors as swatches
  (a "(#hex)" in the Colors spec sets the swatch; else `colorSwatches`).
- Quote box on the right (380px, gray, shadow): form, red "Shop Inventory" (the model's inventory collection),
  "Experts Available" and phone. Replaces the "Starting at" price card and the Price. Qualify. Reserve. steps on these pages.
- Two dark banners: Delivery Available, and Get Financed Today! with Get Pre-Approved.
- Gray band with "Product Features" cards (3 across, white, shadow, uppercase 20px titles) and "PRODUCT DETAILS"
  (red underline, white box, intro paragraph, specs in three columns, gray values).
- Catalog: new `description` field on models (intro paragraph), editable in the admin; filled for the three tankers.

## 1.2 · Shopify header (2026-12-19)
- Header and announcement bar 1280px wide (1340 with 30px sides), as on strykertrailers.com; settings under `header` in layout.json.
- Logo sizes by screen width (300 / 190 / 180 / 170px, 280 / 185 / 143px on tablets and phones, centered).
- Header 100px tall (90 tablet, 72 phone); announcement 50px (36px below 1200px, hidden on phones), gray line under it, phone icon.
- Menu 16px, 32px apart, chevron arrows, current section underlined; dropdowns 298px wide with 45px rows.
- Phones: larger menu button, centered logo, tap-to-call icon.
- Breadcrumbs 14px with ">" chevrons. Letter spacing 0 site-wide (Shopify's custom styles), setting `text.letterSpacing`.
- Left off by decision: My Garage (not needed) and Log in (not for now).

## 1.1 · Shopify width and product cards (2026-12-19)
- New settings file `dealers/stryker/layout.json` (widths, spacing, columns, text sizes), listed on /design.
- Page width 1600px with 30px sides (16px below 1025px), as on strykertrailers.com.
- Model cards match Shopify: thin #EBEDED edge, no shadow, 16/4px corners, 18px titles, spec icons, 53px button.
- Columns: 3 from 1251px, 2 from 650px, 1 below; filter sidebar from 1025px (drawer below).
- Model grids sort by price, high to low; filters in Shopify's order (Pull Type, Trailer Type, Brand, Model,
  Axle Capacity, Length, Ramp Type), only Pull Type and Trailer Type open; no price filter on model grids.
- Spec icons from the store's Glance Objects list (`dealers/stryker/glance-icons.json`).

## 1.0 · First preview on trailerswap.com (2026-12-19)
- Models, model content (feature cards, video), configurations, collections and packages read from the trailer catalog.
- Feature cards without a photo show the brand logo.
- Inventory, pages and policies on sample data.
- Not indexed by search engines; optional password (PREVIEW_PASSWORD).
