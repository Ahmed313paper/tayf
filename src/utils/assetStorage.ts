import { createDefaultVectorData, sanitizeAndParseSvg } from '../engine/vector/shapes';
import {
  AssetLibraryCategory,
  AssetLibraryKind,
  ImageAdjustments,
  Language,
  Layer,
  LibraryAssetRecord,
} from '../types/tayf';

export const DRAWINGS_DB_NAME = 'tayf_custom_drawings';
export const DRAWINGS_STORE_NAME = 'drawings';
export const STICKERS_DB_NAME = 'tayf_custom_stickers';
export const STICKERS_STORE_NAME = 'stickers';
const ASSET_DB_VERSION = 1;

const DRAWING_EXT_RE = /\.svg$/i;
const STICKER_EXT_RE = /\.(svg|png|webp)$/i;

const DEFAULT_IMG_ADJUSTMENTS: ImageAdjustments = {
  brightness: 0,
  contrast: 0,
  exposure: 0,
  highlights: 0,
  shadows: 0,
  saturation: 0,
  warmth: 0,
  clarity: 0,
  blur: 0,
  grain: 0,
  vignette: 0,
  preset: 'none',
};

function encodeSvgDataUrl(markup: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(markup)}`;
}

export const BUILTIN_ASSET_EN_LABELS: Record<string, string> = {
  // Drawings — Geometric
  drv_octagram_star: 'Octagram Star',
  drv_crescent_geo: 'Geometric Crescent',
  drv_double_diamond: 'Double Diamond',
  drv_nested_hexagon: 'Nested Hexagon',
  // Drawings — Ornaments & Frames
  drv_arabesque_rosette: 'Arabesque Rosette',
  drv_ornate_frame: 'Ornate Corner Frame',
  drv_classic_flourish: 'Classic Divider Flourish',
  drv_arch_mihrab: 'Architectural Arch',
  // Stickers — Badges & Titles
  stk_exclusive_badge: 'Exclusive Gold Badge',
  stk_ribbon_banner: 'Flowing Title Ribbon',
  stk_quality_seal: 'Quality Seal Stamp',
  stk_promo_burst: 'Promo Burst Badge',
  // Stickers — Icons & Elements
  stk_creative_sparkles: 'Creative Sparkles',
  stk_royal_crown: 'Royal Crown Emblem',
  stk_solar_heart: 'Solar Heart',
  stk_dynamic_arrow: 'Dynamic Swoosh Arrow',
};

export function getLibraryAssetDisplayName(item: LibraryAssetRecord, lang: Language): string {
  if (lang === 'en') {
    return BUILTIN_ASSET_EN_LABELS[item.id] || item.name;
  }
  return item.name;
}

export const BUILTIN_DRAWINGS: LibraryAssetRecord[] = [
  {
    id: 'drv_octagram_star',
    library: 'drawing',
    category: 'geometric',
    name: 'نجمة طيف الثمانية',
    kind: 'svg',
    format: 'svg',
    width: 240,
    height: 240,
    createdAt: 1,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><polygon points="60,8 73,41 108,41 80,62 90,96 60,76 30,96 40,62 12,41 47,41" fill="#FFB800"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><polygon points="60,8 73,41 108,41 80,62 90,96 60,76 30,96 40,62 12,41 47,41" fill="#FFB800"/></svg>`,
    ),
  },
  {
    id: 'drv_crescent_geo',
    library: 'drawing',
    category: 'geometric',
    name: 'هلال هندسي متوازن',
    kind: 'svg',
    format: 'svg',
    width: 240,
    height: 240,
    createdAt: 2,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M74 16A44 44 0 1 0 104 86A34 34 0 1 1 74 16Z" fill="#FFB800"/><circle cx="88" cy="36" r="7" fill="#FFB800"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M74 16A44 44 0 1 0 104 86A34 34 0 1 1 74 16Z" fill="#FFB800"/><circle cx="88" cy="36" r="7" fill="#FFB800"/></svg>`,
    ),
  },
  {
    id: 'drv_double_diamond',
    library: 'drawing',
    category: 'geometric',
    name: 'معين مزدوج',
    kind: 'svg',
    format: 'svg',
    width: 240,
    height: 240,
    createdAt: 3,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><polygon points="60,10 110,60 60,110 10,60" fill="none" stroke="#FFB800" stroke-width="6"/><polygon points="60,28 92,60 60,92 28,60" fill="#FFB800"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><polygon points="60,10 110,60 60,110 10,60" fill="none" stroke="#FFB800" stroke-width="6"/><polygon points="60,28 92,60 60,92 28,60" fill="#FFB800"/></svg>`,
    ),
  },
  {
    id: 'drv_nested_hexagon',
    library: 'drawing',
    category: 'geometric',
    name: 'سداسي متداخل',
    kind: 'svg',
    format: 'svg',
    width: 240,
    height: 240,
    createdAt: 4,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><polygon points="60,10 103,35 103,85 60,110 17,85 17,35" fill="none" stroke="#FFB800" stroke-width="6" stroke-linejoin="round"/><polygon points="60,28 88,44 88,76 60,92 32,76 32,44" fill="none" stroke="#FFB800" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="60" r="10" fill="#FFB800"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><polygon points="60,10 103,35 103,85 60,110 17,85 17,35" fill="none" stroke="#FFB800" stroke-width="6" stroke-linejoin="round"/><polygon points="60,28 88,44 88,76 60,92 32,76 32,44" fill="none" stroke="#FFB800" stroke-width="4" stroke-linejoin="round"/><circle cx="60" cy="60" r="10" fill="#FFB800"/></svg>`,
    ),
  },
  {
    id: 'drv_arabesque_rosette',
    library: 'drawing',
    category: 'ornaments',
    name: 'زخرفة هندسية ثمانية',
    kind: 'svg',
    format: 'svg',
    width: 240,
    height: 240,
    createdAt: 5,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="22" y="22" width="76" height="76" fill="none" stroke="#FFB800" stroke-width="6"/><rect x="22" y="22" width="76" height="76" transform="rotate(45 60 60)" fill="none" stroke="#FFB800" stroke-width="6"/><circle cx="60" cy="60" r="15" fill="#FFB800"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="22" y="22" width="76" height="76" fill="none" stroke="#FFB800" stroke-width="6"/><rect x="22" y="22" width="76" height="76" transform="rotate(45 60 60)" fill="none" stroke="#FFB800" stroke-width="6"/><circle cx="60" cy="60" r="15" fill="#FFB800"/></svg>`,
    ),
  },
  {
    id: 'drv_ornate_frame',
    library: 'drawing',
    category: 'ornaments',
    name: 'إطار عربي أنيق',
    kind: 'svg',
    format: 'svg',
    width: 280,
    height: 240,
    createdAt: 6,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 120"><rect x="12" y="12" width="116" height="96" rx="14" fill="none" stroke="#FFB800" stroke-width="5"/><rect x="22" y="22" width="96" height="76" rx="8" fill="none" stroke="#FFB800" stroke-width="2.5"/><circle cx="12" cy="12" r="5" fill="#FFB800"/><circle cx="128" cy="12" r="5" fill="#FFB800"/><circle cx="12" cy="108" r="5" fill="#FFB800"/><circle cx="128" cy="108" r="5" fill="#FFB800"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 120"><rect x="12" y="12" width="116" height="96" rx="14" fill="none" stroke="#FFB800" stroke-width="5"/><rect x="22" y="22" width="96" height="76" rx="8" fill="none" stroke="#FFB800" stroke-width="2.5"/><circle cx="12" cy="12" r="5" fill="#FFB800"/><circle cx="128" cy="12" r="5" fill="#FFB800"/><circle cx="12" cy="108" r="5" fill="#FFB800"/><circle cx="128" cy="108" r="5" fill="#FFB800"/></svg>`,
    ),
  },
  {
    id: 'drv_classic_flourish',
    library: 'drawing',
    category: 'ornaments',
    name: 'فاصل زخرفي كلاسيكي',
    kind: 'svg',
    format: 'svg',
    width: 320,
    height: 120,
    createdAt: 7,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 72"><path d="M14 36 C42 14, 62 14, 82 36 M118 36 C138 58, 158 58, 186 36" fill="none" stroke="#FFB800" stroke-width="5" stroke-linecap="round"/><polygon points="100,22 114,36 100,50 86,36" fill="#FFB800"/><circle cx="14" cy="36" r="5" fill="#FFB800"/><circle cx="186" cy="36" r="5" fill="#FFB800"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 72"><path d="M14 36 C42 14, 62 14, 82 36 M118 36 C138 58, 158 58, 186 36" fill="none" stroke="#FFB800" stroke-width="5" stroke-linecap="round"/><polygon points="100,22 114,36 100,50 86,36" fill="#FFB800"/><circle cx="14" cy="36" r="5" fill="#FFB800"/><circle cx="186" cy="36" r="5" fill="#FFB800"/></svg>`,
    ),
  },
  {
    id: 'drv_arch_mihrab',
    library: 'drawing',
    category: 'ornaments',
    name: 'قوس معماري شرقي',
    kind: 'svg',
    format: 'svg',
    width: 240,
    height: 280,
    createdAt: 8,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140"><path d="M20 128 V66 Q20 26 60 12 Q100 26 100 66 V128 Z" fill="none" stroke="#FFB800" stroke-width="6" stroke-linejoin="round"/><path d="M34 128 V70 Q34 38 60 28 Q86 38 86 70 V128" fill="none" stroke="#FFB800" stroke-width="3"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140"><path d="M20 128 V66 Q20 26 60 12 Q100 26 100 66 V128 Z" fill="none" stroke="#FFB800" stroke-width="6" stroke-linejoin="round"/><path d="M34 128 V70 Q34 38 60 28 Q86 38 86 70 V128" fill="none" stroke="#FFB800" stroke-width="3"/></svg>`,
    ),
  },
];

