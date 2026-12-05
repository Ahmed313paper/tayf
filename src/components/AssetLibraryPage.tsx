import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import {
  AssetLibraryCategory,
  AssetLibraryKind,
  Language,
  LibraryAssetRecord,
} from '../types/tayf';
import {
  filterLibraryAssets,
  formatAssetImportToast,
  getLibraryAssetDisplayName,
} from '../utils/assetStorage';

export interface AssetCategoryTab {
  id: 'all' | AssetLibraryCategory;
  labelAr: string;
  labelEn: string;
}

export interface AssetLibraryPageProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  library: AssetLibraryKind;
  titleAr: string;
  titleEn: string;
  accept: string;
  hintAr: React.ReactNode;
  hintEn: string;
  emptyImportedAr: string;
  emptyImportedEn: string;
  categories: AssetCategoryTab[];
  builtinItems: LibraryAssetRecord[];
  customItems: LibraryAssetRecord[];
  onImportFiles: (files: FileList) => Promise<{ imported: LibraryAssetRecord[]; skippedCount: number }>;
  onItemsAdded: (added: LibraryAssetRecord[]) => void;
  onDeleteItem: (id: string) => Promise<void> | void;
  onInsertToCanvas: (item: LibraryAssetRecord) => Promise<void> | void;
  testIdPrefix: string;
}

