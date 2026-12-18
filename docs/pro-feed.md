# PRO feed: field mapping

What the storefront needs from StrykerPRO, field by field, and where each value is in PRO today. Checked read-only
against PRO (MCP, environment "development") and the live Shopify products on 2026-12-17.

The site does not read PRO live. A feed (a JSON export, or an endpoint the build or a scheduled job pulls) fills the
data layer (`src/lib/data`); pages don't change. The sample files in `data/sample/` show the exact shape.

## The short version

PRO already builds a storefront row for every unit: its Shopify catalog feed (catalog source `stryker`). That row has
the handle, title, body HTML, tags, template suffix, prices and every `custom.*` metafield the theme reads (all but the model content blocks; see below). Almost
every unit field below comes straight from that row. So the simplest feed is: **the same rows PRO sends Shopify,
passed through the public-field whitelist** (`PUBLIC_UNIT_FIELDS`), plus the photo list.

The Stryker store's Shopify catalog already comes from PRO (owner, 18 December 2026), so the live products are a
fair check of what the feed will hold.

## Never in the feed

Cost, cost estimate, landed cost, margin (dollars or percent), soft pack, interest, floorplan, rebate, tariff, freight,
stock order and invoice numbers, dealer (legal entity) names, TU stock numbers, Trailer Ops ids and accounts, internal
unit ids used as public ids, `mso_check`, QuickBooks names. The exporter keeps only whitelisted keys, so a new PRO
column can't leak in.

## Units (`Unit` in `src/lib/data/types.ts`)

| Site field | PRO source | Notes |
|---|---|---|
| `handle` | storefront row handle (Shopify link) | Keeps current URLs, e.g. `strykerb-427`, `sp101794`, `bundle-b-1010`. **PRO's link row has `handle: null`**; the handle is only read live from Shopify. PRO needs to store it. |
| `vin`, `vin6` | `vin` | Bins carry a stock code in the VIN field (`SR2-1256`, `HDZ0009723`), not a VIN: no `vin6` for those. |
| `stockNumber` | `storefront.stock_number` (`custom.desc_stock_number`) | e.g. `2-1256`, `356549`. Not the TU number. |
| `title` | storefront row Title | Today = unit name + stock number. |
| `year`, `color`, `condition` | `year`, `color`, `condition` | |
| `brand` | `manufacturer` (`custom.desc_brand`) | "Ascend" shows as Stryker in copy (dealer config). |
| `model` | `model` (`custom.model`) | |
| `category` | option **Category** (`custom.collection`) | |
| `tags` | option **Category 2** + **Category** (Shopify tags, minus `inventory`) | Collections match on these. |
| `pullType`, `axles`, `axleCapacity`, `rampType`, `lengthFt` | options Pull Type, Axles, Axle Capacity, Ramp Type, Length | `0` means unset (bins carry Axles 0, GVWR 0). |
| `specs` | options in the template's key order (`custom.desc_*`) | GVWR, Width, Height, Lift Type, Tire Ply, Payload, Cubic Yards, Frame, Wall Thickness. |
| `glances` | options, picked by the category's glance group | Glance groups are a Shopify metaobject today (see Gaps). |
| `upgrades` | `upgrades` (`custom.upgrades`) | |
| `description` | `storefront.listing_description` (Body HTML) | Sanitized on the site. |
| `status` | `status` (`custom.status`) | Map: in_stock/reserved/ready_for_pickup → In Stock; draft/on_order/in_production → On Order; ready_to_ship/ready_to_transfer/in_transit → In Transit; sold → Sold. |
| `arrivalDate` | stock order ETA (`custom.arrival_date`, MM/DD/YYYY) | Blank when the stock order has no ETA. |
| `arrivingSoon` | `arriving_soon_on` | |
| `location` | public lot name (`custom.location_data`) | PRO's own location is "Alabama B"; the public name is "Alabama". Use the public name. |
| `price` | `storefront.sale_price` (Variant Price) | **Not** PRO `price`: on unit 2-1256, PRO price is $5,500 and the site price is $4,500. |
| `compareAtPrice` | `msrp` (Variant Compare At Price) | |
| `closeout` | `custom.clearance` | The rule that sets it isn't visible in the MCP (see Gaps). |
| `badge`, `monthlyPayment` | not found in the unit record | See Gaps. |
| `listedAt` | `stock_date` or Shopify created date | Drives the Date sorts. |
| `images` | `unit_images_list` (order 0 first; `package_photo` flag) | Width/height needed for layout; PRO URLs are on Supabase storage, not cdn.shopify.com (add to `next/image` remotePatterns). |
| `template` | Template Suffix | `inventory-rolloff` for roll off base trailers and bundles; `new-glance-inventory` etc. otherwise. |
| `inventoryCollection` | from category (site config) | Where a sold unit redirects. Can stay on the site side. |
| `leadFormRef` | Shopify product id today | The form host must accept the PRO unit id before cut-over. |
| `listing_type` | `custom.listing_type` ("For Sale" / "Display Only") | Not used by the site yet. Bundles are "Display Only". |
| hide/show | `storefront.storefront_listing` ("listed") + store listing | Only listed units go in the feed. |

