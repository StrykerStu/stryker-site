import type { DealerConfig } from "@/lib/dealers/types";
import type { DawnSettings } from "@/lib/theme/dawn";
import theme from "./theme.settings.json";
import layout from "./layout.json";
import glanceIcons from "./glance-icons.json";
import type { LayoutSettings } from "@/lib/theme/layout";
import { collections, facets, modelFacets } from "./collections";

/**
 * Trail Maxx dealer, west.trailerdealer.com (owner, 19 December 2026). Copied from dealers/default.
 * Shows Trail Maxx catalog models only. Live without a password and not indexable (SITE_INDEXABLE unset).
 * Still placeholders: business name, phone, logo, lots, colors. No inventory feed yet.
 * Quote form: a call button until PRO's form host allows this domain to embed its form (see leadForm below).
 */
const PHONE = "(555) 555-0100";

const trailMaxxWest: DealerConfig = {
  id: "trailmaxx-west",
  name: "Trailer Dealer West",
  domains: ["west.trailerdealer.com"],
  phone: PHONE,
  logo: { src: "/dealers/trailmaxx-west/logo.png", alt: "Trailer Dealer West", width: 505, height: 100, displayWidth: 220 },
  favicon: "/dealers/trailmaxx-west/favicon-32.png",
  lots: [],
  menus: {
    main: [
      { title: "Trail Maxx Trailers", url: "/collections/build-a-trailer" },
      { title: "Shop Inventory", url: "/collections/shop-trailers" },
    ],
    footer: [
      {
        heading: "Information",
        links: [
          { title: "Privacy Policy", url: "/policies/privacy-policy" },
          { title: "Terms of Service", url: "/policies/terms-of-service" },
        ],
      },
    ],
  },
  footerBlurb: "Trail Maxx trailers for sale, financing and delivery.",
  theme: theme as unknown as DawnSettings,
  layout: layout as unknown as LayoutSettings,
  glanceIcons: Object.fromEntries(Object.entries(glanceIcons).filter(([k]) => !k.startsWith("_"))),
  brandTokens: {
    "--color-text-muted": "#6b7280",
    "--color-footer-info": "#9ca3af",
    "--color-border-subtle": "#e5e7eb",
    "--badge-status-default": "#1d4ed8",
    "--badge-status-green": "#15803d",
    "--badge-status-blue": "#1d4ed8",
    "--badge-status-red": "#b91c1c",
    "--badge-custom": "#1d4ed8",
    "--badge-new": "#15803d",
    "--badge-pre-owned": "#c2410c",
    "--menu-hover": "#1d4ed8",
  },
  schemes: {
    page: "scheme-1",
    header: "scheme-4",
    footer: "scheme-4",
    card: "scheme-aa6e023f-c8d6-4ef0-a68a-aa9607ce3007",
    announcement: "scheme-4",
  },
  collections,
  facets,
  modelFacets,
  catalogBrands: ["Trail Maxx"],
  modelCollectionTitles: { "build-a-trailer": "Trail Maxx Trailers" },
  brands: [],
  hubBlocks: {
    brandsHeading: "Brands We Carry",
    brandsText: "",
    serviceBoxes: [],
    locationsHeading: "Locations",
  },
  home: {
    hero: {
      heading: "Trail Maxx Trailers",
      text: "Dump trailers, car haulers, deckovers and tilts. Straightforward prices, financing and delivery.",
      overlay: 0,
      poster: { src: "/dealers/trailmaxx-west/hero.jpg", width: 1920, height: 1080 },
      buttons: [{ label: "Browse Models", href: "/collections/build-a-trailer" }, { label: "Shop Inventory", href: "/collections/shop-trailers" }],
    },
    categories: {
      title: "Trailer Categories",
      handles: ["hotshot-deckover-trailers", "multi-car-haulers", "bumper-pull-dump-models", "gooseneck-dump-models", "deckover-tilt-trailers", "container-tilt-deckover-trailers", "low-profile-equipment-trailers", "dual-wheel-deckover-trailers"],
    },
    featuredHeading: "Featured Inventory",
    testimonials: { heading: "Testimonials", subheading: "", items: [] },
  },
  locationPage: {
    inventoryHeading: "Browse Inventory",
    service: { heading: "Trailer Service", text: "", listTitle: "", items: [], image: { src: "/dealers/trailmaxx-west/hero.jpg", width: 1920, height: 1080 } },
    financing: { heading: "Financing", text: "", button: { label: "Contact Us", href: "/" }, note: "", image: { src: "/dealers/trailmaxx-west/hero.jpg", width: 1920, height: 1080 } },
    lenders: [],
    reviews: { heading: "Customer Reviews", subheading: "" },
    visitHeading: "Visit Us",
    careers: { heading: "Careers", text: "", button: { label: "Contact Us", href: "/" } },
  },
  unitsPerPage: 12,
  // No form host yet: with origin empty the quote box is a call button. Leads must not go to Stryker's form host.
  // The PRO quote form does not load here yet: forms.strykertrailers.com must first allow this domain to embed it
  // (1.42). Until then, the call button (owner, 1.43). To switch the form back on, use:
  //   src: "https://forms.strykertrailers.com/forms/product-page?variant=stryker-product-page&source=trailmaxx_west_pdp",
  //   origin: "https://forms.strykertrailers.com", title: "Get Pricing — Quick Quote", refParam: "shopify_product_id"
  leadForm: { src: `tel:${"+15555550100"}`, origin: "", title: `Call for a Quote: ${PHONE}`, refParam: "ref" },
  productPage: {
    labels: {
      msrp: "MSRP:",
      savings: "Savings:",
      yourPrice: "Your Price:",
      closeoutPrice: "Closeout Price:",
      taxNote: "*Plus tax, title, license, and doc fees where applicable",
      packageNote: "Price before delivery, tax, tag and registration.",
      upgrades: "Upgrades:",
    },
    priceQualifyReserve: {
      heading: "Price. Qualify. Reserve.",
      steps: ["Request your quote", "See your out-the-door price", "Get your rate"],
      portalTitle: "Payment options",
      options: ["Financing", "Cash"],
    },
    lineSpecs: {
      breadcrumb: { before: "See more", link: "{brand} Trailers", href: "/collections/build-a-trailer", after: "for sale" },
      inventoryButton: "Shop Inventory",
      inventoryCarousel: { heading: "Shop Inventory", countOne: "1 unit available", countMany: "{n} units available", viewAll: "View all inventory" },
      expertsHeading: "Questions? Call us",
      phone: PHONE,
      phoneHref: "+15555550100",
      videoHeading: "Featured Video",
      banners: [],
    },
    buildV2: {
      heading: "Configure your trailer",
      intro: "Choose your deck length, color and options. Your price updates as you go, and your build is attached to your quote.",
      lengthHelp: "Every configuration includes all standard features.",
      colorHelp: "Swatches are approximate; ask to see a sample.",
      noColor: "No color picked yet",
      includedNote: "Highlighted options come with this build at no extra charge.",
      addNote: "Tick any others to add them.",
      optionsHeading: "Options",
      summaryEyebrow: "Your build",
      pickColor: "+ Pick a color",
      standardFeatures: "Standard features",
      optionsAdded: "Options added",
      noneYet: "None yet.",
      addInStep: "Add options in step {n}",
      finePrint: "Price before delivery, tax, tag and registration.",
      formReady: "Your build is attached. Fill in your details and send.",
      barButton: "Get my quote",
      palette: [["Black", "#000000"]],
    },
    reviews: { heading: "Testimonials", subheading: "", items: [] },
  },
  placeholder: "Trail Maxx dealer: placeholder name, phone, logo and lots.",
};

export default trailMaxxWest;
