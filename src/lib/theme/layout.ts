/**
 * Layout settings (dealers/<id>/layout.json): widths, spacing, columns and text sizes,
 * turned into CSS. Media queries cannot read CSS variables, so the rules are written out here.
 */
export interface LayoutSettings {
  page: { maxWidth: number; paddingDesktop: number; paddingMobile: number; desktopFrom: number };
  text: { letterSpacing: number };
  headings: { pageTitleDesktop: number; pageTitleMobile: number; mobileUpTo: number };
  header: {
    maxWidth: number; padding: number; paddingMobile: number; menuFrom: number;
    heightDesktop: number; heightTablet: number; tabletFrom: number; heightMobile: number;
    /** Logo width by smallest screen width it applies from. */
    logoWidths: Record<string, number>;
    logoMenuGap: number; menuFontSize: number; menuWeight: number; menuGap: number; arrowGap: number; arrowWidth: number;
    activeUnderline: boolean; dropdownWidth: number; dropdownItemHeight: number; dropdownFontSize: number;
    announcementFrom: number; announcementHeight: number; announcementTallFrom: number; announcementTallHeight: number;
    announcementBorder: string; announcementIndent: number; announcementIndentNarrow: number; announcementFontSize: number; announcementGap: number;
    breadcrumbSize: number; breadcrumbHeightDesktop: number; breadcrumbHeightMobile: number; mobilePhoneIcon: boolean;
  };
  collection: {
    sidebarFrom: number; sidebarWidth: number; sidebarGap: number;
    modelSort: string; modelFilters: string[]; filtersOpen: string[]; modelPriceFilter: boolean;
  };
  productGrid: {
    columnsWide: number; columnsWideFrom: number; columnsMedium: number; columnsMediumFrom: number;
    columnsNarrow: number; gapAcross: number; gapDown: number;
  };
  productCard: Record<string, string | number>;
  /** Model pages on the product-line-specs template. */
  productPage: ProductPageLayout;
}

export interface ProductPageLayout {
  contentMaxWidth: number; contentPadding: number; contentPaddingMobile: number;
  galleryMaxWidth: number; galleryGridFrom: number; galleryGapAcross: number; galleryGapDown: number;
  galleryRadius: number; galleryBorder: string; galleryGapBelow: number;
  photosButtonInset: number; photosButtonInsetMobile: number; photosButtonPadding: string; photosButtonPaddingMobile: string;
  photosButtonRadius: number; photosButtonSize: number; photosButtonSizeMobile: number;
  titleDesktop: number; titleLineDesktop: number; titleMobile: number; titleLineMobile: number; titleWeight: number; titleDesktopFrom: number; titleGapBelow: number;
  sidebarFrom: number; sidebarWidth: number; sidebarGap: number; sidebarPadding: number; sidebarBackground: string; sidebarShadow: string;
  inventoryButtonHeight: number; inventoryButtonRadius: number; inventoryButtonColor: string;
  expertsHeadingSize: number; expertsPhoneSize: number;
  glanceHeading: string; glance: string[]; /** Icon URL by glance label where the page's icon differs from the card's. */ glanceIconOverrides: Record<string, string>; glanceHeadingSize: number; glanceColumns: number; glanceColumnsFrom: number; glanceColumnsMobile: number;
  glanceGap: number; glanceIconSize: number; glanceIconGap: number; glanceLabelSize: number; glanceValueSize: number;
  colorSwatches: Record<string, string>;
  bannersGap: number; bannersFrom: number; bannerRadius: number; bannerBackground: string; bannerTitleSize: number; bannerTextSize: number;
  bandBackground: string; bandPadding: number; bandPaddingMobile: number; bandPaddingFrom: number; /** The band is white on phones (live page). */ bandWhiteUpTo: number;
  featuresHeading: string; featuresHeadingSize: number; featuresHeadingSizeMobile: number;
  featureColumnsWide: number; featureColumnsWideFrom: number; featureColumnsMedium: number; featureColumnsMediumFrom: number;
  featureGapDown: number; featureGapAcross: number; featureRadius: number; featureShadow: string;
  featurePadding: number; featureTitleSize: number; featureTitleLine: number; featureTitleUppercase: boolean; featureTextSize: number; featureTextLine: number;
  detailsHeadingSize: number; detailsUnderline: string; detailsGapAbove: number; detailsBoxPadding: number; detailsTextSize: number; detailsTextLine: number;
  specColumns: number; specColumnsBuildWideFrom: number; specColumnsBuildMedium: number; specColumnsFrom: number; specGap: number;
  specOptionsBackground: string; specOptionsPadding: number; specOptionsRadius: number;
  inventoryHeadingSize: number; inventoryHeadingSizeMobile: number; inventoryPaddingTop: number; inventoryPaddingBottom: number;
  inventoryGap: number; inventoryGapMobile: number; inventoryPerView: number; inventoryPerViewTablet: number; inventoryPhoneCard: number; inventoryMax: number; inventoryButtonSize: number;
  specBlockBackground: string; specBlockPadding: number; specBlockRadius: number; specBlockGapAbove: number; specBlockTitleSize: number; specBlockColumns: number; specBlockGap: number;
  /** Model handles on the v2 configurator (build-and-price-line in this shell). */
  buildV2: string[]; buildStickyTop: number; buildCardRadius: number; buildCardBorder: string; buildCardShadow: string;
  buildBarBackground: string; buildBarWidth: number; buildBarRadius: number;
  videoHeadingSize: number; videoMaxWidth: number; specGroupTitleSize: number; specRowSize: number; specLabelColor: string; specValueColor: string;
}