## Roll off bundles (`Unit.bundle`)

From `bundle_get`: the bundle's `stock_number` (B-1010), `name`, `status`, `active`, `price`/`msrp` (null = sells at
`parts_total`), `package_photo_url`, and its units (`kind: trailer` / `bin`, with price, color, photo URLs).
On Shopify today this is `custom.stryker_bundle_trailer_title`, `_trailer_price` and `_bins` (Shopify product ids).
The feed should list the bins by **handle**, not Shopify id.

## Models and content blocks: a separate trailer catalog

PRO holds units, bundles, models and configurations, but not the storefront content. Today the model content
sections (the feature and description blocks on a model page, also copied onto every matching inventory page) live
only as content blocks in Shopify, with no other place to store or manage them. The owner plans an external
**trailer catalog** for this (18 December 2026).

So the site reads two sources through the same data layer:

- **PRO feed**: units, bundles, prices, status, photos (this document).
- **Trailer catalog**: models and their content blocks, build & price data (lengths, axle packages, options with
  retail prices, colors), roll off package parts, and model listings. Today: `models.json`, `build-price/*.json`,
  `package-parts.json`, `model-collections.json`, copied from Shopify.

The link between them is the model: a unit's manufacturer + model (or `base_id`) picks the catalog model whose content
blocks show on the unit page. The catalog's public export must follow the same rule as PRO: retail prices only, no
cost. (The older `trailer-catalog` reference repo carries dealer costs and must not feed the site.)

## Gaps for PRO

1. **Handle**: store each unit's and bundle's storefront handle in PRO (link row `handle` is null today).
2. **Public lot name**: PRO location "Alabama B" vs public "Alabama" / Google label `lot-piedmont-al`. Feed the public name.
3. **Badge and monthly payment**: the site shows `custom_badge_text` and a payment line; neither is in the unit
   record the MCP returns. Where do they live in PRO (or are they computed on the theme today)?
4. **Closeout rule**: `custom.clearance` is true on 2-1256; the rule isn't in the record.
5. **Glance groups** and **category → collection** rules are Shopify metaobjects / collection rules. Keep them in
   the site config, or move them to PRO.
6. **Models, content blocks and build & price**: owned by the planned trailer catalog, not PRO (see above). The
   catalog needs a model key PRO units also carry, so a unit finds its content blocks.
7. **Lead form key**: form host takes the Shopify product id; needs the PRO unit id.
8. **Bundles sharing bins**: B-1021/B-1024, B-1023/B-1025 and B-1026/B-1027 list the same bins.
9. **MCP bug**: `inventory_get` fails for any unit on a stock order with no invoice
   (`unit.stock_order.invoice` expected string). Units without a stock order read fine.