export const BUILTIN_STICKERS: LibraryAssetRecord[] = [
  {
    id: 'stk_exclusive_badge',
    library: 'sticker',
    category: 'badges',
    name: 'شارة عرض ذهبي',
    kind: 'svg',
    format: 'svg',
    width: 280,
    height: 140,
    createdAt: 1,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 100"><rect x="8" y="14" width="204" height="72" rx="20" fill="#FFB800"/><rect x="16" y="22" width="188" height="56" rx="14" fill="#09090B"/><circle cx="38" cy="50" r="8" fill="#FFB800"/><circle cx="182" cy="50" r="8" fill="#FFB800"/><rect x="58" y="42" width="104" height="16" rx="8" fill="#FFB800"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 100"><rect x="8" y="14" width="204" height="72" rx="20" fill="#FFB800"/><rect x="16" y="22" width="188" height="56" rx="14" fill="#09090B"/><circle cx="38" cy="50" r="8" fill="#FFB800"/><circle cx="182" cy="50" r="8" fill="#FFB800"/><rect x="58" y="42" width="104" height="16" rx="8" fill="#FFB800"/></svg>`,
    ),
  },
  {
    id: 'stk_ribbon_banner',
    library: 'sticker',
    category: 'badges',
    name: 'شريط عنوان انسيابي',
    kind: 'svg',
    format: 'svg',
    width: 320,
    height: 120,
    createdAt: 2,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 100"><path d="M14 22 Q160 4 306 22 L290 78 Q160 62 30 78 Z" fill="#FFB800"/><path d="M40 36 Q160 24 280 36" fill="none" stroke="#09090B" stroke-width="5" stroke-linecap="round"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 100"><path d="M14 22 Q160 4 306 22 L290 78 Q160 62 30 78 Z" fill="#FFB800"/><path d="M40 36 Q160 24 280 36" fill="none" stroke="#09090B" stroke-width="5" stroke-linecap="round"/></svg>`,
    ),
  },
  {
    id: 'stk_quality_seal',
    library: 'sticker',
    category: 'badges',
    name: 'ختم جودة معتمد',
    kind: 'svg',
    format: 'svg',
    width: 240,
    height: 240,
    createdAt: 3,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="#FFB800"/><circle cx="60" cy="60" r="40" fill="none" stroke="#09090B" stroke-width="4" stroke-dasharray="6 4"/><path d="M42 60 L54 72 L78 46" fill="none" stroke="#09090B" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="#FFB800"/><circle cx="60" cy="60" r="40" fill="none" stroke="#09090B" stroke-width="4" stroke-dasharray="6 4"/><path d="M42 60 L54 72 L78 46" fill="none" stroke="#09090B" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    ),
  },
  {
    id: 'stk_promo_burst',
    library: 'sticker',
    category: 'badges',
    name: 'شارة تميز متوهجة',
    kind: 'svg',
    format: 'svg',
    width: 240,
    height: 240,
    createdAt: 4,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 6 L72 22 L92 16 L94 36 L112 44 L102 62 L112 80 L94 88 L92 108 L72 102 L60 116 L48 102 L28 108 L26 88 L8 80 L18 62 L8 44 L26 36 L28 16 L48 22 Z" fill="#FFB800"/><circle cx="60" cy="61" r="24" fill="#09090B"/><polygon points="60,46 64,56 75,56 66,62 69,73 60,67 51,73 54,62 45,56 56,56" fill="#FFB800"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 6 L72 22 L92 16 L94 36 L112 44 L102 62 L112 80 L94 88 L92 108 L72 102 L60 116 L48 102 L28 108 L26 88 L8 80 L18 62 L8 44 L26 36 L28 16 L48 22 Z" fill="#FFB800"/><circle cx="60" cy="61" r="24" fill="#09090B"/><polygon points="60,46 64,56 75,56 66,62 69,73 60,67 51,73 54,62 45,56 56,56" fill="#FFB800"/></svg>`,
    ),
  },
  {
    id: 'stk_creative_sparkles',
    library: 'sticker',
    category: 'icons',
    name: 'بريق إبداعي',
    kind: 'svg',
    format: 'svg',
    width: 240,
    height: 240,
    createdAt: 5,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M52 14 Q56 48 90 52 Q56 56 52 90 Q48 56 14 52 Q48 48 52 14 Z" fill="#FFB800"/><path d="M92 70 Q94 84 108 86 Q94 88 92 102 Q90 88 76 86 Q90 84 92 70 Z" fill="#FFFFFF"/><circle cx="94" cy="28" r="6" fill="#FFB800"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M52 14 Q56 48 90 52 Q56 56 52 90 Q48 56 14 52 Q48 48 52 14 Z" fill="#FFB800"/><path d="M92 70 Q94 84 108 86 Q94 88 92 102 Q90 88 76 86 Q90 84 92 70 Z" fill="#FFFFFF"/><circle cx="94" cy="28" r="6" fill="#FFB800"/></svg>`,
    ),
  },
  {
    id: 'stk_royal_crown',
    library: 'sticker',
    category: 'icons',
    name: 'تاج التميز',
    kind: 'svg',
    format: 'svg',
    width: 260,
    height: 220,
    createdAt: 6,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 110"><path d="M16 84 L12 34 L42 56 L65 22 L88 56 L118 34 L114 84 Z" fill="#FFB800" stroke="#09090B" stroke-width="4" stroke-linejoin="round"/><rect x="16" y="84" width="98" height="14" rx="6" fill="#FFB800" stroke="#09090B" stroke-width="3"/><circle cx="65" cy="18" r="6" fill="#FFFFFF"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 110"><path d="M16 84 L12 34 L42 56 L65 22 L88 56 L118 34 L114 84 Z" fill="#FFB800" stroke="#09090B" stroke-width="4" stroke-linejoin="round"/><rect x="16" y="84" width="98" height="14" rx="6" fill="#FFB800" stroke="#09090B" stroke-width="3"/><circle cx="65" cy="18" r="6" fill="#FFFFFF"/></svg>`,
    ),
  },
  {
    id: 'stk_solar_heart',
    library: 'sticker',
    category: 'icons',
    name: 'قلب متألق',
    kind: 'svg',
    format: 'svg',
    width: 240,
    height: 240,
    createdAt: 7,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 102 C22 78 12 52 12 38 C12 22 25 12 40 12 C50 12 57 18 60 24 C63 18 70 12 80 12 C95 12 108 22 108 38 C108 52 98 78 60 102 Z" fill="#F43F5E"/><path d="M36 28 Q26 32 26 42" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 102 C22 78 12 52 12 38 C12 22 25 12 40 12 C50 12 57 18 60 24 C63 18 70 12 80 12 C95 12 108 22 108 38 C108 52 98 78 60 102 Z" fill="#F43F5E"/><path d="M36 28 Q26 32 26 42" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/></svg>`,
    ),
  },
  {
    id: 'stk_dynamic_arrow',
    library: 'sticker',
    category: 'icons',
    name: 'سهم انسيابي ديناميكي',
    kind: 'svg',
    format: 'svg',
    width: 260,
    height: 180,
    createdAt: 8,
    isBuiltin: true,
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100"><path d="M16 74 Q48 26 112 36" fill="none" stroke="#FFB800" stroke-width="10" stroke-linecap="round"/><path d="M94 18 L124 38 L94 58" fill="none" stroke="#FFB800" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    dataUrl: encodeSvgDataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100"><path d="M16 74 Q48 26 112 36" fill="none" stroke="#FFB800" stroke-width="10" stroke-linecap="round"/><path d="M94 18 L124 38 L94 58" fill="none" stroke="#FFB800" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    ),
  },
];

