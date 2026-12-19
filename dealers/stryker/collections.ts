import type { ModelFacetConfig, CollectionCondition, FacetConfig, InventoryCollection, SortKey } from "@/lib/dealers/types";

/**
 * Inventory listing pages, copied read-only from the live store's smart collections on 2026-12-17
 * (handle, title, rules and default sort). Every listing shows unsold inventory units only, so
 * the live rules' `inventory` tag and product-status conditions are implied and left out.
 *
 * Default sorts: Shopify's "Best selling" has no equivalent without sales data, so it maps to
 * newest first (`created-descending`) until PRO has a better signal.
 */
const tag = (...values: string[]): CollectionCondition => ({ field: "tag", in: values });
const BEST: SortKey = "created-descending";

function c(
  handle: string,
  title: string,
  conditions: CollectionCondition[],
  defaultSort: SortKey = BEST,
  opts: Partial<InventoryCollection> = {},
): InventoryCollection {
  return { handle, title, match: "all", conditions, defaultSort, ...opts };
}
/** A trailer-type collection: sold units of this type redirect here. */
const type = (...args: Parameters<typeof c>) => ({ ...c(...args), soldRedirect: true });
const notBins: CollectionCondition = { field: "tag", in: ["Roll Off Bin"], not: true };

export const collections: InventoryCollection[] = [
  c("shop-trailers", "Shop Trailers", [], "price-descending"),

  // Trailer types, narrowest first: a sold unit redirects to the first one that matches.
  type("container-tilt-deckover-trailers-inventory", "Container Tilt Inventory", [tag("Container Tilt")], "created-ascending"),
  type("gooseneck-dump-inventory", "Gooseneck Dump Inventory", [{ field: "category", in: ["Gooseneck Dump"] }]),
  type("bumper-pull-dump-inventory", "Bumper Pull Dump Inventory", [{ field: "category", in: ["Bumper Pull Dump"] }]),
  type("equipment-tilt-trailers-inventory", "Equipment Tilt Trailers Inventory", [tag("Equipment Tilt")]),
  type("low-profile-equipment-trailers-inventory", "Low Profile Equipment Trailers Inventory", [tag("Equipment Trailers", "Pintle Hitch Equipment")]),
  type("deckover-tilt-trailers-inventory", "Deckover Tilt Inventory", [tag("Deckover Tilt")]),
  type("hydraulic-dovetail-deckover-trailers-inventory", "Hydraulic Dovetail Deckover Inventory", [tag("Hydraulic Dovetail")]),
  type("dual-wheel-deckover-trailers-inventory", "Dual Wheel Deckover Inventory", [tag("10K MR DW", "10K SD DW", "Dual Wheel Deckover", "Heavy Duty Deckover")]),
  type("single-wheel-deckover-trailers-inventory", "Single Wheel Deckover Inventory", [tag("10K SD SS", "10K MR SS", "Super Single Deckover", "Hotshot Non-CDL")]),
  type("multi-car-haulers-inventory", "Multi Car Haulers Inventory", [tag("Multi Car Haulers", "Truck & Van Trailers", "Four Car Hauler", "Two Car Hauler", "Wedge 3 Car Hauler")], "created-ascending"),
  type("single-car-trailers", "Single Car Trailers", [tag("Single Car Trailers")]),
  type("utility-sxs-inventory", "Utility & SXS Trailers Inventory", [tag("Utility Trailers", "Utility & SXS")]),
  type("enclosed-inventory", "Enclosed Trailer Inventory", [tag("Enclosed")]),
  type("water-wagon-trailers-inventory", "Water Wagon Trailers Inventory", [tag("Water Tank Trailer", "Fuel Tank Trailer")], "created-ascending"),
  type("roll-off-packages", "Roll Off Packages Inventory", [tag("Roll Off Base Trailer", "Roll Off Packages")], "price-descending"),
  type("roll-off-base-trailer-inventory", "Roll Off Base Trailer Inventory", [tag("Roll Off Base Trailer")], "price-ascending"),
  type("roll-off-trailers", "Roll Off Trailer Inventory", [tag("Ghost ROP")], "manual"),
  type("roll-off-bins-inventory", "Roll Off Bins Inventory", [{ field: "category", in: ["roll off bin"] }], "created-ascending"),
  type("horse-trailers-inventory", "Horse Trailers Inventory", [tag("Horse Trailers")]),
  type("semi-trailers-inventory", "Semi Trailers Inventory", [tag("Semi-Trailers")]),
  type("truck-bed-inventory", "Truck Bed Inventory", [tag("Truck Beds")], "manual"),

  // Wider groups. The first four also catch sold units no narrower type matched.
  type("equipment-trailers-inventory", "Equipment Trailers Inventory", [
    tag("Equipment Tilt", "Equipment Trailers", "Pintle Hitch Equipment", "Bumper Pull Deckover", "Deckover Tilt",
      "Dual Wheel Deckover", "Hydraulic Dovetail", "Super Single Deckover", "Low Profile Equipment Trailers"),
  ], "created-descending"),
  c("heavy-duty-equipment-trailers", "Heavy Duty Equipment Inventory", [{ field: "model", in: ["DKO", "FHZ", "SGN-DW", "FLG"] }]),
  c("hotshot-deckover-trailers-inventory", "Hotshot Deckover Inventory", [tag("Hotshot Non-CDL", "7K MR", "7K SD", "8K MR", "8K SD", "10K MR SS", "10K SD SS")]),
  type("deckover-trailers-inventory", "Deckover Trailer Inventory", [
    tag("Dual Wheel Deckover", "Super Single Deckover", "Hotshot Non-CDL", "Deckover Tilt", "Bumper Pull Deckover",
      "DO 10K MR DW", "DO 10K MR SS", "DO 10K SD DW", "DO 10K SD SS", "DO 12K MR", "DO 12K SD", "DO 7K MR",
      "Hydraulic Dovetail", "DO 7K SD", "DO 8K MR", "DO 8K SD", "Deckover Trailers"),
  ]),
  c("heavy-duty-deckover-trailers-inventory", "Heavy Duty Deckover Inventory", [tag("16K MR", "16K SD", "Heavy Duty Deckover")]),
  c("bumper-pull-deckover-trailers-inventory", "Bumper Pull Deckover Inventory", [tag("BP Deckover")]),
  c("pintle-hitch-deckover-trailers-inventory", "Pintle Hitch Deckover Inventory", [tag("Pintle Hitch Deckover")]),
  c("aluminum-deckover-trailers-inventory", "Aluminum Deckover Inventory", [tag("Aluminum Deckover")]),
  type("tilt-trailers", "Tilt Trailers", [tag("Container Tilt", "Tilt Trailers", "Deckover Tilt", "Equipment Tilt")], "created-ascending"),
  type("dump-trailers", "Dump Trailers Inventory", [tag("Bumper Pull Dump", "Gooseneck Dump", "Dump Trailers", "DT1 Light Duty", "DT2 Contractor", "DT3 Professional")], "price-ascending"),
  c("light-duty-dump-trailer-inventory", "Light Duty Dump Trailer Inventory", [tag("DT1 Light Duty")]),
  c("contractor-dump-trailer-inventory", "Contractor Dump Trailer Inventory", [tag("DT2 Contractor")]),
  c("professional-dump-trailer-inventory", "Professional Dump Trailer Inventory", [tag("DT3 Professional")]),
  c("heavy-duty-dump-trailer-inventory", "Heavy Duty Dump Trailer Inventory", [tag("DT4 Heavy Duty")]),
  c("clearance-trailers", "Clearance Trailers", [{ field: "clearance", in: ["true"] }]),

  // Lots (the footer's Inventory menu). Roll off bins are left out, as on the live store.
  c("alabama", "Alabama", [{ field: "location", in: ["Alabama"] }, notBins]),
  c("arizona", "Eloy, AZ", [{ field: "location", in: ["Eloy, AZ"] }, notBins], "created-ascending"),
  c("florida", "Ocala, FL", [{ field: "location", in: ["Ocala, FL"] }, notBins], "created-ascending"),
  c("princeton-tx", "Distribution Center", [{ field: "location", in: ["Distribution Center", "Princeton, TX"] }, notBins]),
];

