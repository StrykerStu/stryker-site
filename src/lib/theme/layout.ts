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
}

const px = (n: unknown) => `${Number(n)}px`;

export function layoutCss(l: LayoutSettings): string {
  const { page, headings: h, collection: col, productGrid: g, productCard: c, header: hd, text } = l;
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
`;
}
