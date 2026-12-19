# Theme versions

Every change to the site's look or behavior bumps `version` in `theme.json` (1.0 → 1.1 → 1.2 …)
and adds a line here, newest first. The live version shows at /catalog-status and in each page's
`<meta name="theme-version">`.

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