export function isSupportedDrawingFilename(name: string): boolean {
  const base = name.split('/').pop() || name;
  if (!base || base.startsWith('.') || name.includes('__MACOSX/')) return false;
  return DRAWING_EXT_RE.test(base);
}

export function isSupportedStickerFilename(name: string): boolean {
  const base = name.split('/').pop() || name;
  if (!base || base.startsWith('.') || name.includes('__MACOSX/')) return false;
  return STICKER_EXT_RE.test(base);
}

export function detectStickerFormat(fileName: string, mimeType = ''): 'svg' | 'png' | 'webp' {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.svg') || mimeType === 'image/svg+xml') return 'svg';
  if (lower.endsWith('.webp') || mimeType === 'image/webp') return 'webp';
  return 'png';
}

export function cleanAssetDisplayName(fileName: string, fallback = 'عنصر مخصص'): string {
  const base = (fileName.split('/').pop() || fileName).replace(/\.(svg|png|webp)$/i, '');
  const cleaned = base
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || fallback;
}

export function formatAssetImportToast(
  count: number,
  library: AssetLibraryKind,
  lang: Language,
): string {
  if (lang === 'en') {
    const noun = library === 'drawing' ? (count === 1 ? 'drawing' : 'drawings') : count === 1 ? 'sticker' : 'stickers';
    if (count === 0) {
      return library === 'drawing'
        ? 'No valid SVG files found'
        : 'No valid SVG, PNG, or WebP files found';
    }
    return `Added ${count} ${noun} successfully`;
  }
  if (library === 'drawing') {
    if (count === 0) return 'لم يتم العثور على ملفات SVG صالحة';
    if (count === 1) return 'تم إضافة رسمة واحدة بنجاح';
    if (count === 2) return 'تم إضافة رسمتين بنجاح';
    if (count <= 10) return `تم إضافة ${count} رسمات بنجاح`;
    return `تم إضافة ${count} رسمة بنجاح`;
  }
  if (count === 0) return 'لم يتم العثور على ملصقات SVG أو PNG أو WebP صالحة';
  if (count === 1) return 'تم إضافة ملصق واحد بنجاح';
  if (count === 2) return 'تم إضافة ملصقين بنجاح';
  if (count <= 10) return `تم إضافة ${count} ملصقات بنجاح`;
  return `تم إضافة ${count} ملصقاً بنجاح`;
}