export const AssetLibraryPage: React.FC<AssetLibraryPageProps> = ({
  open,
  onClose,
  lang,
  library,
  titleAr,
  titleEn,
  accept,
  hintAr,
  hintEn,
  emptyImportedAr,
  emptyImportedEn,
  categories,
  builtinItems,
  customItems,
  onImportFiles,
  onItemsAdded,
  onDeleteItem,
  onInsertToCanvas,
  testIdPrefix,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeCategory, setActiveCategory] = useState<'all' | AssetLibraryCategory>('all');
  const [importing, setImporting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setImporting(true);
    try {
      const { imported } = await onImportFiles(files);
      if (imported.length > 0) {
        onItemsAdded(imported);
      }
      showToast(formatAssetImportToast(imported.length, library, lang));
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const allItems = useMemo(() => [...customItems, ...builtinItems], [customItems, builtinItems]);

  const filteredItems = useMemo(
    () => filterLibraryAssets(allItems, activeCategory),
    [allItems, activeCategory],
  );

  if (!open) return null;

  const BackArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div
      data-testid={`${testIdPrefix}-page`}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-[120] flex flex-col bg-zinc-50 dark:bg-[#050507] text-zinc-900 dark:text-zinc-100"
    >
      {/* Hidden Multi-File Input */}
      <input
        ref={fileInputRef}
        data-testid={`${testIdPrefix}-file-input`}
        type="file"
        accept={accept}
        multiple
        onChange={handleFilesSelected}
        className="hidden"
      />

      {/* 1. Top Navigation Bar (Matches FontsManagerPage) */}
      <header className="tayf-app-header shrink-0 border-b border-zinc-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto w-full min-h-[56px] grid grid-cols-[auto_1fr_auto] items-center gap-3">
          {/* Right (RTL Start): Primary Solar-Gold + إدراج button */}
          <button
            type="button"
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
            data-testid={`${testIdPrefix}-insert-btn`}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FFB800] hover:bg-[#E5A500] disabled:opacity-60 text-black font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 transition active:scale-[0.97]"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>
              {importing
                ? lang === 'ar'
                  ? 'جارٍ الاستيراد...'
                  : 'Importing...'
                : lang === 'ar'
                  ? 'إدراج'
                  : 'Import'}
            </span>
          </button>

          {/* Center: Page Title */}
          <h1 className="font-bold text-lg text-zinc-900 dark:text-white text-center truncate">
            {lang === 'ar' ? titleAr : titleEn}
          </h1>

          {/* Left (RTL End): Back button رجوع ← */}
          <button
            type="button"
            onClick={onClose}
            data-testid={`${testIdPrefix}-back-btn`}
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
          {/* 2. Category Filter Tabs (Segmented Pills) */}
          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'تصنيفات المكتبة' : 'Library Categories'}
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-zinc-200/70 dark:bg-[#0D0D11] border border-zinc-200 dark:border-white/10"
          >
            {categories.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`${testIdPrefix}-tab-${cat.id}`}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`min-h-[44px] px-3 rounded-xl text-sm transition whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#FFB800] text-black font-bold shadow-sm'
                      : 'bg-white/70 dark:bg-[#141418] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 font-semibold'
                  }`}
                >
                  {lang === 'ar' ? cat.labelAr : cat.labelEn}
                </button>
              );
            })}
          </div>

          {/* 3. Supported Formats Hint Banner */}
          <div className="rounded-xl bg-zinc-200/60 dark:bg-[#141418]/80 border border-zinc-200 dark:border-white/[0.07] px-4 py-2.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {lang === 'ar' ? hintAr : hintEn}
          </div>

          {/* 4. Spacious Preview Cards Grid */}
          {filteredItems.length === 0 ? (
            <div
              data-testid={`${testIdPrefix}-empty-state`}
              className="rounded-2xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-white/10 p-8 text-center space-y-3"
            >
              <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">
                {lang === 'ar' ? emptyImportedAr : emptyImportedEn}
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#FFB800] hover:bg-[#E5A500] text-black font-bold text-xs inline-flex items-center gap-1.5 transition active:scale-[0.97]"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إدراج ملفات الآن' : 'Import Files'}</span>
              </button>
            </div>
          ) : (
            <div
              data-testid={`${testIdPrefix}-cards-grid`}
              className="grid grid-cols-2 sm:grid-cols-3 gap-3.5"
            >
              {filteredItems.map((item) => {
                const displayName = getLibraryAssetDisplayName(item, lang);
                return (
                  <article
                    key={item.id}
                    data-testid={`${testIdPrefix}-card-${item.id}`}
                    className="bg-white dark:bg-[#141418] rounded-2xl p-4 border border-zinc-200 dark:border-white/10 flex flex-col gap-3"
                  >
                    {/* Generous Preview Stage */}
                    <div className="bg-zinc-100 dark:bg-[#0B0B0E] rounded-xl h-28 flex items-center justify-center p-4 border border-zinc-200 dark:border-white/5 overflow-hidden">
                      <img
                        src={item.dataUrl}
                        alt={displayName}
                        draggable={false}
                        className="max-h-full max-w-full w-auto h-auto object-contain select-none"
                      />
                    </div>

                    {/* Title + Format Pill */}
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                        {displayName}
                      </h3>
                      <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400 uppercase shrink-0">
                        {item.format}
                      </span>
                    </div>

                    {/* One-Tap Canvas Insertion + Optional Delete for Imported */}
                    <div className="flex items-center gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => onInsertToCanvas(item)}
                        data-testid={`${testIdPrefix}-add-to-canvas-${item.id}`}
                        className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#FFB800] hover:bg-[#E5A500] text-black font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap transition active:scale-[0.97]"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" />
                        <span>{lang === 'ar' ? 'إضافة للوحة' : 'Add to Canvas'}</span>
                      </button>

                      {!item.isBuiltin && (
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          aria-label={lang === 'ar' ? `حذف ${displayName}` : `Delete ${displayName}`}
                          data-testid={`${testIdPrefix}-delete-${item.id}`}
                          className="min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 dark:text-rose-400 text-xs font-bold flex items-center justify-center gap-1 shrink-0 whitespace-nowrap transition active:scale-[0.97]"
                        >
                          <Trash2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="hidden sm:inline">{lang === 'ar' ? 'حذف' : 'Delete'}</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Completion Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          data-testid={`${testIdPrefix}-import-toast`}
          className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[140] rounded-full bg-[#141418] text-white border border-[#FFB800]/40 px-5 py-2.5 shadow-2xl text-xs font-bold whitespace-nowrap pointer-events-none tayf-pop-enter"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};
