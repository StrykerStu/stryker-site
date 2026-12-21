# Theme versions

Every change to the site's look or behavior bumps `version` in `theme.json` (1.0 → 1.1 → 1.2 …)
and adds a line here, newest first. The live version shows at /catalog-status and in each page's
`<meta name="theme-version">`.

## 1.43 · West back to the call button (2026-12-21)
- west.trailerdealer.com shows the "Call for a Quote" button again in place of the quote form (owner). The PRO form
  (forms.strykertrailers.com) does not load on that domain yet; it has to allow west.trailerdealer.com to embed it
  first. The form settings are kept in dealers/trailmaxx-west/dealer.ts, ready to switch back on.
- The one form size from 1.42 stays on every page type.

## 1.42 · Quote form on west; one form size (2026-12-20)
- west.trailerdealer.com product pages show the same Stryker PRO quote form as new.strykertrailers.com, in place of
  the placeholder call button (owner). Its leads carry source=trailmaxx_west_pdp so they can be told apart.
- The quote form is the same size on every product page type: a 380px column with a 20px-padded card, a 340px
  form at desktop widths (owner). Inventory and bin pages were 483px / 451px; west's model pages were 483px / 443px.
  Roll off package and model build pages keep their 380px column.

## 1.41 · No Photos button over the photo (2026-12-20)
- The "Photos (N)" button over the main product photo is removed (owner). It covered the start of the red title
  banner on 48 of 214 first photos (9 models and 39 inventory units). Clicking the main photo or a thumbnail
  still opens the full-screen viewer.

## 1.40 · Product pages measured against live (2026-12-20)
Compared with live bin 101130 at 1440 wide (owner, items 1 to 5):
- Product pages use live's 1280px column for the breadcrumb, title, details, price, form, features, reviews and
  related units; the photos keep the full page width, as live.
- Bins show a VIN pill from the serial in their title (#SR2-1155) when the feed has no VIN, as live.
- Photos (N) is live's larger button: 24px text, 16px × 32px padding, 24px in from the photo's corner.
- Gallery thumbnails are white cards with live's 1px border and 8px corners, showing the whole photo.
- Price card: MSRP bold 16px and Savings semibold in live's gray; the saving amount in the text color at 16px.

## 1.39 · Roll off upgrades in the base trailer box (2026-12-20)
On roll off base inventory pages (owner):
- The spec tiles under the package builder are removed, as live.
- The unit's upgrades now sit in the Your base trailer box under the stock line, as a checked list headed UPGRADES,
  instead of a separate Upgrades section below the builder.
- Other inventory pages keep their spec tiles and Upgrades section.

## 1.38 · Photo viewer arrows and close (2026-12-20)
- The full-screen photo viewer on model and inventory pages shows its controls again: a round X at the top right
  and round left/right arrows on each side of the photo (owner). A gallery thumbnail style was reaching into the
  viewer, which hid the buttons (they showed as thin white bars) and cropped the photo to 4:3.
- Photos in the viewer show whole again, at their own shape.
- On phones the arrows sit over the photo's edges on a darker circle; swipe, arrow keys and Esc still work.

## 1.37 · Build-to-order roll off links redirect (2026-12-20)
- The three Shopify roll off builder products (stryker-bumper-pull-roll-off-trailer-build-to-order,
  stryker-gooseneck-roll-off-trailer-build-to-order and stryker-roll-off-bin-build-to-order) now redirect
  permanently to /collections/roll-off-builds, including under any /collections/…/products/ path (owner).
- Confirmed by the owner: category tiles with no models stay hidden on the home page (1.30), and the Upgrades
  section stays on roll off base pages.

## 1.36 · Roll off package card styled as live (2026-12-20)

- The Your Package card on roll off base inventory pages now matches the live store: a white card with a light border and soft shadow, a red uppercase YOUR PACKAGE eyebrow, a bold title and light gray chips.
- Standard Price and You Save sit in their own bordered box above the Sale Price, which is set between two thin rules.
- IN YOUR PACKAGE is uppercase, with smaller gray detail lines and fine print.
- The + Add bins chip stays where the live store shows a "0 bins" chip.

## 1.35 · Roll off package builder sized as live (2026-12-20)
On roll off base inventory pages (owner, measured against live strykerb-854):
- The Your package summary is a fixed 380px column, as live, instead of about 40% of the page (522px at 1440 wide).
- The base trailer photo is 320×240 (was 140×105) and each bin photo 240×180 (was 160×120), as live. Between tablet
  and laptop widths they step down to 220px and 160px so the bin details keep room.
- The base trailer's Standard / You Save / Sale Price box spans the column, as live.

## 1.34 · Main photo box locked to 4:3 (2026-12-20)
The gallery's main photo box keeps a 4:3 shape whatever the thumbnails beside it do (owner saw it stretch to nearly
square beside three stacked thumbnails before 1.33).

