import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Palette,
  PenTool,
  Sparkles,
} from 'lucide-react';
import {
  CustomFontRecord,
  Language,
  SavedPaletteRecord,
} from '../../types/tayf';
import { BUILTIN_FONT_FAMILIES } from '../../utils/fontStorage';
import { t } from '../../utils/i18n';
import { formatPaletteCountBadge } from '../../utils/paletteHelpers';

interface AssetsTabProps {
  lang: Language;
  fonts: CustomFontRecord[];
  palettes: SavedPaletteRecord[];
  drawingsCount: number;
  stickersCount: number;
  onOpenFontsManager: () => void;
  onOpenDrawingsManager: () => void;
  onOpenStickersManager: () => void;
  onOpenPalettesManager: () => void;
}

export const AssetsTab: React.FC<AssetsTabProps> = ({
  lang,
  fonts,
  palettes,
  drawingsCount,
  stickersCount,
  onOpenFontsManager,
  onOpenDrawingsManager,
  onOpenStickersManager,
  onOpenPalettesManager,
}) => {
  const totalInstalledFonts = BUILTIN_FONT_FAMILIES.length + fonts.length;
  const EntryChevron = lang === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-6 pb-28">
      <h2 className="text-lg font-bold text-zinc-900 dark:text-white">{t(lang, 'assetsTitle')}</h2>

      {/* Unified Text Fonts Entry Card -> Opens Full-Page FontsManagerPage */}
      <button
        type="button"
        onClick={onOpenFontsManager}
        data-testid="assets-fonts-entry-card"
        className="w-full rounded-3xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/10 hover:border-[#FFB800]/60 p-5 flex items-center justify-between gap-4 text-start transition active:scale-[0.99]"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <span className="w-12 h-12 rounded-2xl bg-[#FFB800]/15 border border-[#FFB800]/30 text-[#FFB800] font-extrabold text-xl flex items-center justify-center shrink-0">
            T
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white truncate">
              {lang === 'ar' ? 'خطوط النصوص' : 'Text Fonts'}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              {lang === 'ar'
                ? `${totalInstalledFonts} خط مثبّت${fonts.length > 0 ? ` · ${fonts.length} مخصص` : ''}`
                : `${totalInstalledFonts} installed fonts${fonts.length > 0 ? ` · ${fonts.length} custom` : ''}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#C68600] dark:text-[#FFB800] shrink-0 whitespace-nowrap">
          <span>{lang === 'ar' ? 'إدارة' : 'Manage'}</span>
          <EntryChevron className="w-4 h-4 shrink-0" />
        </div>
      </button>

      {/* Uniform Navigation Cards: Drawings/Vectors, Stickers/Badges & Saved Color Palettes */}
      <div className="space-y-3.5" data-testid="assets-library-wide-cards">
        {/* Card 2: Drawings & Vectors */}
        <button
          type="button"
          onClick={onOpenDrawingsManager}
          data-testid="assets-drawings-entry-card"
          className="w-full bg-white dark:bg-[#141418] border border-zinc-200 dark:border-white/10 hover:border-[#FFB800]/60 rounded-2xl p-4 flex items-center justify-between gap-4 text-start active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-12 h-12 rounded-xl bg-[#FFB800]/15 border border-[#FFB800]/30 text-[#FFB800] flex items-center justify-center shrink-0">
              <PenTool className="w-5 h-5" />
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white truncate">
                  {lang === 'ar' ? 'الرسمات والفيكتور' : 'Drawings & Vectors'}
                </h3>
                <span
                  data-testid="assets-drawings-count"
                  className="px-2.5 py-0.5 rounded-full bg-[#FFB800]/15 border border-[#FFB800]/30 text-[#C68600] dark:text-[#FFB800] text-[11px] font-bold tabular-nums shrink-0"
                >
                  {lang === 'ar' ? `${drawingsCount} عنصر` : `${drawingsCount} items`}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {lang === 'ar'
                  ? 'أشكال هندسية، زخارف، وملفات SVG قابلة للتلوين'
                  : 'Geometric shapes, ornaments, and recolorable SVG vectors'}
              </p>
            </div>
          </div>
          <EntryChevron className="w-5 h-5 text-zinc-400 dark:text-zinc-300 shrink-0" />
        </button>

        {/* Card 3: Stickers & Badges */}
        <button
          type="button"
          onClick={onOpenStickersManager}
          data-testid="assets-stickers-entry-card"
          className="w-full bg-white dark:bg-[#141418] border border-zinc-200 dark:border-white/10 hover:border-[#FFB800]/60 rounded-2xl p-4 flex items-center justify-between gap-4 text-start active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-12 h-12 rounded-xl bg-[#FFB800]/15 border border-[#FFB800]/30 text-[#FFB800] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white truncate">
                  {lang === 'ar' ? 'الملصقات والشارات' : 'Stickers & Badges'}
                </h3>
                <span
                  data-testid="assets-stickers-count"
                  className="px-2.5 py-0.5 rounded-full bg-[#FFB800]/15 border border-[#FFB800]/30 text-[#C68600] dark:text-[#FFB800] text-[11px] font-bold tabular-nums shrink-0"
                >
                  {lang === 'ar' ? `${stickersCount} عنصر` : `${stickersCount} items`}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {lang === 'ar'
                  ? 'ملصقات جاهزة، شارات تصميم، وملفات PNG / SVG شفافة'
                  : 'Ready stickers, design badges, and transparent PNG / SVG assets'}
              </p>
            </div>
          </div>
          <EntryChevron className="w-5 h-5 text-zinc-400 dark:text-zinc-300 shrink-0" />
        </button>

        {/* Card 4: Saved Color Palettes */}
        <button
          type="button"
          onClick={onOpenPalettesManager}
          data-testid="assets-palettes-entry-card"
          className="w-full bg-white dark:bg-[#141418] border border-zinc-200 dark:border-white/10 hover:border-[#FFB800]/60 rounded-2xl p-4 flex items-center justify-between gap-4 text-start active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-12 h-12 rounded-xl bg-[#FFB800]/15 border border-[#FFB800]/30 text-[#FFB800] flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white truncate">
                  {t(lang, 'palettesSection')}
                </h3>
                <span
                  data-testid="assets-palettes-count"
                  className="px-2.5 py-0.5 rounded-full bg-[#FFB800]/15 border border-[#FFB800]/30 text-[#C68600] dark:text-[#FFB800] text-[11px] font-bold tabular-nums shrink-0"
                >
                  {formatPaletteCountBadge(palettes.length, lang)}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {lang === 'ar'
                  ? 'مجموعات الألوان المحفوظة واللوحات المخصصة للتصميم'
                  : 'Saved color collections and custom palettes for design'}
              </p>
            </div>
          </div>
          <EntryChevron className="w-5 h-5 text-zinc-400 dark:text-zinc-300 shrink-0" />
        </button>
      </div>
    </div>
  );
};
