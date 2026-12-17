# stryker-site: handoff brief

Our own storefront for strykertrailers.com, replacing Shopify. Built so other dealers can run on it later.
Planning doc: "Replacing Shopify: what strykertrailers.com uses it for" (https://claude.ai/artifact/Rsx9G4uiHHJAhbq3XSzNAw).

## Decisions so far

- The site is lead-only, with no online payment. The lead form creates a customer portal in StrykerPRO, as it does today.
- PRO sends the Google Merchant Center and Facebook catalog feeds. The storefront does not.
- PRO is the source of truth for units, prices, photos and model builds.
- Stack: Next.js (App Router, TypeScript). Every page reads through one data layer: sample JSON files in `data/sample/` now, the PRO read API later.
- Plan for several dealers from the start: one codebase, with each dealer's settings (domain, branding, locations, lead routing).
- Keep every current URL: `/products/{handle}`, `/collections/{handle}`, `/pages/{handle}`, `/policies/{handle}`, plus the 11,736 existing redirects.
- Product URLs keep Shopify's current handles, even where the handle is a stock number (`/products/sp101794`). The handle is only a URL: code identifies units by VIN last-6 (owner, 17 December 2026).

## First build: page types

1. Design framework: tokens, typography, header, footer, cards and badges, taken from the live Shopify theme ("v1.95 · Package photo on all cards", role MAIN). Read it only. Never write to, commit or publish a Shopify theme.
2. Inventory product page (one unit: gallery, specs, price, monthly payment, lot, ETA, badges, lead form).
3. Inventory listing pages (collections with filters for type, length, lot, price and axles, plus sorting).
4. Model pages (build-and-price and build-package templates; see `trailer-catalog/stryker-theme` and `trailer-catalog/theme` for our custom Liquid/JS).
5. Model listing pages.
6. Custom pages (locations, brands, financing, about, careers) and policy pages.

## Sample data to export (read-only)

- PRO MCP: about 40 units across the lots (Piedmont AL, Princeton TX, Ocala FL, Eloy AZ) and categories, plus models and configurations for Stryker and Horizon.
- Shopify: 134 collections, 50 pages, policies, 7 menus, and metaobjects (locations, reviews, finish colors, glances, brands, product features).

## Rules (from the store owner)

- Public prices only (list, MAP or selling price). Never put dealer cost, unit cost, margin, rebate, tariff or freight cost in this repo. Use a whitelist of fields when exporting.
- Identify units by VIN last-6. Never use TU or stock numbers as IDs. Ignore Trailer Ops.
- Don't name Dexter or Apex in copy. Stryker trailers are "Powder Coated".
- A sold unit redirects to its matching inventory collection, not the home page.
- No writes to Shopify or PRO without the owner's explicit OK. PRO writes go through propose_* and confirm_write only after a yes.
- Flag conflicts instead of picking silently. Ask before deleting anything.