## 1.33 · Inventory pages match live (2026-12-20)
Compared with the live roll off base (strykerb-854) and roll off bin (101130) inventory pages (owner):
- Gallery: the main photo takes half the width with up to four thumbnails in a 2×2 grid beside it, as on live. With
  two or three photos the thumbnails show (two photos used to show only the main photo, full width).
- Roll off package builder: bin rows show a larger, uncropped bin photo (with its floor badge), a ✓ before the bin's
  details, and the − 0 + buttons on the price line.
- "You might also like" (was "You may also like"): four units of the same model and length first, then the same
  model, then the same type, in place of any unit of the same type.
- Inventory pages show the model's Featured Video and Product Features from the catalog's feature groups (matched by
  model code, e.g. "HRD", "LPT BP"), as live does on every unit whose model has them.
- Product pages (models and units) show the red WRITE A REVIEW button under the testimonials.
- /collections/<collection>/products/<handle> serves the product page, as Shopify does (canonical stays /products/…).

## 1.32 · Dump side wall height in its own row (2026-12-20)
Dump trailers pick the axle setup and the side wall height in separate rows under the length: "Axle Setup for 16′"
with one card per axle package, then "Side Wall Height for 16′" with 2', 3' and 4' Sides (owner). Each card shows the
price of that build with the other row's current pick; when a pick only comes with a different choice (8K axles come
with 4' sides), the card says so ("with 4' Sides"). The side height carries over when the length changes, and the
build label reads "16′ 4' Sides (2) 7K". Only models whose sizes differ by side height get the second row.

## 1.31 · Lone photo beside the build; small jump icons (2026-12-20)
- Model and inventory pages with one photo (or none) put it in the main column, so Your build (or the price card and
  form) sits beside it on desktop instead of below a full-width photo (owner). Two or more photos keep the full-width
  gallery. Phones are unchanged.
- Model listing pages (hubs, no left column): the category icons are jump links to their sections below, about a third
  the width of a model card, in centered rows. A short last row of model cards is centered, as on live (owner).
  Brand pages use the same icons.

## 1.30 · Category tiles with outline art (2026-12-20)
The red outline category drawings from strykertrailers.com are copied into the catalog's storage
(`catalog/category-art/<handle>.png`, 800×600, transparent), and the catalog's model collections point at the copies
instead of Stryker's Shopify CDN, so other dealers don't hotlink Stryker's store. 42 drawings; 24 are on collections
the catalog has now, the rest wait for theirs (payload classes, aluminum, pintle, step deck, semi, single car, truck beds…).
- The home page leaves out a category tile with none of the dealer's models instead of showing "0 models".
- Trail Maxx (west.trailerdealer.com) home shows its 8 category grids. The default starter lists the common grids,
  which appear as soon as a dealer has models in them.

## 1.29 · Dump side height in the configurator (2026-12-20)
Trail Maxx dump sizes carry their side height ("2' Sides", "3' Sides", "4' Sides") in the size's platform, so each
axle card reads "2' Sides · (2) 7K" instead of three identical "(2) 7K" cards (owner). The build summary labels it
SIDE HEIGHT, as it already says LIFT for roll off bases.

## 1.28 · Stryker shows three Trail Maxx models (2026-12-20)
Dealers can limit a brand to named models (`brandModels`). The Stryker site shows only the Trail Maxx 40' gooseneck
hotshot and the BP and GN mesh car haulers (owner), so new Trail Maxx models only appear on west.trailerdealer.com.
Other brands are unchanged.