export function filterLibraryAssets<T extends { category: AssetLibraryCategory }>(
  items: T[],
  filter: 'all' | AssetLibraryCategory,
): T[] {
  if (filter === 'all') return items;
  return items.filter((item) => item.category === filter);
}

export function buildLayerFromLibraryAsset(
  asset: LibraryAssetRecord,
  projectDims: { width: number; height: number; activeSlideIndex?: number },
  now = Date.now(),
): Layer {
  const maxBox = Math.min(420, Math.round(Math.min(projectDims.width, projectDims.height) * 0.55));
  const natW = Math.max(16, asset.width || 240);
  const natH = Math.max(16, asset.height || 240);
  const scale = Math.min(maxBox / natW, maxBox / natH);
  const w = Math.max(48, Math.round(natW * scale));
  const h = Math.max(48, Math.round(natH * scale));
  const slideOffsetX = (projectDims.activeSlideIndex ?? 0) * projectDims.width;
  const x = Math.round(slideOffsetX + (projectDims.width - w) / 2);
  const y = Math.round((projectDims.height - h) / 2);

  if (asset.kind === 'svg' && asset.svgMarkup) {
    const baseVector = createDefaultVectorData('svg', w, h);
    return {
      id: `lyr_${now}_${Math.random().toString(36).slice(2, 6)}`,
      name: asset.name,
      type: 'vector',
      x,
      y,
      width: w,
      height: h,
      rotation: 0,
      opacity: 100,
      visible: true,
      locked: false,
      blendMode: 'normal',
      vector: {
        ...baseVector,
        shapeKind: 'svg',
        svgMarkup: asset.svgMarkup,
        svgViewBox: { w: natW, h: natH },
        fillType: asset.library === 'drawing' ? 'solid' : 'none',
        fillColor: '#FFB800',
      },
    };
  }

  return {
    id: `lyr_${now}_${Math.random().toString(36).slice(2, 6)}`,
    name: asset.name,
    type: 'image',
    x,
    y,
    width: w,
    height: h,
    rotation: 0,
    opacity: 100,
    visible: true,
    locked: false,
    blendMode: 'normal',
    image: {
      assetId: asset.id,
      dataUrl: asset.dataUrl,
      naturalWidth: natW,
      naturalHeight: natH,
      crop: { x: 0, y: 0, w: 1, h: 1, aspect: 'Free' },
      adjustments: { ...DEFAULT_IMG_ADJUSTMENTS },
      selectiveColor: { enabled: false, targetHue: 42, hueTolerance: 28, brushMode: false },
    },
  };
}

