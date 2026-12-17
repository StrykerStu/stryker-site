import type { DealerConfig } from "@/lib/dealers/types";
import type { DawnSettings } from "@/lib/theme/dawn";
import theme from "./theme.settings.json";

/**
 * Stryker Dealership Group: strykertrailers.com.
 *
 * Read-only from Shopify on 2026-12-17:
 * - theme settings, header and footer: live theme "v1.95 · Package photo on all cards" (MAIN)
 * - menus: main-menu, top-menu, footer, footer-more-info, manufacturers
 * - lots: metaobjects `locations_details` (only the four lots named in HANDOFF.md; see the note there)
 * - phone: metaobject `locations_details` / `website-phone`
 * - brandTokens: assets/thestyles.css and theme-custom.css (badge and text colors)
 */
const stryker: DealerConfig = {
  id: "stryker",
  name: "Stryker Dealership Group",
  domains: ["strykertrailers.com", "www.strykertrailers.com"],
  phone: "602-641-8777",
  logo: { src: "/dealers/stryker/logo-on-dark.png", alt: "Stryker Trailers", width: 502, height: 90, displayWidth: 300 },
  favicon: "/dealers/stryker/favicon-32.png",
  announcement: { text: "Call the Experts!  602-641-8777", href: "tel:+16026418777", background: "#00040c", color: "#ffffff" },
  topMenu: [
    { title: "Locations", url: "/pages/locations" },
    { title: "Customer Service", url: "/pages/customer-service" },
  ],
  lots: [
    {
      id: "piedmont-al", aliases: ["Alabama", "Piedmont, AL"], name: "Piedmont, Alabama", city: "Piedmont", state: "AL",
      address: "4971 AL-21, Piedmont, AL 36272", phone: "(602) 641-8777",
      hours: { weekdays: "7 am to 4 pm Central", weekend: "Appointment Only" },
    },
    {
      id: "princeton-tx", aliases: ["Distribution Center", "Princeton, TX"], name: "Distribution Center", city: "Princeton", state: "TX",
      phone: "(602) 641-8777", collection: "princeton-tx",
      hours: { weekdays: "Weekdays 9 AM–5:30 PM", weekend: "Saturday 9 AM–1 PM" },
    },
    {
      id: "ocala-fl", aliases: ["Ocala, FL", "Florida"], name: "Ocala, Florida", city: "Ocala", state: "FL",
      address: "5455 N US Hwy 441 Unit A, Ocala, FL 34475", phone: "(352) 559-8997",
      hours: { weekdays: "8 am to 5 pm Eastern", weekend: "Appointment Only" },
    },
    {
      id: "eloy-az", aliases: ["Eloy, AZ", "Arizona"], name: "Eloy, Arizona", city: "Eloy", state: "AZ",
      address: "226 S Sunshine Blvd, Eloy, AZ 85131", phone: "(602) 641-8777",
      hours: { weekdays: "Weekdays: 8:30 AM - 5:00 PM", weekend: "Sat: 9 AM - 1 PM | Sun: Closed" },
    },
  ],
  menus: {
    main: [
      {
        title: "Trailer Info", url: "/collections/build-a-trailer",
        links: [
          { title: "Container Tilt Trailers", url: "/collections/container-tilt-deckover-trailers" },
          { title: "Deckover Trailers", url: "/collections/deckover-trailers" },
          { title: "Equipment Trailers", url: "/collections/equipment-trailers-models" },
          { title: "Hotshot Trailers", url: "/collections/hotshot-deckover-trailers" },
          { title: "Multi Car Hauler", url: "/collections/multi-car-haulers" },
          { title: "Roll Off", url: "/collections/roll-off-builds" },
          { title: "Water Tank Trailers", url: "/collections/water-tank-trailer-models" },
        ],
      },
      {
        title: "Trailer Inventory", url: "/collections/shop-trailers",
        links: [
          { title: "Shop All", url: "/collections/shop-trailers" },
          { title: "Container Tilt Trailers", url: "/collections/container-tilt-deckover-trailers-inventory" },
          { title: "Dump Trailers", url: "/collections/dump-trailers" },
          { title: "Deckover Trailers", url: "/collections/deckover-trailers-inventory" },
          { title: "Equipment Trailers", url: "/collections/equipment-trailers-inventory" },
          { title: "Hotshot Deckover Trailers", url: "/collections/hotshot-deckover-trailers-inventory" },
          { title: "Multi Car Haulers", url: "/collections/multi-car-haulers-inventory" },
          { title: "Roll Off Bins", url: "/collections/roll-off-bins-inventory" },
          { title: "Roll Off Packages", url: "/collections/roll-off-packages/Roll-off-Trailer-Packages" },
          { title: "Single Car Trailers", url: "/collections/single-car-trailers" },
          { title: "Water Tank Trailers", url: "/collections/water-wagon-trailers-inventory" },
          { title: "Tilt Trailers", url: "/collections/tilt-trailers" },
          { title: "Utility & SXS", url: "/collections/utility-sxs-inventory" },
        ],
      },
      {
        title: "Truck Accessories", url: "/pages/truck",
        links: [
          { title: "Truck Caps", url: "/collections/truck-caps" },
          { title: "Tonneau Covers", url: "/collections/tonneau-covers" },
          { title: "Truck Beds", url: "/collections/truck-beds" },
        ],
      },
      { title: "Finance", url: "/pages/pre-approval" },
    ],
    footer: [
      {
        heading: "Inventory",
        links: [
          { title: "Alabama", url: "/pages/alabama" },
          { title: "Arizona", url: "/pages/arizona-trailers" },
          { title: "Florida", url: "/pages/florida" },
          { title: "Distribution Center", url: "/collections/princeton-tx" },
        ],
      },
      {
        heading: "More Info",
        links: [
          { title: "Quote History", url: "/pages/quotes-history" },
          { title: "Hotshot Trailers", url: "/collections/hotshot-deckover-trailers" },
          { title: "Customer Service", url: "/pages/customer-service" },
          { title: "Locations", url: "/pages/locations" },
          { title: "Privacy Policy", url: "/policies/privacy-policy" },
          { title: "Terms of Service", url: "/policies/terms-of-service" },
          { title: "Business Finance", url: "/pages/business-financing" },
          { title: "Personal Finance", url: "/pages/pre-approval" },
          { title: "De-Rate Request", url: "/pages/customer-service" },
          { title: "Return Policy", url: "/pages/return-policy" },
          { title: "Careers", url: "https://strykertrailers.com/a/careers/" },
          { title: "News", url: "/blogs/news" },
          { title: "Merch", url: "https://shop.strykertrailers.com/" },
          { title: "Parts Request", url: "/pages/parts-request" },
          { title: "Clearance Trailers", url: "/collections/clearance-trailers" },
        ],
      },
      {
        heading: "Manufacturers",
        links: [
          { title: "Stryker", url: "/collections/stryker-trailers" },
          { title: "Horizon", url: "/collections/horizon-trailers" },
          { title: "Buckeye", url: "/collections/buckeye-trailers" },
        ],
      },
    ],
  },
  footerBlurb:
    "At SDG we strive to meet the needs of trailer owners with professionalism, excellent customer service, and offering the best variety of trailers at reasonable prices!",
  theme: theme as unknown as DawnSettings,
  brandTokens: {
    "--color-text-muted": "#707070",
    "--color-footer-info": "#707070",
    "--color-border-subtle": "#ebeded",
    "--badge-status-default": "#0085ec",
    "--badge-status-green": "#28a745",
    "--badge-status-blue": "#007bff",
    "--badge-status-red": "#d51901",
    "--badge-custom": "#e01113",
    "--badge-new": "#3cdd3c",
    "--badge-pre-owned": "#ff8255",
    "--menu-hover": "#fa0000",
  },
  schemes: {
    page: "scheme-1",
    header: "scheme-4",
    footer: "scheme-4",
    card: "scheme-aa6e023f-c8d6-4ef0-a68a-aa9607ce3007",
    announcement: "scheme-4",
  },
  financing: undefined, // monthly payment comes per unit from PRO (desc_finance), not computed here
  leadRouting: { endpoint: "", source: "strykertrailers.com" }, // TODO: PRO lead endpoint
};

export default stryker;
