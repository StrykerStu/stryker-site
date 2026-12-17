# Sample data

Stand-in for the StrykerPRO read API. Pages never read these files directly: they go through `src/lib/data`.

`stryker/units.json`: 50 live inventory units copied read-only from Shopify on 2026-12-17, public fields only
(`PUBLIC_UNIT_FIELDS` in `src/lib/data/types.ts`). The first four are hand-checked with full photo sets (closeout,
upgrades, On Order, roll off package); the other 46 are the most recently updated published units, with three photos
each. The VIN is the variant SKU when it is a valid 17-character VIN. Specs and card glances follow the live
template's key order. `tags` are the trailer-type tags the collections match on.
The 138 active roll off units (86 bins, 42 base trailers, 10 bundles) were added from the roll off exporter, bringing
the file to 184 units. They carry `template` (`inventory-rolloff`) and, for bundles, `bundle` (base trailer title and
price, and the bin handles in the bundle). Bins have no VIN; their handle is the ID.
The PRO export replaces this file.

`stryker/models.json`: the 65 active model products (tag `build-a-trailer`) copied read-only from Shopify on
2026-12-17 (`PUBLIC_MODEL_FIELDS`): list prices per variant, photos, card glances (`custom.desc_*` metafields), the
inventory collection (only when it names one of our inventory collections), and Product Details parsed from the
description's `h3` / `dt` / `dd` spec layout. Only 5 have a price file here, so the rest show specs and the quote form.

`stryker/model-collections.json`: 26 model listings (grids and hubs) with their models in the collection's own order
(active models only), cross links, tile images and, for hubs, the child grids from the live "Bold Grid" menu.
`heavy-duty-car-hauler` (a home page category) was added by hand from Shopify on 2026-12-17, not by the exporter. The three roll off listings (`roll-off`,
`roll-off-builds`, `roll-off-base-trailers`) come from the roll off exporter, active models only.

`stryker/build-price/<key>.json`: the live theme's retail price files (`assets/build-price-<key>.json`) for those
models, copied through `BUILD_PRICE_FIELDS`, with Dexter/Apex removed. The key is the first three SKU parts,
lowercased. No cost fields exist in these files; dealer-cost catalogs are never used.

`stryker/pages.json`: published Shopify pages copied read-only on 2026-12-17 for the page types built so far:
13 location pages (with their `locations_details` metaobject: address, phone, email, hours, map links, Google map
embed, reviews, and the lot's inventory collection when it is one of ours), the locations list, 18 brand pages
(title and the brand name to match on models), the return policy and deckover trailer options, about us, careers
and the 14 job posts (Jobly job IDs), customer service and parts request (BoldDesk form URLs), pre-approval,
calculator and business financing (form URLs, steps, benefits, lender logos, reviews, calculator rules), and five
redirects. Section text for these comes from the live templates' settings. Placeholder social links
(`https://facebook.com`) were left out. `active` marks the four lots in the live Locations list.

`stryker/policies.json`: the five store policies (privacy, terms, refund, shipping, contact) from `shop.shopPolicies`.

`stryker/package-parts.json`: the 9 "Build to Order" products the live roll off package templates name (trailers per
hitch and bins), with their selling and compare-at prices. Their price files are in `build-price/` (same whitelist),
and the three package models in `models.json` carry a `package` setting (hitches, bin, most bins, bin note) copied
from the live templates (`product.build-package*.json`). Copied read-only from Shopify on 2026-12-17.