function openAssetDb(dbName: string, storeName: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(dbName, ASSET_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function listFromDb(dbName: string, storeName: string): Promise<LibraryAssetRecord[]> {
  if (typeof indexedDB === 'undefined') return [];
  const db = await openAssetDb(dbName, storeName);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => {
      db.close();
      const rows = (req.result as LibraryAssetRecord[]) || [];
      resolve(rows.sort((a, b) => b.createdAt - a.createdAt));
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

async function putInDb(dbName: string, storeName: string, item: LibraryAssetRecord): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openAssetDb(dbName, storeName);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const req = tx.objectStore(storeName).put(item);
    req.onsuccess = () => {
      db.close();
      resolve();
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

async function deleteFromDb(dbName: string, storeName: string, id: string): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openAssetDb(dbName, storeName);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const req = tx.objectStore(storeName).delete(id);
    req.onsuccess = () => {
      db.close();
      resolve();
    };
    req.onerror = () => {
      db.close();
      reject(req.error);
    };
  });
}

export async function listStoredCustomDrawings(): Promise<LibraryAssetRecord[]> {
  return listFromDb(DRAWINGS_DB_NAME, DRAWINGS_STORE_NAME);
}

export async function saveStoredCustomDrawing(item: LibraryAssetRecord): Promise<void> {
  await putInDb(DRAWINGS_DB_NAME, DRAWINGS_STORE_NAME, item);
}

export async function deleteStoredCustomDrawing(id: string): Promise<void> {
  await deleteFromDb(DRAWINGS_DB_NAME, DRAWINGS_STORE_NAME, id);
}

export async function listStoredCustomStickers(): Promise<LibraryAssetRecord[]> {
  return listFromDb(STICKERS_DB_NAME, STICKERS_STORE_NAME);
}

export async function saveStoredCustomSticker(item: LibraryAssetRecord): Promise<void> {
  await putInDb(STICKERS_DB_NAME, STICKERS_STORE_NAME, item);
}

export async function deleteStoredCustomSticker(id: string): Promise<void> {
  await deleteFromDb(STICKERS_DB_NAME, STICKERS_STORE_NAME, id);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function measureImageDimensions(dataUrl: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve({ w: 400, h: 400 });
      return;
    }
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth || 400, h: img.naturalHeight || 400 });
    img.onerror = () => resolve({ w: 400, h: 400 });
    img.src = dataUrl;
  });
}