const px = (n: unknown) => `${Number(n)}px`;

export function layoutCss(l: LayoutSettings): string {
  const { page, headings: h, collection: col, productGrid: g, productCard: c, header: hd, text, productPage: pp } = l;
  const logoRules = Object.entries(hd.logoWidths).map(([from, w]) => [Number(from), w] as const).sort((a, b) => a[0] - b[0])
    .map(([from, w]) => from === 0 ? `.site-header__logo img { width: ${px(w)} !important; }` : `@media (min-width: ${from}px) { .site-header__logo img { width: ${px(w)} !important; } }`).join("\n");
  return `
body, h1, h2, h3, h4, .h1, .h2, .h3, .button { letter-spacing: ${px(text.letterSpacing)}; }

/* Header and announcement bar: their own width (Shopify header 1280 + padding). */
.announcement .page-width, .site-header .page-width { max-width: ${px(hd.maxWidth)}; padding: 0 ${px(hd.paddingMobile)}; }
@media (min-width: ${hd.menuFrom}px) { .announcement .page-width, .site-header .page-width { padding: 0 ${px(hd.padding)}; } }
.announcement { display: none; border-bottom: ${hd.announcementBorder}; }
@media (min-width: ${hd.announcementFrom}px) { .announcement { display: block; } }
.announcement__inner { min-height: ${px(hd.announcementHeight)}; justify-content: space-between; }
@media (min-width: ${hd.announcementTallFrom}px) { .announcement__inner { min-height: ${px(hd.announcementTallHeight)}; } }
.announcement__message { padding-left: ${px(hd.announcementIndentNarrow)}; font-size: ${px(hd.announcementFontSize)}; display: inline-flex; align-items: center; gap: 10px; }
.announcement__icon { display: none; width: 16px; height: 16px; }
@media (min-width: 1025px) { .announcement__message { padding-left: 0; } .announcement__icon { display: block; } }
.announcement__menu { display: flex; gap: ${px(hd.announcementGap)}; font-size: ${px(hd.announcementFontSize)}; }

.site-header { border-bottom: 0; }
.site-header__inner { min-height: ${px(hd.heightMobile)}; gap: 0; }
@media (min-width: ${hd.tabletFrom}px) { .site-header__inner { min-height: ${px(hd.heightTablet)}; } }
@media (min-width: ${hd.menuFrom}px) { .site-header__inner { min-height: ${px(hd.heightDesktop)}; } }
${logoRules}
.site-header__logo img { max-width: none; height: auto !important; }
@media (min-width: ${hd.menuFrom}px) { .site-header__logo { margin-right: 0; } .site-header__icons { margin-left: auto; } }
.site-header__menu > ul { gap: ${px(hd.menuGap)}; margin-left: ${px(hd.logoMenuGap)}; }
.site-header__menu-item { padding: 0; display: inline-flex; align-items: center; gap: ${px(hd.arrowGap)}; min-height: ${px(hd.heightDesktop)};
  font-size: ${px(hd.menuFontSize)}; font-weight: ${hd.menuWeight}; line-height: 25px; }
.dropdown summary::after { content: none; }
.menu-arrow { width: ${px(hd.arrowWidth)}; height: auto; transition: transform 0.15s; }
.dropdown[open] .menu-arrow { transform: rotate(180deg); }
${hd.activeUnderline ? `.site-header__menu-item[aria-current="true"] .menu-label { text-decoration: underline; text-underline-offset: 3px; }` : ""}
.dropdown__list { min-width: ${px(hd.dropdownWidth)}; top: calc(100% - 14px); }
.dropdown__list a { display: flex; align-items: center; min-height: ${px(hd.dropdownItemHeight)}; padding: 0 2rem; font-size: ${px(hd.dropdownFontSize)}; }

.breadcrumb { font-size: ${px(hd.breadcrumbSize)}; min-height: ${px(hd.breadcrumbHeightMobile)}; padding: 0; }
@media (min-width: ${hd.tabletFrom}px) { .breadcrumb { min-height: ${px(hd.breadcrumbHeightDesktop)}; } }
/* The live theme's ">" chevron between crumbs (the markup keeps a text arrow for screen-reader-free fallbacks). */
.breadcrumb > span[aria-hidden="true"] { font-size: 0; width: 7px; height: 12px; margin: 0 2px;
  background: currentColor; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 7 12'%3E%3Cpath d='M1 1l5 5-5 5' fill='none' stroke='black' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 7 12'%3E%3Cpath d='M1 1l5 5-5 5' fill='none' stroke='black' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / contain no-repeat; }

/* Phones: menu button left, logo centered, phone right. */
@media (max-width: ${hd.menuFrom - 1}px) {
  .site-header__inner { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; }
  .site-header__logo { margin: 0; justify-self: center; }
  .site-header__icons { justify-self: end; }
  .site-header__drawer { justify-self: start; }
  .site-header__drawer summary { display: inline-flex; }
}
.site-header__phone { display: ${hd.mobilePhoneIcon ? "inline-flex" : "none"}; padding: 8px; color: inherit; }
@media (min-width: ${hd.menuFrom}px) { .site-header__phone { display: none; } }
.burger, .burger::before, .burger::after { width: 50px; height: 4px; }
.burger::before { top: -13px; } .burger::after { top: 13px; }
.site-header__drawer summary { min-height: 40px; align-items: center; }
.site-header__drawer summary { padding: 12px 8px 12px 0; }

:root {
  --page-width: ${px(page.maxWidth)};
  --card-border: ${px(c.borderWidth)} solid ${c.borderColor};
  --card-radius: ${px(c.radiusTop)} ${px(c.radiusTop)} ${px(c.radiusBottom)} ${px(c.radiusBottom)};
}
.page-width { max-width: ${px(page.maxWidth)}; padding: 0 ${px(page.paddingMobile)}; }
@media (min-width: ${page.desktopFrom}px) { .page-width { padding: 0 ${px(page.paddingDesktop)}; } }

.collection__title { font-size: ${px(h.pageTitleMobile)}; }
@media (min-width: ${h.mobileUpTo + 1}px) { .collection__title { font-size: ${px(h.pageTitleDesktop)}; } }

.collection__layout { grid-template-columns: minmax(0, 1fr); }
@media (min-width: ${col.sidebarFrom}px) {
  .collection__layout { grid-template-columns: ${px(col.sidebarWidth)} minmax(0, 1fr); gap: ${px(col.sidebarGap)}; }
  .facets__toggle { display: none; }
  .facets__form, .facets__form.is-open { display: block; margin-top: 0; }
}
@media (max-width: ${col.sidebarFrom - 1}px) {
  .collection__layout { grid-template-columns: minmax(0, 1fr); }
  .facets__toggle { display: inline-flex; }
  .facets__form { display: none; margin-top: 1.6rem; }
  .facets__form.is-open { display: block; }
}

.collection__results .unit-grid { grid-template-columns: repeat(${g.columnsNarrow}, minmax(0, 1fr)); gap: ${px(g.gapDown)} ${px(g.gapAcross)}; }
@media (min-width: ${g.columnsMediumFrom}px) { .collection__results .unit-grid { grid-template-columns: repeat(${g.columnsMedium}, minmax(0, 1fr)); } }
@media (min-width: ${g.columnsWideFrom}px) { .collection__results .unit-grid { grid-template-columns: repeat(${g.columnsWide}, minmax(0, 1fr)); } }

.model-card { border: var(--card-border); border-radius: var(--card-radius); box-shadow: ${c.shadow}; overflow: hidden; }
.model-card .unit-card__media { aspect-ratio: ${c.imageRatio}; }
.model-card .unit-card__media img { border-radius: 0; }
.model-card .unit-card__body { padding: ${px(c.paddingTop)} ${px(c.paddingSides)} 0; }
.model-card .unit-card__brand { margin: 0; font-size: ${px(c.brandSize)}; line-height: 1.5; color: ${c.brandColor}; }
.model-card .unit-card__title { font-size: ${px(c.titleSize)}; font-weight: ${c.titleWeight}; line-height: ${px(c.titleLineHeight)}; margin: 0; letter-spacing: 0; }
.model-card .unit-card__glances { margin: ${px(c.specsGapAbove)} 0 0; padding: 0; row-gap: ${px(c.specRowGap)}; }
.model-card .glance { column-gap: ${px(c.specIconGap)}; }
.model-card .glance__icon { width: ${px(c.specIconSize)}; height: ${px(c.specIconSize)}; object-fit: contain; }
.model-card .glance dt { font-size: ${px(c.specLabelSize)}; line-height: 14px; color: rgb(var(--color-foreground)); }
.model-card .glance dd { font-size: ${px(c.specValueSize)}; font-weight: ${c.specValueWeight}; line-height: 1.2; }
.model-card .unit-card__footer { padding: ${px(c.priceGapAbove)} ${px(c.paddingSides)} ${px(c.paddingBottom)}; }
.model-card .model-card__price { font-size: ${px(c.priceSize)}; line-height: 22px; }
.model-card .unit-card__cta {
  margin-top: ${px(c.buttonGapAbove)}; min-height: ${px(c.buttonHeight)}; padding: 0 12px;
  display: flex; align-items: center; justify-content: center;
  font-size: ${px(c.buttonFontSize)}; font-weight: ${c.buttonWeight}; border-radius: ${px(c.buttonRadius)}; letter-spacing: ${px(c.buttonLetterSpacing)};
}
${productLineSpecsCss(pp)}
`;
}

