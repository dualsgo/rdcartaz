import type { PosterType, CampaignMode, EnabledFormats } from './types';

/**
 * Fonte única de verdade para os formatos de impressão.
 * Substitui as constantes antes espalhadas em page.tsx / poster-form.tsx
 * (PER_PAGE, POSTER_ORIENTATION, SINGLE_DIMS, typeOptions e labels hardcoded).
 */
export type PosterFormat = {
  id: PosterType;
  /** Nome completo exibido em títulos e badges */
  label: string;
  /** Nome curto usado no seletor compacto */
  shortLabel: string;
  /** Legenda curta (ex: "4/folha") */
  caption: string;
  /** Descrição longa (tooltip / cabeçalho) */
  description: string;
  /** Quantidade de cartazes/etiquetas por folha A4 */
  perPage: number;
  orientation: 'portrait' | 'landscape';
  /** Dimensões do cartaz individual para o preview (px) */
  singleDims: { w: number; h: number };
  unit: { singular: string; plural: string };
  /** Formatos que não possuem "preço normal" (sempre oferta) */
  offerOnly: boolean;
  /** Formatos ocultos não aparecem no seletor */
  visible: boolean;
};

const CARTAZ = { singular: 'cartaz', plural: 'cartazes' };
const ETIQUETA = { singular: 'etiqueta', plural: 'etiquetas' };

export type CampaignKind = '50off' | 'friday' | null;

export function getCampaignKind(campaign?: string): CampaignKind {
  if (!campaign) return null;
  const upper = campaign.toUpperCase();
  if (upper === 'ESQUENTA_BLACK' || upper === '50_OFF') return '50off';
  if (upper === 'HAPPY_FRIDAY' || upper === 'BEST_FRIDAY') return 'friday';
  return null;
}

export function doesItemMatchCampaignMode(campaign: string | undefined, mode: CampaignMode = 'regular'): boolean {
  const kind = getCampaignKind(campaign);
  if (mode === 'friday') return kind === 'friday';
  if (mode === '50off') return kind === '50off';
  return kind === null;
}

export const CAMPAIGN_SHEET_LINKS = {
  friday: {
    label: 'Planilha Oficial Happy / Best Friday',
    url: 'https://docs.google.com/spreadsheets/d/1PG2uBH5cLNOAiDOYbqBV-BY5DmIVo4gxdRk3a2oTqhY/edit?usp=drivesdk',
  },
  '50off': {
    label: 'Planilha Oficial Campanha 50%',
    url: 'https://docs.google.com/spreadsheets/d/1DvpX4wbtVJMqIMu1IAAB1WQdWDLnb0ckGHMuZLFWq6E/edit?gid=1792452009#gid=1792452009',
  },
} as const;

export function getCampaignModeLabel(mode: CampaignMode = 'regular', campaignBrand?: 'rihappy' | 'pbkids'): string {
  if (mode === 'friday') return campaignBrand === 'pbkids' ? 'Best Friday' : 'Happy Friday';
  if (mode === '50off') return 'Campanha 50%';
  return 'Ofertas Regulares';
}