## 1.27 · Trail Maxx dealer (2026-12-19)
A Trail Maxx dealer site at west.trailerdealer.com (`dealers/trailmaxx-west`, owner), copied from the default starter.
Live without a password and not indexable (`SITE_INDEXABLE` stays unset).
- Shows Trail Maxx catalog models only (`catalogBrands: ["Trail Maxx"]`); draft models stay hidden until made active.
- Menu: Trail Maxx Trailers (model listing) and Shop Inventory (empty until it has an inventory feed).
- Quote box: a dealer with no form host (`leadForm.origin` empty) now shows a call button instead of an embedded
  form, so this site never sends leads to Stryker's form host.
- Dealers can retitle catalog model listings (`modelCollectionTitles`): here build-a-trailer reads "Trail Maxx Trailers".
- Model pages with no inventory listing on the dealer link their breadcrumb to their model listing.
- Placeholders still: business name ("Trailer Dealer West"), phone, wordmark logo, lots, colors.

## 1.26 · Default starter dealer (2026-12-19)
A clean default dealer (`dealers/default`) that every new site starts from (owner). Domains no dealer claims show it
instead of the Stryker site (west.trailerdealer.com, trailerswap.com, the Vercel URL); `DEALER_ID` still overrides it.
- Neutral look: charcoal header and footer, white page, one blue accent (theme.settings.json), placeholder
  "YOUR DEALER" wordmark, plain hero, Shop Trailers listing, placeholder privacy and terms pages.
- Dealers now pick their catalog brands (`catalogBrands`). The default has none, so no Stryker models, model
  listings, units or pages show on it. Stryker leaves it unset and keeps the whole catalog.
- To start a dealer: copy `dealers/default` to `dealers/<id>`, set name, domains, logo, phone, lots and
  `catalogBrands`, and register it in `src/lib/dealers/registry.ts`.

## 1.25 · new.strykertrailers.com (2026-12-19)
The Stryker site's preview moves to new.strykertrailers.com (owner), added to the Stryker dealer's domains. Other
hosts (trailerswap.com, the Vercel URL) still fall back to Stryker until they get a dealer of their own. Still noindex
until cut-over (`SITE_INDEXABLE`).

## 1.24 · Stryker on unit cards, category breadcrumbs (2026-12-19)
- Units recorded under the supplier name show "Stryker" (owner): the unit card brand line, the unit page brand line and
  structured data, and the title and description text ("Ascend SCT" → "Stryker SCT"). The recorded brand still drives
  the roll off package rules. Set in dealer.ts `rollOff.brandLabels`.
- Model page breadcrumbs link the model's own category grid when the hub has one (owner: the SCTs belong in Container
  Tilt): both SCTs → Container Tilt Models, Single Wheel Deckover → Single Wheel Deckover Models. Others keep their hub.

Catalog data in the same change (no site code): the SCTs left the Hotshot Deckover grid; both Roll Off Package spec
tables now match their base trailers (jack, toolbox, coupler, tires, lift) and the bin model (7-gauge floor, 10-gauge
sides, the 8 bin colors); the base trailers' tire rows use the configs' ply (14, 18 with 10K axles).

## 1.23 · Stryker water tankers on catalog configs (2026-12-19)
The 500, 1000 and 1500 Gallon Water Tanker pages use the v2 configurator, built from their PRO configs (SWTR500,
SWTR1000, SWTR1500) instead of a plain spec page. Each has one size card (14′, 16′, 17′ with its axles), Charcoal,
and the Matching Spare Tire & Wheel as Included ($300 value). Price and Standard Price come from the config's public
price and MSRP. Tank models say "Configure your tanker" and list length and width under "TRAILER" (no deck).

## 1.22 · Builds start on Black (2026-12-19)
Every build page opens with Black picked as the color (owner): model pages, and the trailer and bins in the Roll Off
Package builders. It is only picked where the model offers Black; the shopper can change or clear it. Set in
layout.json `productPage.buildDefaultColor`.

## 1.21 · Options without categories (2026-12-19)
Pages built from catalog configs (the Stryker model pages and both Roll Off Package builders) show one "Options" step
with a single grid of option cards: no category accordions, no "Collapse all" (owner). "Clear options" shows once
something is added. Full price-file catalogs (like Horizon) keep their categories; a full-catalog build may get its own
page template later.

