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

## Adding a dealer

Add `dealers/<id>/dealer.ts` + `theme.settings.json`, register it in `src/lib/dealers/registry.ts`, and add its
sample data. Nothing in `src/` is dealer-specific.

## Not done yet

- Glance icons (Shopify metaobject `templates_glance_groups` images) and the "Get a Quote" card button.
- PRO lead endpoint (`leadRouting.endpoint`).
- The page types in HANDOFF.md (product, listings, models, custom and policy pages), redirects, and the PRO export.
