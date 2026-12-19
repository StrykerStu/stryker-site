import type { DealerConfig } from "@/lib/dealers/types";

/** A unit's shown brand: units recorded under a supplier name show the dealer's brand (Ascend → Stryker). */
export const brandLabel = (dealer: DealerConfig, brand?: string): string | undefined =>
  brand ? dealer.rollOff?.brandLabels?.[brand] ?? brand : undefined;
