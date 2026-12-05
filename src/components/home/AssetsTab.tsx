import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Palette,
  PenTool,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CustomFontRecord,
  Language,
  SavedPaletteRecord,
} from '../../types/tayf';
import { BUILTIN_FONT_FAMILIES } from '../../utils/fontStorage';
import { t } from '../../utils/i18n';
import { ColorSwatchButton } from '../studio/ColorPickerPopover';

interface AssetsTabProps {
  lang: Language;
  fonts: CustomFontRecord[];
  palettes: SavedPaletteRecord[];
  drawingsCount: number;
  stickersCount: number;
  onOpenFontsManager: () => void;
  onOpenDrawingsManager: () => void;
  onOpenStickersManager: () => void;
  onAddPalette: (palette: SavedPaletteRecord) => void;
  onDeletePalette: (id: string) => void;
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
  onAddPalette,
  onDeletePalette,
}) => {
  const [newPaletteName, setNewPaletteName] = useState('');
  const [newColors, setNewColors] = useState(['#FFB800', '#09090B', '#FFFFFF', '#E59400', '#3F3F46']);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const totalInstalledFonts = BUILTIN_FONT_FAMILIES.length + fonts.length;
  const EntryChevron = lang === 'ar' ? ChevronLeft : ChevronRight;

  const handleCreatePalette = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPaletteName.trim()) return;
    onAddPalette({
      id: `pal_${Date.now()}`,
      name: newPaletteName.trim(),
      colors: newColors,
      createdAt: Date.now(),
    });
    setNewPaletteName('');
  };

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

      {/* Two Separate Full-Width Wide Cards: Drawings/Vectors & Stickers/Badges */}
      <div className="space-y-3.5" data-testid="assets-library-wide-cards">
        {/* Wide Card 1: Drawings & Vectors */}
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

        {/* Wide Card 2: Stickers & Badges */}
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
      </div>

      {/* Saved Color Palettes */}
      <section className="rounded-3xl bg-white dark:bg-[#111115] border border-zinc-200 dark:border-white/10 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <Palette className="w-5 h-5 text-[#FFB800]" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
            {t(lang, 'palettesSection')}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {palettes.map((pal) => (
            <div
              key={pal.id}
              className="rounded-2xl border border-zinc-200 dark:border-white/10 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-900 dark:text-white">{pal.name}</span>
                <button
                  type="button"
                  aria-label={`Delete palette ${pal.name}`}
                  onClick={() => onDeletePalette(pal.id)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {pal.colors.map((hex, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(hex);
                      setCopiedHex(hex);
                      window.setTimeout(() => setCopiedHex(null), 1500);
                    }}
                    style={{ backgroundColor: hex }}
                    title={hex}
                    className="h-9 rounded-xl border border-black/10 dark:border-white/15 flex items-end justify-center pb-1"
                  >
                    <span className="text-[9px] font-mono bg-black/60 text-white px-1 rounded">
                      {copiedHex === hex ? '✓' : hex}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleCreatePalette} className="pt-2 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newPaletteName}
            onChange={(e) => setNewPaletteName(e.target.value)}
            placeholder={lang === 'ar' ? 'اسم لوحة الألوان الجديدة...' : 'New palette name...'}
            className="flex-1 min-w-[140px] min-h-[42px] rounded-xl border border-zinc-200 dark:border-white/15 bg-transparent px-3 text-xs text-zinc-900 dark:text-white focus:border-[#FFB800] focus:outline-none"
          />
          <div className="flex items-center gap-1.5">
            {newColors.map((c, idx) => (
              <ColorSwatchButton
                key={idx}
                ariaLabel={`Palette color ${idx + 1}`}
                value={c}
                palettes={palettes}
                lang={lang}
                sizeClass="w-8 h-8"
                onChange={(nextColor) => {
                  const next = [...newColors];
                  next[idx] = nextColor;
                  setNewColors(next);
                }}
              />
            ))}
          </div>
          <button
            type="submit"
            className="min-h-[42px] px-4 rounded-xl bg-[#FFB800] text-[#09090B] text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            {t(lang, 'addPalette')}
          </button>
        </form>
      </section>
    </div>
  );
};