export async function importDrawingsBatch(
  files: FileList | File[],
): Promise<{ imported: LibraryAssetRecord[]; skippedCount: number }> {
  const list = Array.from(files);
  const imported: LibraryAssetRecord[] = [];
  let skippedCount = 0;
  let seq = 0;

  for (const file of list) {
    if (!isSupportedDrawingFilename(file.name) && file.type !== 'image/svg+xml') {
      skippedCount += 1;
      continue;
    }
    try {
      const text = await file.text();
      if (!/<svg\b/i.test(text)) {
        skippedCount += 1;
        continue;
      }
      const { svgMarkup, viewBox } = sanitizeAndParseSvg(text);
      const record: LibraryAssetRecord = {
        id: `drv_${Date.now()}_${seq++}`,
        library: 'drawing',
        category: 'imported',
        name: cleanAssetDisplayName(file.name, `رسمة ${seq}`),
        kind: 'svg',
        format: 'svg',
        svgMarkup,
        dataUrl: encodeSvgDataUrl(svgMarkup),
        width: viewBox.w,
        height: viewBox.h,
        createdAt: Date.now() + seq,
        isBuiltin: false,
      };
      await saveStoredCustomDrawing(record);
      imported.push(record);
    } catch {
      skippedCount += 1;
    }
  }

  return { imported, skippedCount };
}

