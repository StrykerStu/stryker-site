/**
 * Layout settings (dealers/<id>/layout.json): widths, spacing, columns and text sizes,
 * turned into CSS. Media queries cannot read CSS variables, so the rules are written out here.
 */
export interface LayoutSettings {
  page: { maxWidth: number; paddingDesktop: number; paddingMobile: number; desktopFrom: number };
  headings: { pageTitleDesktop: number; pageTitleMobile: number; mobileUpTo: number };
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
  const { page, headings: h, collection: col, productGrid: g, productCard: c } = l;
  return `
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
