import type { DealerConfig } from "@/lib/dealers/types";
import type { DawnSettings } from "@/lib/theme/dawn";
import theme from "./theme.settings.json";
import layout from "./layout.json";
import glanceIcons from "./glance-icons.json";
import type { LayoutSettings } from "@/lib/theme/layout";
import { collections, facets, modelFacets } from "./collections";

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
  // new.strykertrailers.com is the preview until cut-over. Domains no dealer claims show the default starter.
  domains: ["strykertrailers.com", "www.strykertrailers.com", "new.strykertrailers.com"],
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
      address: "4971 AL-21, Piedmont, AL 36272", phone: "(602) 641-8777", collection: "alabama", email: "Will@StrykerTrailers.com", page: "/pages/alabama",
      hours: { weekdays: "7 am to 4 pm Central", weekend: "Appointment Only" },
    },
    {
      id: "princeton-tx", aliases: ["Distribution Center", "Princeton, TX"], name: "Distribution Center", city: "Princeton", state: "TX",
      phone: "(602) 641-8777", collection: "princeton-tx", email: "Dean@strykertrailers.com", page: "/pages/distribution-center",
      hours: { weekdays: "Weekdays 9 AM–5:30 PM", weekend: "Saturday 9 AM–1 PM" },
    },
    {
      id: "ocala-fl", aliases: ["Ocala, FL", "Florida"], name: "Ocala, Florida", city: "Ocala", state: "FL",
      address: "5455 N US Hwy 441 Unit A, Ocala, FL 34475", phone: "(352) 559-8997", collection: "florida", email: "Riley@StrykerTrailers.com", page: "/pages/florida",
      hours: { weekdays: "8 am to 5 pm Eastern", weekend: "Appointment Only" },
    },
    {
      id: "eloy-az", aliases: ["Eloy, AZ", "Arizona"], name: "Eloy, Arizona", city: "Eloy", state: "AZ",
      address: "226 S Sunshine Blvd, Eloy, AZ 85131", phone: "(602) 641-8777", collection: "arizona", email: "Kellen@strykertrailers.com", page: "/pages/arizona-trailers",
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
          { title: "Hotshot Trailers", url: "/collections/hotshot-deckover-trailers" },
          { title: "Customer Service", url: "/pages/customer-service" },
          { title: "Locations", url: "/pages/locations" },
          { title: "Privacy Policy", url: "/policies/privacy-policy" },
          { title: "Terms of Service", url: "/policies/terms-of-service" },
          { title: "Business Finance", url: "/pages/business-financing" },
          { title: "Personal Finance", url: "/pages/pre-approval" },
          { title: "De-Rate Request", url: "/pages/customer-service" },
          { title: "Return Policy", url: "/pages/return-policy" },
          { title: "Careers", url: "/pages/job-board" },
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
  layout: layout as unknown as LayoutSettings,
  glanceIcons: Object.fromEntries(Object.entries(glanceIcons).filter(([k]) => !k.startsWith("_"))),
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
  collections,
  facets,
  modelFacets,
  // Live metaobjects `brands_with_image` (logo and brand page).
  // Trail Maxx on this site: only these three, even as more Trail Maxx models go live (owner, 20 December 2026).
  brandModels: {
    "Trail Maxx": [
      "trail-maxx-gooseneck-hotshot-deckover-trailer",
      "trail-maxx-36-mesh-bumper-pull-multi-car-hauler",
      "trail-maxx-gooseneck-mesh-deck-multi-car-hauler",
    ],
  },
  brands: [
    { name: "Ascend", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/ascend-logo.svg?v=1746723621", width: 579, height: 432 }, href: "/pages/ascend" },
    { name: "Buckeye", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/idg_QDcnhC_logos.png?v=1746723706", width: 2118, height: 691 }, href: "/pages/buckeye" },
    { name: "Horizon", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/horizon_logo_dark.png?v=1737562440", width: 1920, height: 448 }, href: "/pages/horizon-trailers" },
    { name: "Lamar", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/logo-lamar.png?v=1737563138", width: 3186, height: 394 }, href: "/pages/lamar-trailers" },
    { name: "RawMaxx", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/idEVjtZhPb_logos.svg?v=1746722611", width: 280, height: 49 }, href: "/pages/rawmaxx" },
    { name: "Stryker", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/stryker-logo_alt_2x_4d3a87a4-1519-4f43-8963-8227e5d10ce8.png?v=1704798828", width: 286, height: 50 }, href: "/pages/stryker" },
    { name: "Qualitec", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/Qualitec.png?v=1737563138", width: 600, height: 300 }, href: "/pages/qualitec" },
    { name: "HD Trailers", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/hd_trailers.png?v=1746723907", width: 1244, height: 502 }, href: "/pages/hd-trailers" },
    { name: "Rock Solid Cargo", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/logo_42f630c3-282a-4619-8d7b-2a9173854ce6.png?v=1737562440", width: 979, height: 446 }, href: "/pages/rock-solid-cargo" },
    { name: "Sundowner", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/idodSbH3e4_logos.png?v=1746723810", width: 1000, height: 567 }, href: "/pages/sundowner" },
    { name: "Dura-Haul", logo: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/DuraHaul-logo-red-1024x287.png?v=1746724041", width: 1024, height: 287 }, href: "/pages/dura-haul" },
  ],
  // Live template `collection.bold-grid`: brand block, `multibox-with-image`, `collection-location-listing`.
  hubBlocks: {
    brandsHeading: "Brands We Carry",
    brandsText: "We proudly offer trailers from top manufacturers. Check out the brands we carry at Stryker Trailers!",
    serviceBoxes: [
      {
        title: "Delivery Available", image: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/Trailer-delivery-available.jpg?v=1713467099", width: 800, height: 600 },
        text: "If your schedule is demanding, we are happy to provide you with a quote on delivering your new trailer to your door!",
      },
      {
        title: "Get Financed Today!", image: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/financing-options.jpg?v=1713467099", width: 800, height: 600 },
        text: "Checkout our financing options available to increase your buying power today!",
        button: { label: "GET PRE-APPROVED", href: "/pages/pre-approval" },
      },
      {
        title: "Customer Service", image: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/Customer-service-guy.jpg?v=1713467100", width: 800, height: 600 },
        phone: "(602) 641-8777", button: { label: "CONTACT US", href: "/pages/customer-service" },
      },
    ],
    locationsHeading: "Locations",
    locationsMap: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/stryker-locations-map-2026-10.png?v=1794483532", width: 1140, height: 914, alt: "Map of Stryker Dealership Group locations" },
  },
  // Live `templates/index.json` (theme v1.95), read 2026-12-17.
  home: {
    hero: {
      heading: "GET FINANCED TODAY",
      text: "We carry the most popular brands and trailer types at the absolute best prices.",
      overlay: 40,
      poster: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/preview_images/7e42b48707f14092a1b2efeb3d2d2feb.thumbnail.0000000000.jpg?v=1729159243", width: 1920, height: 1080 },
      video: [
        { src: "https://cdn.shopify.com/videos/c/vp/7e42b48707f14092a1b2efeb3d2d2feb/7e42b48707f14092a1b2efeb3d2d2feb.SD-480p-1.0Mbps-36434757.mp4", width: 852 },
        { src: "https://cdn.shopify.com/videos/c/vp/7e42b48707f14092a1b2efeb3d2d2feb/7e42b48707f14092a1b2efeb3d2d2feb.HD-720p-2.1Mbps-36434757.mp4", width: 1280 },
        { src: "https://cdn.shopify.com/videos/c/vp/7e42b48707f14092a1b2efeb3d2d2feb/7e42b48707f14092a1b2efeb3d2d2feb.HD-1080p-3.3Mbps-36434757.mp4", width: 1920 },
      ],
      // Live has no buttons on the hero; these give its "Get financed" message somewhere to go.
      buttons: [
        { label: "Get Pre-Approved", href: "/pages/pre-approval" },
        { label: "Shop Inventory", href: "/collections/shop-trailers", secondary: true },
      ],
    },
    categories: {
      title: "TRAILER CATEGORIES",
      handles: ["roll-off-builds", "deckover-trailers", "hotshot-deckover-trailers", "tilt-deck-trailers", "multi-car-haulers", "heavy-duty-car-hauler"],
    },
    featuredHeading: "Featured Inventory",
    testimonials: {
      heading: "Testimonial",
      subheading: "See what our customers are saying!",
      reviewUrl: "https://www.google.com/search?q=Stryker+Trailers+Florida#lrd=0x88e62b5c2852f4bf:0x10718c70af7c0afa,1",
      reviewLabel: "Write A review",
      items: [
        { name: "Diane Sullivan", avatar: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/unnamed_3.png?v=1716440812", width: 75, height: 75 }, text: "Congratulations to my Hot Shot driver and owner of DC COASTAL LOGISTICS LLC. I am so proud of you Craig Pearce. ❤️ I highly recommend Glen from Stryker Trailers for your trailer needs. He’s very professional and answers all your questions with honesty. Which is hard to find these days. We couldn’t be more pleased." },
        { name: "Todd Chandler", avatar: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/unnamed_4.png?v=1716440815", width: 75, height: 75 }, text: "Glenn is awsome and the product is top quality. I went in and didn’t see exactly what I was looking for on the lot so He sat down with me and put it together right away. Three weeks later I had the best trailer I’ve found on the market. Built to my specks and couldn’t be happier. 18x7 and super sturdy.Great color selection as well." },
        { name: "Carlos Arturo Munoz Sandoval", avatar: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/unnamed_1.png?v=1716440479", width: 75, height: 75 }, text: "It was a great experience, my fortune was finding people who can help you in your process of growing up in this country. Mr. JOSÉ MILLET was an indispensable person for my purchase. I recommend him for his great advice and support. He has extensive knowledge and will help you buy the trailer you need. Thank you very much." },
        { name: "Jonathan Robinson", avatar: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/unnamed_7.png?v=1716446051", width: 75, height: 75 }, text: "Man Glen and his team is the best hands down. Him and his financial partner work so hard to get you the best options for YOU. Glenside a very down to earth person with the knowledge needed for this business.  I will recommend them to anyone and I will most certainly be coming back to purchase my next trailer from Glen." },
        { name: "corey elvine", avatar: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/unnamed_5.png?v=1716440917", width: 75, height: 75 }, text: "This was definitely a great experience.  Glen and Elizabeth were both patient,  and professional. The knowledge that they had about the trailer made it easy for me to make a great decision about my purchase. They walked me through the whole process. The gentleman that did the installation did a wonderful job." },
      ],
    },
  },
  // Live template `page.location-new` (theme v1.95), read 2026-12-17.
  locationPage: {
    inventoryHeading: "Browse Inventory",
    service: {
      heading: "Expert Trailer Service",
      text: "Our service department is fully equipped to handle all your trailer maintenance and repair needs. We prioritize safety and ensure your trailer remains in peak condition for every journey.",
      listTitle: "Our Services Include:",
      // Metaobjects `title_and_icon_section`, in the live order (title, descending).
      items: [
        { title: "Routine Maintenance", icon: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/Button_container.png?v=1745833287", width: 48, height: 49 } },
        { title: "Electrical System Repairs", icon: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/electrical_46230e75-3237-47c5-a470-6c8494596ec4.svg?v=1745911331", width: 48, height: 49 } },
        { title: "Custom Trailer Modifications", icon: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/trailer_60c52235-782c-4c08-8a5a-4f2c42274b44.svg?v=1745911201", width: 48, height: 49 } },
        { title: "Brake & Axle Repair", icon: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/breake_72b1f711-2145-4b1d-9890-ca22a9cbe207.svg?v=1745911353", width: 48, height: 49 } },
        { title: "And More!", icon: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/add-more.svg?v=1745911255", width: 48, height: 48 } },
      ],
      image: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/heavy-duty-equipment-gn_55f2732b-7a56-4f5f-b956-e270e93c689b.png?v=1764945499", width: 1600, height: 1200 },
    },
    financing: {
      heading: "Flexible Financing",
      text: "We offer competitive financing options tailored to your budget. Our finance experts work with you to find the best solutions, making it easier for you to drive away with confidence.",
      button: { label: "Get Pre-Approved", href: "/pages/pre-approval" },
      note: "We'll run a soft credit inquiry that has zero credit impact.",
      image: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/baa05f349057851108178cae3ae6b9c22c72da43.png?v=1745836822", width: 793, height: 595 },
    },
    lenders: [
      { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/505bf69e96d49d242a525a3412512d52f4750a34.png?v=1745837006", width: 250, height: 250 },
      { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/b667cd56d6b1a000e990de3030568b8e6b3296da.png?v=1745837021", width: 715, height: 140, name: "ClickLease" },
      { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/33aab5d16eb306a26fd4fe51c0770c04163b6f7a.png?v=1745837042", width: 2500, height: 1317, name: "Octane" },
      { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/synchrony-logo-rgb-pos.png?v=1705061198", width: 9423, height: 2008, name: "Synchrony" },
      { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/b0c691fc324c9350f6596d1038bc4801ca1021b8.png?v=1745837083", width: 640, height: 288, name: "Sheffield Financial" },
      { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/824640c5a42a31e2e90e71a2cd676eda69711ba4.png?v=1745837096", width: 411, height: 225, name: "Campus USA Credit Union" },
    ],
    reviews: { heading: "Customer Reviews", subheading: "See what our happy customers have to say about their experience at Stryker Dealership Group!" },
    visitHeading: "Visit Us Today",
    careers: {
      heading: "Careers at Stryker Dealership Group",
      text: "Join our dynamic team! At Stryker Dealership Group, we value talent, dedication, and a passion for excellence. We’re always looking for motivated individuals to contribute to our success in trailer sales, service, and customer care.",
      button: { label: "Careers", href: "/pages/job-board" },
    },
  },
  unitsPerPage: 12,
  financing: undefined, // monthly payment comes per unit from PRO (desc_finance), not computed here
  // Same form host and variant as live (snippets/new-glance-inventory.liquid); `source` marks leads from this site.
  leadForm: {
    src: "https://forms.strykertrailers.com/forms/product-page?variant=stryker-product-page&source=stryker_site_pdp",
    origin: "https://forms.strykertrailers.com",
    title: "Get Pricing — Quick Quote",
    refParam: "shopify_product_id",
  },
  // templates/product.inventory-rolloff.json (main section inv_* / bp_* settings); the extension is the live
  // "roll-off-bin-extension-2ft" product (public price).
  rollOff: {
    heading: "Build your roll off package",
    subheading: "This trailer is a real unit on our lot or on order. Add the matching bins at the same location, and your package goes with your quote.",
    binCategory: "Roll Off Bin",
    maxBins: 4,
    brandRules: { Ascend: ["Ascend"], Horizon: ["Horizon", "Ascend"], "Dura-Haul": ["Dura-Haul"] },
    brandLabels: { Ascend: "Stryker" },
    defaultUpgrade: { text: "Includes tarp kit", brands: ["Ascend", "Horizon"] },
    extension: { brands: ["Ascend"], title: "2' Roll Off Bin Extension", sku: "RO-EXT-2FT", price: 999, compareAtPrice: 1299 },
  },
  // The 50' Wedge listing held two models; the fifth wheel now has its own page (owner, 19 December 2026).
  movedVariants: [
    { from: "stryker-50-wedge-car-hauler", variants: ["54807663903009", "STR-WDG-50-5W-12K", "LPR5012K"], to: "stryker-50-fifth-wheel-low-profile-wedge" },
    // The Roll Off Package held both hitches; the bumper pull package has its own page (owner, 19 December 2026).
    { from: "stryker-gooseneck-roll-off-package", variants: ["53703722762529", "53703722795297", "STR-PKG-BP-14-7K", "STR-PKG-BP-16-7K"], to: "stryker-bumper-pull-roll-off-package" },
    { from: "stryker-gooseneck-roll-off-package", param: "hitch", variants: ["bumper", "bumper-pull", "bp"], to: "stryker-bumper-pull-roll-off-package" },
  ],
  productPage: {
    // templates/product.new-glance-inventory.json → product_form_block, glance_block
    labels: {
      msrp: "MSRP:",
      savings: "Savings:",
      yourPrice: "Your Price:",
      closeoutPrice: "Closeout Price:",
      taxNote: "*Plus tax, title, license, and doc fees where applicable",
      packageNote: "Price before delivery, tax, tag and registration. Delivery available, just ask in your quote.",
      upgrades: "Upgrades:",
    },
    // snippets/price-qualify-reserve.liquid
    priceQualifyReserve: {
      heading: "Price. Qualify. Reserve. All online.",
      steps: ["Request your quote", "See your out-the-door price", "Get your rate instantly"],
      portalTitle: "Get your customized payment options in the portal",
      options: ["Personal financing", "Business financing", "Clicklease", "Rent to own", "Cash or wire"],
    },
    // templates/product.product-line-specs.json: breadcrumb, quote box and banners
    lineSpecs: {
      // "See more <link> for sale"; the link goes to the brand's model page.
      breadcrumb: { before: "See more", link: "{brand} Trailers", href: "/collections/{brand}-trailers", after: "for sale" },
      inventoryButton: "Shop Inventory",
      inventoryCarousel: { heading: "Shop Inventory", countOne: "1 unit available", countMany: "{n} units available", viewAll: "View all inventory" },
      expertsHeading: "Experts Available",
      phone: "(602) 641-8777",
      phoneHref: "+16026418777",
      videoHeading: "Featured Video",
      banners: [
        {
          title: "Delivery Available",
          text: "If your schedule is demanding, we are happy to provide you with a quote on delivering your new trailer to your driveway.",
          icon: "/dealers/stryker/product/icon-delivery.svg",
          background: "/dealers/stryker/product/bg-delivery-truck.png",
          art: "/dealers/stryker/product/img-trailer.png",
        },
        {
          title: "Get Financed Today!",
          text: "Checkout our financing options available to increase your buying power today!",
          icon: "/dealers/stryker/product/icon-finance.svg",
          background: "/dealers/stryker/product/bg-delivery.png",
          button: { label: "GET PRE-APPROVED", href: "/pages/pre-approval" },
        },
      ],
    },
    // v2 configurator, as the live build-and-price-line template words it.
    buildV2: {
      heading: "Configure your trailer",
      intro: "Choose your deck length, color and options. Your price updates as you go, and your build is attached to your quote.",
      lengthHelp: "Every configuration includes all standard features. Pick the length and axles that fit your loads.",
      colorHelp: "Powder coat is included at no charge. Swatches are approximate; ask to see a sample.",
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
      finePrint: "Price before delivery, tax, tag and registration. Delivery available, just ask in your quote.",
      formReady: "Your build is attached. Fill in your details and send.",
      barButton: "Get my quote",
      palette: [
        ["Black", "#000000"], ["Gray", "#808080"], ["White", "#ffffff"], ["Light Grey", "#d3d3d3"], ["Red", "#e20000"],
        ["Blue", "#1d1dbb"], ["Lime Green", "#32cd32"], ["Green", "#008000"], ["Orange", "#ff5414"],
      ],
    },
    // carousel-review section on the same template
    reviews: {
      heading: "Testimonials",
      subheading: "See what our customers are saying!",
      items: [
        { name: "Diane Sullivan", text: "Congratulations to my Hot Shot driver and owner of DC COASTAL LOGISTICS LLC. I am so proud of you Craig Pearce. ❤️ I highly recommend Glen from Stryker Trailers for your trailer needs. He’s very professional and answers all your questions with honesty. Which is hard to find these days. We couldn’t be more pleased." },
        { name: "Todd Chandler", text: "Glenn is awsome and the product is top quality. I went in and didn’t see exactly what I was looking for on the lot so He sat down with me and put it together right away. Three weeks later I had the best trailer I’ve found on the market. Built to my specks and couldn’t be happier. 18x7 and super sturdy.Great color selection as well." },
        { name: "Carlos Arturo Munoz Sandoval", text: "It was a great experience, my fortune was finding people who can help you in your process of growing up in this country. Mr. JOSÉ MILLET was an indispensable person for my purchase. I recommend him for his great advice and support. He has extensive knowledge and will help you buy the trailer you need. Thank you very much." },
        { name: "Jonathan Robinson", text: "Man Glen and his team is the best hands down. Him and his financial partner work so hard to get you the best options for YOU. Glenside a very down to earth person with the knowledge needed for this business.  I will recommend them to anyone and I will most certainly be coming back to purchase my next trailer from Glen." },
        { name: "corey elvine", text: "This was definitely a great experience.  Glen and Elizabeth were both patient,  and professional. The knowledge that they had about the trailer made it easy for me to make a great decision about my purchase. They walked me through the whole process. The gentleman that did the installation did a wonderful job." },
      ],
    },
  },
};

export default stryker;
