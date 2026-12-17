# Sample data

Stand-in for the StrykerPRO read API. Pages never read these files directly: they go through `src/lib/data`.

`stryker/units.json`: four live inventory units copied read-only from Shopify on 2026-12-17, public fields only
(`PUBLIC_UNIT_FIELDS` in `src/lib/data/types.ts`; the VIN is the variant SKU, specs follow the live template's
glance key order). They cover closeout, upgrades, On Order, and a roll off package. The package and the On Order
unit have no VIN yet. Photos are the live ones (the On Order unit's list is trimmed to 10).
The full ~40-unit PRO export replaces this file.
