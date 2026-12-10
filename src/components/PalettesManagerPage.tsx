import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Palette, Plus, Trash2 } from 'lucide-react';
import { Language, SavedPaletteRecord } from '../types/tayf';
import { t } from '../utils/i18n';
import {
  buildNewPaletteRecord,
  DEFAULT_PALETTE_COLORS,
  formatPaletteCountBadge,
  normalizeHexLabel,
} from '../utils/paletteHelpers';
import { ColorSwatchButton } from './studio/ColorPickerPopover';

interface PalettesManagerPageProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  palettes: SavedPaletteRecord[];
  onAddPalette: (palette: SavedPaletteRecord) => Promise<void> | void;
  onDeletePalette: (id: string) => Promise<void> | void;
}

export const PalettesManagerPage: React.FC<PalettesManagerPageProps> = ({
  open,
  onClose,
  lang,
  palettes,
  onAddPalette,
  onDeletePalette,
}) => {
  const [newPaletteName, setNewPaletteName] = useState('');
  const [newColors, setNewColors] = useState<string[]>(DEFAULT_PALETTE_COLORS);
  const [copiedSwatchKey, setCopiedSwatchKey] = useState<string | null>(null);
  const [toastHex, setToastHex] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const handleCreatePalette = async (e: React.FormEvent) => {
    e.preventDefault();
    const record = buildNewPaletteRecord(newPaletteName, newColors);
    if (!record) return;
    await onAddPalette(record);
    setNewPaletteName('');
  };

  const handleCopyHex = async (swatchKey: string, hex: string) => {
    const normalized = normalizeHexLabel(hex);
    try {
      await navigator.clipboard?.writeText(normalized);
    } catch {
      // Clipboard write may be restricted in non-HTTPS or iframe contexts
    }
    setCopiedSwatchKey(swatchKey);
    setToastHex(normalized);

    if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => {
      setCopiedSwatchKey(null);
    }, 1500);

    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastHex(null);
    }, 2200);
  };

  const focusCreateInput = () => {
    nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    nameInputRef.current?.focus();
  };

  if (!open) return null;

  const BackArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div
      data-testid="palettes-manager-page"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[120] flex flex-col bg-zinc-50 dark:bg-[#050507] text-zinc-900 dark:text-zinc-100 tayf-tab-enter"
    >
      {/* 1. Top Navigation Bar (Matches FontsManagerPage & AssetLibraryPage) */}
      <header className="tayf-app-header shrink-0 border-b border-zinc-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto w-full min-h-[56px] grid grid-cols-[auto_1fr_auto] items-center gap-3">
          {/* Right (RTL Start): Primary Solar-Gold + إضافة button */}
          <button
            type="button"
            onClick={focusCreateInput}
            data-testid="palettes-new-btn"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFB800] hover:bg-[#E5A500] text-black font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 transition active:scale-[0.97]"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{lang === 'ar' ? 'لوحة جديدة' : 'New Palette'}</span>
          </button>

          {/* Center: Page Title */}
          <h1 className="font-bold text-lg text-zinc-900 dark:text-white text-center truncate">
            {t(lang, 'palettesSection')}
          </h1>

          {/* Left (RTL End): Back button رجوع ← */}
          <button
            type="button"
            onClick={onClose}
            data-testid="palettes-back-btn"
            className="min-h-[42px] px-3 py-2 rounded-xl text-sm font-bold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-white/[0.08] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition active:scale-[0.97]"
          >
            <span>{lang === 'ar' ? 'رجوع' : 'Back'}</span>
            <BackArrow className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <main className="flex-1 overflow-y-auto overscroll-y-contain px-4 sm:px-6 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="max-w-5xl mx-auto space-y-4">
          {/* Summary / Tip Banner */}
          <div className="rounded-xl bg-zinc-200/60 dark:bg-[#141418]/80 border border-zinc-200 dark:border-white/[0.07] px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            <span>
              {lang === 'ar'
                ? 'اضغط على أي لون لنسخ كود HEX مباشرة، وتظهر جميع اللوحات تلقائياً داخل منتقي الألوان في الاستوديو.'
                : 'Tap any swatch to copy its HEX code. Saved palettes automatically appear inside the studio color picker.'}
            </span>
            <span
              data-testid="palettes-manager-count"
              className="px-2.5 py-0.5 rounded-full bg-[#FFB800]/15 border border-[#FFB800]/30 text-[#C68600] dark:text-[#FFB800] text-[11px] font-bold tabular-nums shrink-0 whitespace-nowrap"
            >
              {formatPaletteCountBadge(palettes.length, lang)}
            </span>
          </div>

          {/* Saved Color Palettes Grid */}
          {palettes.length === 0 ? (
            <div
              data-testid="palettes-empty-state"
              className="rounded-2xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-white/10 p-8 text-center space-y-3"
            >
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFB800]/15 border border-[#FFB800]/30 text-[#FFB800] flex items-center justify-center">
                <Palette className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">
                {lang === 'ar'
                  ? 'لا توجد لوحات ألوان محفوظة بعد — أنشئ لوحتك الأولى بالأسفل.'
                  : 'No saved color palettes yet — create your first palette below.'}
              </p>
            </div>
          ) : (
            <div
              data-testid="palettes-cards-grid"
              className="grid grid-cols-1 md:grid-cols-2 gap-3.5"
            >
              {palettes.map((pal) => (
                <article
                  key={pal.id}
                  data-testid={`palette-card-${pal.id}`}
                  className="bg-white dark:bg-[#141418] rounded-2xl p-4 border border-zinc-200 dark:border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#FFB800]/15 border border-[#FFB800]/25 text-[#FFB800] flex items-center justify-center shrink-0">
                        <Palette className="w-4 h-4" />
                      </span>
                      <h2 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                        {pal.name}
                      </h2>
                    </div>

                    <button
                      type="button"
                      aria-label={
                        lang === 'ar' ? `حذف لوحة ${pal.name}` : `Delete palette ${pal.name}`
                      }
                      data-testid={`palette-delete-${pal.id}`}
                      onClick={() => onDeletePalette(pal.id)}
                      className="min-h-[36px] px-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 dark:text-rose-400 text-xs font-bold flex items-center gap-1 shrink-0 transition active:scale-[0.97]"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                    {pal.colors.map((hex, i) => {
                      const normalizedHex = normalizeHexLabel(hex);
                      const swatchKey = `${pal.id}:${i}`;
                      const isCopied = copiedSwatchKey === swatchKey;
                      return (
                        <button
                          key={swatchKey}
                          type="button"
                          onClick={() => handleCopyHex(swatchKey, normalizedHex)}
                          style={{ backgroundColor: normalizedHex }}
                          title={normalizedHex}
                          aria-label={
                            lang === 'ar'
                              ? `نسخ اللون ${normalizedHex}`
                              : `Copy color ${normalizedHex}`
                          }
                          data-testid={`palette-swatch-${pal.id}-${i}`}
                          className="h-14 rounded-xl border border-black/10 dark:border-white/15 flex items-end justify-center p-0.5 sm:p-1 transition hover:scale-[1.03] active:scale-[0.97]"
                        >
                          <span
                            dir="ltr"
                            className="tabular-nums text-[8.5px] sm:text-[10px] tracking-tighter sm:tracking-normal font-mono bg-black/70 text-white px-1 sm:px-1.5 py-0.5 rounded-md leading-none inline-flex items-center justify-center whitespace-nowrap"
                          >
                            {isCopied ? <Check className="w-3 h-3" /> : normalizedHex}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Create New Palette Card */}
          <section className="rounded-2xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-white/10 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#FFB800] shrink-0" />
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
                {t(lang, 'addPalette')}
              </h2>
            </div>

            <form onSubmit={handleCreatePalette} className="flex flex-wrap items-center gap-3">
              <input
                ref={nameInputRef}
                type="text"
                value={newPaletteName}
                onChange={(e) => setNewPaletteName(e.target.value)}
                data-testid="palettes-create-name-input"
                placeholder={
                  lang === 'ar' ? 'اسم لوحة الألوان الجديدة...' : 'New palette name...'
                }
                className="flex-1 min-w-[180px] min-h-[42px] rounded-xl border border-zinc-200 dark:border-white/15 bg-zinc-50 dark:bg-[#0B0B0E] px-3 text-xs text-zinc-900 dark:text-white focus:border-[#FFB800] focus:outline-none"
              />

              <div className="flex items-center gap-1.5">
                {newColors.map((c, idx) => (
                  <ColorSwatchButton
                    key={idx}
                    ariaLabel={
                      lang === 'ar' ? `لون اللوحة ${idx + 1}` : `Palette color ${idx + 1}`
                    }
                    value={c}
                    palettes={palettes}
                    lang={lang}
                    sizeClass="w-9 h-9"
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
                disabled={!newPaletteName.trim()}
                data-testid="palettes-create-submit-btn"
                className="min-h-[42px] px-4 rounded-xl bg-[#FFB800] hover:bg-[#E5A500] disabled:opacity-50 text-[#09090B] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition active:scale-[0.97]"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>{t(lang, 'addPalette')}</span>
              </button>
            </form>
          </section>
        </div>
      </main>

      {/* Copy Hex Feedback Toast */}
      {toastHex && (
        <div
          role="status"
          aria-live="polite"
          data-testid="palettes-copy-toast"
          className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[140] rounded-full bg-[#141418] text-white border border-[#FFB800]/40 px-5 py-2.5 shadow-2xl text-xs font-bold whitespace-nowrap pointer-events-none tayf-pop-enter flex items-center gap-1.5"
        >
          <span>{lang === 'ar' ? 'تم نسخ اللون' : 'Copied color'}</span>
          <span dir="ltr" className="tabular-nums font-mono text-[#FFB800]">
            {toastHex}
          </span>
        </div>
      )}
    </div>
  );
};