## 1.20 · Roll off package builders on the v2 look (2026-12-19)
The Gooseneck and Bumper Pull Roll Off Package builders use the v2 configurator styling (owner): square option cards
with the check badge, round color swatches, and the same length, bin count and step styling as the model pages.

## 1.19 · Options as square cards (2026-12-19)
On v2 model pages each option is a square card like the length and axle cards (owner): name, then the price (or
"Included" and its value), and the red check badge when picked or included. Cards sit in the same grid (two across on
phones). The checkbox stays inside each card for keyboard and screen readers, with a focus ring. The old phone padding
for included rows is gone.

## 1.18 · Roll Off Package split into Gooseneck and Bumper Pull (2026-12-19)
Two package models (owner), each built from catalog configs instead of Shopify price files:
- /products/stryker-gooseneck-roll-off-package is the Stryker Gooseneck Roll Off Package: the Gooseneck Roll Off Base
  configs (14′ and 16′; the 20′ stays off until it is its own model) with 1 to 4 matching 4' wall Roll Off Bins.
- New /products/stryker-bumper-pull-roll-off-package is the Stryker Bumper Pull Roll Off Package (14′ and 16′), listed
  next to it in Roll Off Builds, Trailer Info and Stryker Trailers.
- Old links to the bumper pull package (?hitch=bumper, its Shopify variant ids or SKUs) redirect to the new page.
- A package part may name a catalog model: its configurations and options feed the builder, so trailer and bin
  prices come from PRO (via the catalog). A package with one trailer has no Hitch step.
- Model variants carry their MSRP (compare-at) for Standard Price / You Save.

## 1.17 · Bumper Pull Roll Off Base page; bin tarp included (2026-12-19)
- New /products/stryker-bumper-pull-roll-off-base on the v2 configurator from PRO SR1-14BP7K ($11,495) and SR1-16BP7K
  ($12,495), 17,500 lb Winch with Wireless Remote included ($1,000 value). Spec rows corrected for bumper pull
  (owner): 2-5/16" Coupler, 5K Jack, Locking Toolbox.
- Every Stryker bin includes the Tarp System, a $400 value (owner): included on the 4' bin page and on the 6' bin data.

## 1.16 · Roll Off Bin page from catalog (2026-12-19)
New /products/stryker-roll-off-bin (4' walls; it was a hidden part of the Roll Off Package) on the v2 configurator from
its PRO configs SR2-14, SR2-16 and SR2-20 ($5,000, $5,500, $6,000), with the 2' Roll Off Bin Extension as a $999 add-on.
- Catalog configurations carry cubic yards (catalog migration 0012, PRO "Cubic Yards"). A model without axles shows
  its size cards as "14 cubic yards" and is worded as a bin: "Configure your bin", "Choose your size…".
- The 6' wall bin (SR3-16x6, SR3-20x6) is in the catalog as data only: no page until it has photos.

## 1.15 · Gooseneck Roll Off Base page from catalog (2026-12-19)
New /products/stryker-gooseneck-roll-off-base (it was a hidden part of the Roll Off Package) on the v2 configurator from
its PRO configs: 14′ SR1-14GN7K, 16′ SR1-16GN7K, SR1-16GN8KT and SR1-16GN10KT. The 17,500 lb Winch with Wireless
Remote is included ($1,000 value).
- The 20′ SR1-20GN10KT is in the catalog as an inactive config (none received yet, no photos): it is kept for the
  package builder and not shown.
- Config cards name the lift: "Scissor Lift · (2) 7K Axles", "Telescopic Lift · (2) 8K Axles"; the summary row reads
  "Lift" when the platforms are lifts.

## 1.14 · SCT Container Tilt - CDL from catalog (2026-12-19)
/products/stryker-container-tilt-trailer now uses the v2 configurator from its catalog config (PRO SCT4012K, $25,995,
MSRP $30,995) in place of the Shopify price file, as the Non-CDL does: 18,000 lb Winch with Wireless Remote ($1,000
value) and Spare Tire ($300 value) included.

## 1.13 · 50' Wedge split into Gooseneck and Fifth Wheel models (2026-12-19)
The 50' Wedge listing held two models; each now has its own page from its catalog config (owner).
- /products/stryker-50-wedge-car-hauler is the Stryker 50' Gooseneck Wedge 3 Car Hauler (PRO WDG50G7K, $20,995).
- New /products/stryker-50-fifth-wheel-low-profile-wedge is the Stryker 50' Fifth Wheel Low Profile Wedge (PRO LPR5012K,
  $22,995), listed next to it in Multi Car Haulers, Stryker Trailers and Trailer Info.
