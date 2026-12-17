# Sample data

Stand-in for the StrykerPRO read API. Pages never read these files directly: they go through `src/lib/data`.

`stryker/units.json`: four live inventory units copied read-only from Shopify on 2026-12-17, public fields only
(`PUBLIC_UNIT_FIELDS` in `src/lib/data/types.ts`). They cover the card states: closeout, upgrades subtitle,
On Order, and a roll off package photo. None has a VIN in Shopify, so `vin6` is empty; the PRO export fills it.
The full ~40-unit PRO export replaces this file.