/** The product-line-specs model page (components/product/ProductLineSpecs.tsx). */
function productLineSpecsCss(p: ProductPageLayout): string {
  const mob = (n: number) => `@media (max-width: ${n - 1}px)`;
  const up = (n: number) => `@media (min-width: ${n}px)`;
  return `
.pls__width { width: 100%; max-width: ${px(p.contentMaxWidth)}; margin: 0 auto; padding: 0 ${px(p.contentPaddingMobile)}; }
${up(1025)} { .pls__width { padding: 0 ${px(p.contentPadding)}; } }
.pls__head { display: flex; flex-direction: column; }
.pls__crumbs { color: #707070; }
.pls__title { margin: 0 0 ${px(p.titleGapBelow)}; font-size: ${px(p.titleMobile)}; line-height: ${px(p.titleLineMobile)}; font-weight: ${p.titleWeight}; }
${up(p.titleDesktopFrom)} { .pls__title { font-size: ${px(p.titleDesktop)}; line-height: ${px(p.titleLineDesktop)}; } }

.pls__gallery { width: 100%; max-width: ${px(p.galleryMaxWidth)}; margin: 0 auto ${px(p.galleryGapBelow)}; }
.pls .gallery button { border-radius: ${px(p.galleryRadius)}; border: ${p.galleryBorder} !important; background: #fff; }
.pls .gallery__count { left: ${px(p.photosButtonInsetMobile)}; bottom: ${px(p.photosButtonInsetMobile)}; padding: ${p.photosButtonPaddingMobile};
  border-radius: ${px(p.photosButtonRadius)}; font-size: ${px(p.photosButtonSizeMobile)}; line-height: 1.8; }
${mob(p.galleryGridFrom)} {
  .pls__gallery { order: -1; }
  .pls__home { display: none; }
  .pls .gallery button { border: 0 !important; border-radius: 0; }
}
${up(p.galleryGridFrom)} {
  .pls__gallery { padding: 0 ${px(p.contentPaddingMobile)}; }
  .pls .gallery--4 { grid-template-columns: minmax(0, 2.045fr) minmax(0, 1fr) minmax(0, 1fr); column-gap: ${px(p.galleryGapAcross)}; row-gap: ${px(p.galleryGapDown)}; }
  .pls .gallery__count { left: ${px(p.photosButtonInset)}; bottom: ${px(p.photosButtonInset)}; padding: ${p.photosButtonPadding}; font-size: ${px(p.photosButtonSize)}; }
}
${up(1025)} { .pls__gallery { padding: 0 ${px(p.contentPadding)}; } }

.pls__main { display: grid; grid-template-columns: minmax(0, 1fr); gap: ${px(p.glanceGap)}; }
${up(p.sidebarFrom)} { .pls__main { grid-template-columns: minmax(0, 1fr) ${px(p.sidebarWidth)}; column-gap: ${px(p.sidebarGap)}; align-items: start; } }
.pls__glance-title { margin: 0 0 20px; font-size: ${px(p.glanceHeadingSize)}; line-height: 1; font-weight: 800; text-align: center; }
${mob(p.galleryGridFrom)} { .pls__glance-title { display: none; } }
.pls__glance-items { display: grid; grid-template-columns: repeat(${p.glanceColumnsMobile}, minmax(0, 1fr)); gap: ${px(p.glanceGap)}; margin: 0; }
${up(p.glanceColumnsFrom)} { .pls__glance-items { grid-template-columns: repeat(${p.glanceColumns}, minmax(0, 1fr)); } }
.pls__glance-item { display: flex; align-items: flex-start; gap: ${px(p.glanceIconGap)}; }
.pls__glance-item img, .pls__glance-blank { width: ${px(p.glanceIconSize)}; height: ${px(p.glanceIconSize)}; object-fit: contain; flex: none; }
.pls__glance-item dt { font-size: ${px(p.glanceLabelSize)}; line-height: 20px; font-weight: 600; }
.pls__glance-item dd { margin: 2px 0 0; font-size: ${px(p.glanceValueSize)}; line-height: 1.56; color: #000; }
.pls__colors { display: flex; gap: 8px; margin: 0; padding: 32px 0 16px; }
${mob(p.galleryGridFrom)} { .pls__colors { flex-direction: column; padding-top: 16px; } }
.pls__colors dt { font-size: 12px; line-height: 16px; font-weight: 600; text-transform: uppercase; padding-top: 8px; }
.pls__colors dd { margin: 0; display: flex; flex-wrap: wrap; gap: 10px; }
.pls__swatch { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; }
.pls__swatch-box { display: block; padding: 3px; border: 1px solid #cccccc; border-radius: 4px; }
.pls__swatch-box span { display: block; width: 63px; height: 36px; border-radius: 2px; }
.pls__swatch strong { font-size: 12px; line-height: 16px; font-weight: 600; color: #acacac; }

.pls__side { background: ${p.sidebarBackground}; box-shadow: ${p.sidebarShadow}; padding: ${px(p.sidebarPadding)}; display: flex; flex-direction: column; gap: 15px; margin-top: 16px; }
${up(p.sidebarFrom)} { .pls__side { margin-top: 0; } }
.pls__side .lead-form { min-height: 452px; margin-top: 15px; }
.pls__inventory { display: flex; align-items: center; justify-content: center; min-height: ${px(p.inventoryButtonHeight)}; border-radius: ${px(p.inventoryButtonRadius)};
  background: ${p.inventoryButtonColor}; color: #fff; font-size: 16px; font-weight: 600; text-decoration: none; }
.pls__inventory:hover { filter: brightness(0.92); }
.pls__experts { text-align: center; padding-top: 5px; }
.pls__experts h2 { margin: 0 0 8px; font-size: ${px(p.expertsHeadingSize)}; line-height: 28px; font-weight: 800; }
.pls__experts a { display: inline-flex; align-items: center; gap: 12px; font-size: ${px(p.expertsPhoneSize)}; font-weight: 700; color: #000; text-decoration: none; }

.pls__banners { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; margin: 16px 0 32px; }
${up(p.bannersFrom)} { .pls__banners { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: ${px(p.bannersGap)}; } }
.pls__banner { position: relative; display: flex; gap: 16px; align-items: flex-start; min-height: 126px; padding: 10px 16px; border-radius: ${px(p.bannerRadius)};
  background-color: ${p.bannerBackground}; background-repeat: no-repeat; background-position: 0 100%; color: #fff; overflow: hidden; }
${up(p.bannersFrom)} { .pls__banner { padding: 20px 16px; min-height: 162px; } }
.pls__banner-icon { flex: none; width: 50px; height: auto; margin-top: 28px; }
${up(p.bannersFrom)} { .pls__banner { gap: 32px; } .pls__banner-icon { width: 64px; margin-top: 11px; } }
.pls__banner-text { position: relative; z-index: 1; }
.pls__banner h2 { margin: 0 0 8px; font-size: 21px; line-height: 1.45; font-weight: 800; color: #fff; }
${up(p.bannersFrom)} { .pls__banner h2 { margin-bottom: 12px; font-size: ${px(p.bannerTitleSize)}; } }
.pls__banner p { margin: 0 0 10px; font-size: ${px(p.bannerTextSize)}; line-height: 1.8; }
.pls__banner-button { display: inline-flex; align-items: center; min-height: 47px; padding: 0 30px; border-radius: 9px; background: #D51901; color: #fff;
  font-size: 14px; font-weight: 800; text-decoration: none; white-space: nowrap; }
${up(p.bannersFrom)} { .pls__banner-button { font-size: 18px; } }
.pls__banner-art { position: absolute; right: 0; bottom: 0; width: 143px; height: auto; }

.pls__band { background: ${p.bandBackground}; padding: ${px(p.bandPaddingMobile)} 0 0; }
${up(p.bandPaddingFrom)} { .pls__band { padding: ${px(p.bandPadding)} 0; } }
@media (max-width: ${p.bandWhiteUpTo}px) { .pls__band { background: #fff; } }
.pls__features-title { margin: 0 0 32px; font-size: ${px(p.featuresHeadingSizeMobile)}; line-height: 34px; font-weight: 800; }
${up(p.galleryGridFrom)} { .pls__features-title { font-size: ${px(p.featuresHeadingSize)}; } }
.pls__features { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: ${px(p.featureGapDown)} ${px(p.featureGapAcross)}; }
${up(p.featureColumnsMediumFrom)} { .pls__features { grid-template-columns: repeat(${p.featureColumnsMedium}, minmax(0, 1fr)); } }
${up(p.featureColumnsWideFrom)} { .pls__features { grid-template-columns: repeat(${p.featureColumnsWide}, minmax(0, 1fr)); } }
.feature-card { background: #fff; border-radius: ${px(p.featureRadius)}; box-shadow: ${p.featureShadow}; overflow: hidden; }
.feature-card__media { aspect-ratio: 4 / 3; display: flex; align-items: center; justify-content: center; background: #fff; }
.feature-card__media img { width: 100%; height: 100%; object-fit: contain; }
.feature-card__media img.feature-card__logo { width: 60%; height: auto; }
.feature-card__brand { font-size: 24px; font-weight: 800; opacity: 0.5; }
.feature-card__body { padding: ${px(p.featurePadding)}; }
.feature-card__body h3 { margin: 0 0 16px; font-size: ${px(p.featureTitleSize)}; line-height: ${px(p.featureTitleLine)}; font-weight: 800;${p.featureTitleUppercase ? " text-transform: uppercase;" : ""} }
.feature-card__body p { margin: 0; font-size: ${px(p.featureTextSize)}; line-height: ${px(p.featureTextLine)}; }

.pls__details { margin-top: ${px(p.detailsGapAbove)}; }
.pls__details-title { display: inline-block; margin: 0 0 16px; font-size: ${px(p.detailsHeadingSize)}; line-height: 1.475; font-weight: 700; text-transform: uppercase; border-bottom: ${p.detailsUnderline}; }
.pls__details-box { background: #fff; padding: ${px(p.detailsBoxPadding)}; }
.pls__details-text { margin: 0 0 20px; font-size: ${px(p.detailsTextSize)}; line-height: ${px(p.detailsTextLine)}; }
.pls__specs { column-gap: ${px(p.specGap)}; }
${up(p.specColumnsFrom)} { .pls__specs { column-count: ${p.specColumns}; } .pls--build .pls__specs { column-count: ${p.specColumnsBuildMedium}; } }
${up(p.specColumnsBuildWideFrom)} { .pls--build .pls__specs { column-count: ${p.specColumns}; } }
.pls__spec-group { margin-bottom: 15px; break-inside: avoid; }
.pls__spec-group--options dl { background: ${p.specOptionsBackground}; padding: ${px(p.specOptionsPadding)}; border-radius: ${px(p.specOptionsRadius)}; }
.pls__spec-group h3 { margin: 0 0 8px; font-size: ${px(p.specGroupTitleSize)}; font-weight: 800; text-transform: uppercase; }
.inv-carousel { padding-top: ${px(p.inventoryPaddingTop)}; padding-bottom: ${px(p.inventoryPaddingBottom)}; }
.inv-carousel__head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; margin-bottom: 20px; }
.inv-carousel__heading { margin: 0; font-size: ${px(p.inventoryHeadingSizeMobile)}; line-height: 1.1; font-weight: 800; }
.inv-carousel__count { margin: 4px 0 0; font-size: 14px; color: #6b7288; }
.inv-carousel__tools { display: flex; align-items: center; gap: 8px; }
.inv-carousel__all { margin-right: 4px; font-size: 14px; font-weight: 700; color: #d51901; text-decoration: none; white-space: nowrap; }
.inv-carousel__all:hover { text-decoration: underline; }
.inv-carousel__btn { display: none; width: ${px(p.inventoryButtonSize)}; height: ${px(p.inventoryButtonSize)}; border-radius: 50%; border: 1px solid #e4e6eb; background: #fff; color: #00040c; cursor: pointer; align-items: center; justify-content: center; padding: 0; }
.inv-carousel__btn svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.inv-carousel__btn:disabled { color: #b8bcc6; cursor: default; }
.inv-carousel__track { list-style: none; margin: 0; padding: 2px 2px 12px; display: grid; grid-auto-flow: column; gap: ${px(p.inventoryGapMobile)};
  grid-auto-columns: ${p.inventoryPhoneCard}%; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.inv-carousel__track::-webkit-scrollbar { display: none; }
.inv-carousel__slide { display: flex; scroll-snap-align: start; min-width: 0; }
.inv-carousel__slide > * { width: 100%; }
${up(750)} {
  .inv-carousel__heading { font-size: ${px(p.inventoryHeadingSize)}; }
  .inv-carousel__btn { display: inline-flex; }
  .inv-carousel__track { gap: ${px(p.inventoryGap)}; grid-auto-columns: calc((100% - ${p.inventoryPerViewTablet - 1} * ${px(p.inventoryGap)}) / ${p.inventoryPerViewTablet}); }
}
${up(990)} { .inv-carousel__track { grid-auto-columns: calc((100% - ${p.inventoryPerView - 1} * ${px(p.inventoryGap)}) / ${p.inventoryPerView}); } }
.pls__spec-block { margin-top: ${px(p.specBlockGapAbove)}; padding: ${px(p.specBlockPadding)}; background: ${p.specBlockBackground}; border-radius: ${px(p.specBlockRadius)}; }
.pls__spec-block > h3 { margin: 0 0 10px; font-size: ${px(p.specBlockTitleSize)}; font-weight: 800; text-transform: uppercase; }
.pls__spec-block .pls__specs { column-gap: ${px(p.specBlockGap)}; }
${up(p.specColumnsFrom)} { .pls__spec-block .pls__specs, .pls--build .pls__spec-block .pls__specs { column-count: ${p.specBlockColumns}; } }
.pls__spec-group dl { margin: 0; display: flex; flex-direction: column; gap: 8px; }
.pls__spec-group dl > div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; font-size: ${px(p.specRowSize)}; line-height: 16px; font-weight: 600; }
.pls__spec-group dt { padding-left: 8px; color: ${p.specLabelColor}; text-transform: uppercase; }
.pls__spec-group dt::after { content: ":"; }
.pls__spec-group dd { margin: 0; color: ${p.specValueColor}; display: flex; flex-direction: column; }
.pls__video { margin-bottom: 32px; }
.pls__video h2 { margin: 0 0 32px; font-size: ${px(p.featuresHeadingSizeMobile)}; line-height: 34px; font-weight: 800; }
${up(p.galleryGridFrom)} { .pls__video h2 { font-size: ${px(p.videoHeadingSize)}; } }
.pls__video-frame { max-width: ${px(p.videoMaxWidth)}; aspect-ratio: 16 / 9; }
.pls__video-frame iframe { width: 100%; height: 100%; border: 0; display: block; }

/* build-and-price-line in this shell: configurator beside a sticky summary and quote card. */
.pls__build { padding-bottom: 49px; }
.pls__build .bp { margin-top: 0; gap: 16px; }
${up(p.sidebarFrom)} {
  .pls__build .bp { grid-template-columns: minmax(0, 1fr) ${px(p.sidebarWidth)}; column-gap: ${px(p.sidebarGap)}; align-items: start; }
  .pls__build .bp__aside { position: sticky; top: var(--bp-sticky-top, ${px(p.buildStickyTop)}); max-height: none; overflow: visible; }
}
.pls__build .bp-sum2, .pls__build .bp-quote { border: ${p.buildCardBorder}; border-radius: ${px(p.buildCardRadius)}; box-shadow: ${p.buildCardShadow}; overflow: hidden; }
.pls__build .bp-quote { background: ${p.sidebarBackground}; padding: 20px; }
.pls__build .bp-quote .lead-form { min-height: 452px; }
@media (max-width: 749px) { .bp--v2 .bp-opt.is-incl .bp-opt__main { padding: 9px 4px; } }
.bp-bar--v2 { background: ${p.buildBarBackground}; }
${up(750)} { .bp-bar.bp-bar--v2 { width: min(${px(p.buildBarWidth)}, calc(100% - 32px)); border-radius: ${px(p.buildBarRadius)}; } }
`;
}