/**
 * Sidebar filters in the live order. Pull type and location parameter names were checked
 * against the live store; the others follow the same `filter.p.m.custom.<metafield>` pattern.
 */
export const facets: FacetConfig[] = [
  { id: "type", label: "Trailer Type", param: "filter.p.m.custom.collection", field: "category" },
  { id: "pull", label: "Pull Type", param: "filter.p.m.custom.desc_pull_type", field: "pullType" },
  { id: "location", label: "Location", param: "filter.p.m.custom.location_data", field: "location" },
  { id: "brand", label: "Brand", param: "filter.p.m.custom.desc_brand", field: "brand" },
  { id: "model", label: "Model", param: "filter.p.m.custom.model", field: "model" },
  { id: "axles", label: "Axles", param: "filter.p.m.custom.desc_axles", field: "axles" },
  { id: "axle-capacity", label: "Axle Capacity", param: "filter.p.m.custom.desc_axle_capacity", field: "axleCapacity" },
  { id: "length", label: "Length", param: "filter.p.m.custom.desc_length", field: "lengthFt" },
  { id: "color", label: "Color", param: "filter.p.m.custom.desc_color", field: "color" },
  { id: "year", label: "Year", param: "filter.p.m.custom.year", field: "year" },
  { id: "ramp", label: "Ramp Type", param: "filter.p.m.custom.desc_ramp_type", field: "rampType" },
];

/**
 * Model listing filters, in live order. Parameter names follow the inventory filters'
 * metafields (custom.desc_*); only pull type is confirmed on the live model pages.
 */
export const modelFacets: ModelFacetConfig[] = [
  { id: "pull", label: "Pull Type", param: "filter.p.m.custom.desc_pull_type", field: "pullType" },
  { id: "trailer-type", label: "Trailer Type", param: "filter.p.m.custom.collection", field: { glance: "Trailer Type" } },
  { id: "brand", label: "Brand", param: "filter.p.m.custom.desc_brand", field: "brand" },
  { id: "model", label: "Model", param: "filter.p.m.custom.model", field: "model" },
  { id: "axle-capacity", label: "Axle Capacity", param: "filter.p.m.custom.desc_axle_capacity", field: { glance: "Axle Capacity" } },
  { id: "length", label: "Length", param: "filter.p.m.custom.desc_length", field: { glance: "Length" } },
  { id: "ramp-type", label: "Ramp Type", param: "filter.p.m.custom.desc_ramp_type", field: { glance: "Ramp Type" } },
];