// A ordem de declaração define a ordem no seletor e os atalhos Alt+1..N
export const POSTER_FORMATS: Record<PosterType, PosterFormat> = {
  reliquias: {
    id: 'reliquias',
    label: 'Relíquias A4',
    shortLabel: 'A4',
    caption: '1/folha',
    description: 'Folha inteira · 1 cartaz por folha A4',
    perPage: 1,
    orientation: 'landscape',
    singleDims: { w: 514, h: 340 },
    unit: CARTAZ,
    offerOnly: true,
    visible: true,
  },
  // Modelo sazonal opcional (ativado em Configurações -> Modelos de Impressão)
  'black-friday': {
    id: 'black-friday',
    label: 'Happy Friday',
    shortLabel: 'Friday',
    caption: '4/folha',
    description: '4 cartazes A6 Vertical por folha A4',
    perPage: 4,
    orientation: 'portrait',
    singleDims: { w: 340, h: 514 }, // 9.0cm x 13.6cm
    unit: CARTAZ,
    offerOnly: true,
    visible: false,
  },
  'reliquias-a6': {
    id: 'reliquias-a6',
    label: 'Relíquias A6',
    shortLabel: 'A6',
    caption: '4/folha',
    description: '4 cartazes por folha A4',
    perPage: 4,
    orientation: 'landscape',
    singleDims: { w: 514, h: 340 },
    unit: CARTAZ,
    offerOnly: true,
    visible: true,
  },
  'etiqueta-oficial': {
    id: 'etiqueta-oficial',
    label: 'Gôndola',
    shortLabel: 'Gôndola',
    caption: '16/folha',
    description: '16 etiquetas por folha A4 (90×34mm)',
    perPage: 16,
    orientation: 'portrait',
    singleDims: { w: 340, h: 128 }, // 90mm x 34mm
    unit: ETIQUETA,
    offerOnly: false,
    visible: true,
  },
  vitrine: {
    id: 'vitrine',
    label: 'Vitrine',
    shortLabel: 'Vitrine',
    caption: '16/folha',
    description: '16 etiquetas por folha A4 (90×34mm)',
    perPage: 16,
    orientation: 'portrait',
    singleDims: { w: 340, h: 128 }, // 90mm x 34mm
    unit: ETIQUETA,
    offerOnly: false,
    visible: true,
  },
  // OCULTO - não exibir para usuários
  aereo: {
    id: 'aereo',
    label: 'Aéreo',
    shortLabel: 'Aéreo',
    caption: '2/folha',
    description: '2 cartazes por folha A4',
    perPage: 2,
    orientation: 'portrait',
    singleDims: { w: 660, h: 496 }, // 174mm x 131mm @ 96dpi (4 linhas de gôndola)
    unit: CARTAZ,
    offerOnly: false,
    visible: false,
  },
  // OCULTO - não exibir para usuários
  totem: {
    id: 'totem',
    label: 'Totem',
    shortLabel: 'Totem',
    caption: '1/folha',
    description: '1 cartaz por folha A4',
    perPage: 1,
    orientation: 'portrait',
    singleDims: { w: 794, h: 1123 }, // A4 @ 96dpi
    unit: CARTAZ,
    offerOnly: true,
    visible: false,
  },
};

export const VISIBLE_FORMATS: PosterFormat[] = Object.values(POSTER_FORMATS).filter(f => f.visible);

export function getVisibleFormats(
  enabledFormats?: EnabledFormats,
  campaignBrand?: 'rihappy' | 'pbkids',
): PosterFormat[] {
  const showPosters = enabledFormats?.posters !== false;
  const showFriday = enabledFormats?.friday === true;
  const showGondola = enabledFormats?.gondola === true;
  const showVitrine = enabledFormats?.vitrine === true;

  return Object.values(POSTER_FORMATS)
    .filter(f => {
      if (f.id === 'reliquias' || f.id === 'reliquias-a6') return showPosters;
      if (f.id === 'black-friday') return showFriday;
      if (f.id === 'etiqueta-oficial') return showGondola;
      if (f.id === 'vitrine') return showVitrine;
      return false;
    })
    .map(f => getPosterFormat(f.id, campaignBrand));
}

export function getPosterFormat(
  type: PosterType,
  campaignBrand?: 'rihappy' | 'pbkids',
): PosterFormat {
  const base = POSTER_FORMATS[type] ?? POSTER_FORMATS.reliquias;
  if (type === 'black-friday') {
    const isPbKids = campaignBrand === 'pbkids';
    return {
      ...base,
      label: isPbKids ? 'Best Friday' : 'Happy Friday',
      shortLabel: isPbKids ? 'Best Fri' : 'Happy Fri',
    };
  }
  return base;
}

export function isOfferOnlyFormat(type: PosterType): boolean {
  return getPosterFormat(type).offerOnly;
}

export function orientationLabel(type: PosterType): 'Paisagem' | 'Retrato' {
  return getPosterFormat(type).orientation === 'landscape' ? 'Paisagem' : 'Retrato';
}
