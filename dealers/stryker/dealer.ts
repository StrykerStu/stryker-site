import type { DealerConfig } from "@/lib/dealers/types";
import type { DawnSettings } from "@/lib/theme/dawn";
import theme from "./theme.settings.json";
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
      address: "4971 AL-21, Piedmont, AL 36272", phone: "(602) 641-8777", collection: "alabama", email: "Will@StrykerTrailers.com", page: "/pages/alabama",
      hours: { weekdays: "7 am to 4 pm Central", weekend: "Appointment Only" },
    },
    {
      id: "princeton-tx", aliases: ["Distribution Center", "Princeton, TX"], name: "Distribution Center", city: "Princeton", state: "TX",
      phone: "(602) 641-8777", collection: "princeton-tx", email: "Dean@strykertrailers.com", page: "/collections/princeton-tx",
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
  collections,
  facets,
  modelFacets,
  // Live metaobjects `brands_with_image` (logo and brand page).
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
        button: { label: "GET PRE-APPROVED", href: "/pages/financing" },
      },
      {
        title: "Customer Service", image: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/Customer-service-guy.jpg?v=1713467100", width: 800, height: 600 },
        phone: "(602) 641-8777", button: { label: "CONTACT US", href: "/pages/contact" },
      },
    ],
    locationsHeading: "Locations",
    locationsMap: { src: "https://cdn.shopify.com/s/files/1/0680/5150/1345/files/stryker-locations-map-2026-10.png?v=1794483532", width: 1140, height: 914, alt: "Map of Stryker Dealership Group locations" },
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
  productPage: {
    // templates/product.new-glance-inventory.json → product_form_block, glance_block
    labels: {
      msrp: "MSRP:",
      savings: "Savings:",
      yourPrice: "Your Price:",
      closeoutPrice: "Closeout Price:",
      taxNote: "*Plus tax, title, license, and doc fees where applicable",
      upgrades: "Upgrades:",
    },
    // snippets/price-qualify-reserve.liquid
    priceQualifyReserve: {
      heading: "Price. Qualify. Reserve. All online.",
      steps: ["Request your quote", "See your out-the-door price", "Get your rate instantly"],
      portalTitle: "Get your customized payment options in the portal",
      options: ["Personal financing", "Business financing", "Clicklease", "Rent to own", "Cash or wire"],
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
