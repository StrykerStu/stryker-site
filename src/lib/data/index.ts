/**
 * The one data layer every page reads through.
 * Today: sample JSON in data/sample/. Later: the StrykerPRO read API, same signatures.
 */
import type { DealerConfig, Lot } from "@/lib/dealers/types";
import type { Unit } from "./types";
import strykerUnits from "../../../data/sample/stryker/units.json";

const SAMPLE_UNITS: Record<string, Unit[]> = {
  stryker: strykerUnits as Unit[],
};

/** Units for listings: sold units are left out unless asked for. */
export async function getUnits(dealer: DealerConfig, opts: { includeSold?: boolean } = {}): Promise<Unit[]> {
  const all = SAMPLE_UNITS[dealer.id] ?? [];
  return opts.includeSold ? all : all.filter((u) => u.status !== "Sold");
}

export async function getUnit(dealer: DealerConfig, handle: string): Promise<Unit | undefined> {
  return (await getUnits(dealer, { includeSold: true })).find((u) => u.handle === handle);
}

/** Match a unit's `location` (e.g. "Alabama", "Eloy, AZ") to one of the dealer's lots. */
export function findLot(dealer: DealerConfig, location: string): Lot | undefined {
  const key = location.trim().toLowerCase();
  return dealer.lots.find(
    (l) => l.id === key || l.name.toLowerCase() === key || l.aliases?.some((a) => a.toLowerCase() === key),
  );
}

export type { Unit } from "./types";
