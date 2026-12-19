import type { DealerConfig } from "./types";
import stryker from "../../../dealers/stryker/dealer";
import defaultDealer from "../../../dealers/default/dealer";
import trailMaxxWest from "../../../dealers/trailmaxx-west/dealer";

const DEALERS: DealerConfig[] = [stryker, trailMaxxWest, defaultDealer];

/** A domain no dealer claims shows the clean default starter (DEALER_ID overrides it for local dev). */
const DEFAULT_DEALER = process.env.DEALER_ID ?? "default";

export function listDealers(): DealerConfig[] {
  return DEALERS;
}

/** Resolve the dealer from the request host; fall back to DEALER_ID (local dev, previews). */
export function getDealerForHost(host: string | null | undefined): DealerConfig {
  const bare = (host ?? "").toLowerCase().split(":")[0].replace(/^www\./, "");
  const byHost = DEALERS.find((d) =>
    d.domains.some((dom) => dom.replace(/^www\./, "") === bare),
  );
  if (byHost) return byHost;
  const fallback = DEALERS.find((d) => d.id === DEFAULT_DEALER);
  if (!fallback) throw new Error(`Unknown DEALER_ID "${DEFAULT_DEALER}"`);
  return fallback;
}