export async function importStickersBatch(
  files: FileList | File[],
): Promise<{ imported: LibraryAssetRecord[]; skippedCount: number }> {
  const list = Array.from(files);
  const imported: LibraryAssetRecord[] = [];
  let skippedCount = 0;
  let seq = 0;

  for (const file of list) {
    const isSvg = file.name.toLowerCase().endsWith('.svg') || file.type === 'image/svg+xml';
    const isSupported =
      isSupportedStickerFilename(file.name) ||
      file.type === 'image/svg+xml' ||
      file.type === 'image/png' ||
      file.type === 'image/webp';

    if (!isSupported) {
      skippedCount += 1;
      continue;
    }

    try {
      if (isSvg) {
        const text = await file.text();
        if (!/<svg\b/i.test(text)) {
          skippedCount += 1;
          continue;
        }
        const { svgMarkup, viewBox } = sanitizeAndParseSvg(text);
        const record: LibraryAssetRecord = {
          id: `stk_${Date.now()}_${seq++}`,
          library: 'sticker',
          category: 'imported',
          name: cleanAssetDisplayName(file.name, `ملصق ${seq}`),
          kind: 'svg',
          format: 'svg',
          svgMarkup,
          dataUrl: encodeSvgDataUrl(svgMarkup),
          width: viewBox.w,
          height: viewBox.h,
          createdAt: Date.now() + seq,
          isBuiltin: false,
        };
        await saveStoredCustomSticker(record);
        imported.push(record);
      } else {
        const dataUrl = await readFileAsDataUrl(file);
        const dims = await measureImageDimensions(dataUrl);
        const format = detectStickerFormat(file.name, file.type);
        const record: LibraryAssetRecord = {
          id: `stk_${Date.now()}_${seq++}`,
          library: 'sticker',
          category: 'imported',
          name: cleanAssetDisplayName(file.name, `ملصق ${seq}`),
          kind: 'image',
          format,
          dataUrl,
          width: dims.w,
          height: dims.h,
          createdAt: Date.now() + seq,
          isBuiltin: false,
        };
        await saveStoredCustomSticker(record);
        imported.push(record);
      }
    } catch {
      skippedCount += 1;
    }
  }

  return { imported, skippedCount };
}