- Old links to the fifth wheel variant (?variant= Shopify id, SKU or Config #) redirect to the new page:
  `movedVariants` in dealers/stryker/dealer.ts.
- Both use the v2 configurator: Winch ($1,000 value) and Spare Tire ($300 value) included; +3' front and rear deck
  extensions as add-ons priced on the quote. A catalog add-on with no price shows "Quote for price".

## 1.12 · Full Width Mesh GN hauler from catalog (2026-12-19)
/products/stryker-gooseneck-full-width-mesh-deck-multi-car-hauler now uses the v2 configurator from its catalog configs
(PRO 36GNMESH8K-FULL, 40MESH8K-FULL, 44MESH7K-FULL) with Winch ($1,000 value) and Spare Tire ($300 value) included.
- 36′ $18,495 and 44′ $21,995 from PRO. PRO has no price on 40MESH8K-FULL, so 40′ keeps the site's $19,995.

## 1.11 · Gooseneck Mesh Multi Car Hauler from catalog (2026-12-19)
/products/stryker-gooseneck-mesh-deck-multi-car-hauler now uses the v2 configurator from its catalog configs (PRO
36GNMESH8K, 40MESH8K, 44MESH7K, at PRO's prices) with Winch ($1,000 value) and Spare Tire ($300 value) included.
- Configurators built from configs open on the first configuration in catalog order (here 44′, as the live page does).
- The generated AXLES spec row names the lengths when axles follow the length: "(2) 8K on 36' and 40', (3) 7K on 44'".

## 1.10 · Options step; 36' Mesh BP Two Car from catalog (2026-12-19)
**Options step** (every v2 configurator page). Step 3 is now "Options" instead of "Included". Options that come with
the build are highlighted, locked boxes (red border and tint, ticked checkbox) that say "Included" with their value under
it ("$1,000 value") when the catalog gives one; the value is never added to the price. Add-ons are unticked boxes at
"+$price". Help: "Highlighted options come with this build at no extra charge." plus "Tick any others to add them."
when some can be added. Models built from catalog configs list each section's options in one list in catalog order (no
Included / Add-ons split), so the same option shows highlighted on one model and unticked on a cheaper one.
"Your build" lists included options as "Included · $300 value". Words in dealer.ts `buildV2`.
**36' Mesh Bumper Pull Two Car** (/products/stryker-36-mesh-bumper-pull-two-car-trailer) now uses the v2 configurator
from its catalog config (PRO ULT36B8K, $15,495 as PRO has it) with Winch and Spare Tire included.
One-config models get a "Size" step with one card: "One 36′ build with (2) 8K Axles and every standard feature included."

## 1.9 · Brand colors; Shop Inventory carousel (2026-12-19)
**Colors by brand.** Catalog now holds each brand's paint colors (name + swatch hex) and the colors each model is offered
in, picked from its brand's list. A model page uses its picks for the configurator swatches, the "At a Glance" swatches
and the COLORS spec row (names only). The hex only draws the swatch: "(#000000)" codes are never shown as text, on any
spec row. A model with no picks keeps its price file's colors.
**Shop Inventory carousel** on every model page with units, after the live inventory-carousel section: "Shop Inventory",
"{n} units available", "View all inventory" and round previous / next buttons, then a row that scrolls sideways
(4 cards across from 990px, 3 from 750px, phones one card at 81% so the next peeks; at most 24). Uses the default unit
card for now. Settings `inventory*` in layout.json; words in dealer.ts `lineSpecs.inventoryCarousel`.

## 1.8 · SCT Container Tilt Non-CDL: configs and Included box (2026-12-19)
/products/stryker-sct-container-tilt-trailer-non-cdl now uses the v2 configurator, built from its catalog configuration
(PRO SCT4010K, $24,395) and included options (18,000 lb winch with wireless remote, 18 ply super single spare).
- Product Details: an options spec group with no rows now titles a block. It and the options groups after it sit in
  one full-width gray box under the spec columns, as Shopify's "INCLUDED" box: #F5F5F5, 20px padding, 4px corners,
  24px heavy uppercase title, its groups in 3 columns (1 on phones). Settings `specBlock*` in layout.json.
  Options groups with rows and no title group (the HSE's) keep their own gray box as before.
- Product Details rows are generated from configs only when a model has more than one (one config: the written rows
  say it better, e.g. "TIRES: Super single").

## 1.7 · Single Wheel Deckover: built from catalog configs (2026-12-19)
/products/stryker-single-wheel-deckover-trailer now uses the v2 configurator (added to layout.json `productPage.buildV2`),
built from the model's catalog **configurations** (PRO configs: Config #, Length, Axle Package, Platform, payload,
public price) and **options** (Included or Add-on), not a Shopify price file. Models with a price file are unchanged.
- Step 1: Length, then "Axle Package for 40′": axles on the card, tires and payload under them ("14 ply tires · 7,000 lb
  payload"). Platform joins the Axle Package choice when a model has more than one.
- Step 3 "Included": the catalog's included options, ticked and locked, grouped by area as on the live page.
- Standard features in "Your build" come from the picked config (length, width, platform, axle package, GVWR, payload).
- Product Details rows LENGTH, WIDTH, AXLE OPTIONS, TIRES and AXLE COUNT are generated from the configs.
- Swatches: the live price files' 9 powder coat colors (dealer.ts `buildV2.palette`).
- ?variant= takes a SKU or a Config #. Axle sub-label styled as on the live page (12px caps, muted); "from $16,995".

## 1.6 · Header menus close like Shopify (2026-12-19)
- A header dropdown (Trailer Info, Trailer Inventory, …) now closes when you click anywhere else on the page, pick a link
  in it, press Escape, or open another dropdown, and after the page changes. The mobile menu closes the same way.
  The menus still open without JavaScript.

## 1.5 · Hotshot Elite: build & price v2 (2026-12-19)
/products/hotshot107-non-cdl (Shopify template `build-and-price-line`) now matches strykertrailers.com.
Models on the new layout are listed in layout.json `productPage.buildV2` (only the HSE for now); other build models
keep the older layout until each is matched. Words under `productPage.buildV2` and `lineSpecs.videoHeading` in dealer.ts.
- Same page shell as 1.3: breadcrumb, 36px title, wide gallery. The breadcrumb links to the model's hub when it has one
  ("See more **Deckover Models** for sale" → /collections/deckover-trailers); otherwise the brand page as before.
- Configurator beside a sticky right column (380px): "Configure your trailer" with intro, numbered steps with help text,
  length cards with a red check, round color swatches with the picked color named at the right ("No color picked yet").
- When every option comes with the model (the HSE's six upgrades) step 3 is "Included": "Included with every build at
  no extra charge.", green checks in two columns, nothing to click. Otherwise "Upgrades & options" with red boxes.
- "Your build" card: chips (length, color or "+ Pick a color"), "Price as built" in red, Standard features (open, grouped,
  with a count) when nothing can be added, else "Options added" first; fine print about delivery, tax, tag and registration.
  Quote card under it (gray, "Your build is attached…"). A column taller than the window sticks by its bottom edge.
- Dark floating bar "Price as built · 40′ · 0 options" + red "Get my quote" when neither the price nor the form is on screen.
- Price. Qualify. Reserve. under the configurator; its payment tiles now have icons and step labels their 1.25 line height (all pages, as on Shopify).
- Gray band opens with "Featured Video" (900px, from the catalog), then Product Features and PRODUCT DETAILS.
- Product Details: spec groups flow down columns as Shopify lays them out (build pages 2 across from 769px, 3 from
  1366px; product-line-specs pages 3 from 769px; 1 on phones), and an OPTIONS group sits in a gray box in its column. The band is white on phones (≤550px) and its 64px padding starts at 991px.
- Catalog: the HSE's OPTIONS spec group (Toolbox Mount, Winch System, Securement) split back out of Frame & Construction.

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
