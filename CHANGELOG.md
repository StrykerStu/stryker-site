# Theme versions

Every change to the site's look or behavior bumps `version` in `theme.json` (1.0 → 1.1 → 1.2 …)
and adds a line here, newest first. The live version shows at /catalog-status and in each page's
`<meta name="theme-version">`.

## 1.2 · Shopify header (2026-12-19)
- Header and announcement bar 1280px wide (1340 with 30px sides), as on strykertrailers.com; settings under `header` in layout.json.
- Logo sizes by screen width (300 / 190 / 180 / 170px, 280 / 185 / 143px on tablets and phones, centered).
- Header 100px tall (90 tablet, 72 phone); announcement 50px (36px below 1200px, hidden on phones), gray line under it, phone icon.
- Menu 16px, 32px apart, chevron arrows, current section underlined; dropdowns 298px wide with 45px rows.
- Phones: larger menu button, centered logo, tap-to-call icon.
- Breadcrumbs 14px with ">" chevrons. Letter spacing 0 site-wide (Shopify's custom styles), setting `text.letterSpacing`.
- Not copied: Log in and My Garage (the new site has no customer accounts).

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
