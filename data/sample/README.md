# Sample data

Stand-in for the StrykerPRO read API. Pages never read these files directly: they go through `src/lib/data`.

`stryker/units.json`: 50 live inventory units copied read-only from Shopify on 2026-12-17, public fields only
(`PUBLIC_UNIT_FIELDS` in `src/lib/data/types.ts`). The first four are hand-checked with full photo sets (closeout,
upgrades, On Order, roll off package); the other 46 are the most recently updated published units, with three photos
each. The VIN is the variant SKU when it is a valid 17-character VIN. Specs and card glances follow the live
template's key order. `tags` are the trailer-type tags the collections match on.
The PRO export replaces this file.
