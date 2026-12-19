import type { ModelFacetConfig, FacetConfig, InventoryCollection } from "@/lib/dealers/types";

/**
 * Default starter: one "Shop Trailers" listing of every unit. A new dealer adds its own trailer-type listings here
 * (see dealers/stryker/collections.ts for the full set and the rule format).
 */
export const collections: InventoryCollection[] = [
  { handle: "shop-trailers", title: "Shop Trailers", match: "all", conditions: [], defaultSort: "price-descending" },
];

/** Inventory filters, in display order. A price filter is always added last. */
export const facets: FacetConfig[] = [
  { id: "type", label: "Trailer Type", param: "filter.p.m.custom.collection", field: "category" },
  { id: "pull", label: "Pull Type", param: "filter.p.m.custom.desc_pull_type", field: "pullType" },
  { id: "location", label: "Location", param: "filter.p.m.custom.location_data", field: "location" },
  { id: "brand", label: "Brand", param: "filter.p.m.custom.desc_brand", field: "brand" },
  { id: "model", label: "Model", param: "filter.p.m.custom.model", field: "model" },
  { id: "length", label: "Length", param: "filter.p.m.custom.desc_length", field: "lengthFt" },
  { id: "color", label: "Color", param: "filter.p.m.custom.desc_color", field: "color" },
  { id: "year", label: "Year", param: "filter.p.m.custom.year", field: "year" },
];

/** Model listing filters. */
export const modelFacets: ModelFacetConfig[] = [
  { id: "pull", label: "Pull Type", param: "filter.p.m.custom.desc_pull_type", field: "pullType" },
  { id: "brand", label: "Brand", param: "filter.p.m.custom.desc_brand", field: "brand" },
  { id: "model", label: "Model", param: "filter.p.m.custom.model", field: "model" },
  { id: "length", label: "Length", param: "filter.p.m.custom.desc_length", field: { glance: "Length" } },
];
