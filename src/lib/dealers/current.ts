import { headers } from "next/headers";
import { cache } from "react";
import { getDealerForHost } from "./registry";

/** The dealer for the current request. Cached per request. */
export const getDealer = cache(async () => {
  const h = await headers();
  return getDealerForHost(h.get("x-forwarded-host") ?? h.get("host"));
});
