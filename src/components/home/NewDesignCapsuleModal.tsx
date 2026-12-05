import React, { useEffect, useRef } from 'react';
import { ImagePlus, SquarePlus } from 'lucide-react';
import { useBackDismiss } from '../../hooks/useAndroidBackGuard';
import { Language } from '../../types/tayf';

interface NewDesignCapsuleModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onSelectBlank: () => void;
  onSelectImageFile: (file: File) => void;
}

export const NewDesignCapsuleModal: React.FC<NewDesignCapsuleModalProps> = ({
  open,
  lang,
  onClose,
  onSelectBlank,
  onSelectImageFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  useBackDismiss(open, onClose, 85, 'new-design-capsule');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ar' ? 'تصميم جديد' : 'New Design'}
      data-testid="new-design-capsule-backdrop"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    >
      <input
        ref={fileInputRef}
        data-testid="new-design-image-input"
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onSelectImageFile(file);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

      <div
        data-testid="new-design-capsule"
        className="tayf-pop-enter rounded-[2rem] bg-[#141418] border border-white/15 p-3 shadow-2xl w-full max-w-xs flex flex-col gap-2.5"
      >
        {/* Option 1: Blank Project */}
        <button
          type="button"
          data-testid="capsule-blank-project-btn"
          onClick={() => {
            onClose();
            onSelectBlank();
          }}
          className="bg-[#1C1C22] hover:bg-[#24242C] text-white rounded-full py-3.5 px-5 flex items-center justify-between gap-3 border border-white/10 text-start transition active:scale-[0.98]"
        >
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-white">
              {lang === 'ar' ? 'مشروع فارغ' : 'Blank Project'}
            </div>
            <div className="text-[11px] text-zinc-400">
              {lang === 'ar' ? 'بدء لوحة تصميم جديدة' : 'Start a fresh design canvas'}
            </div>
          </div>
          <span className="w-9 h-9 rounded-full bg-[#FFB800]/15 text-[#FFB800] flex items-center justify-center shrink-0">
            <SquarePlus className="w-4 h-4" />
          </span>
        </button>

        {/* Option 2: Import Image Shortcut */}
        <button
          type="button"
          data-testid="capsule-import-image-btn"
          onClick={() => fileInputRef.current?.click()}
          className="bg-[#FFB800] hover:bg-[#E5A500] text-black font-bold rounded-full py-3.5 px-5 flex items-center justify-between gap-3 shadow-lg text-start transition active:scale-[0.98]"
        >
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-black">
              {lang === 'ar' ? 'استيراد صورة' : 'Import Image'}
            </div>
            <div className="text-[11px] font-semibold text-black/75">
              {lang === 'ar' ? 'قص وتدوير وضبط المقاس تلقائياً' : 'Crop, rotate & auto-size canvas'}
            </div>
          </div>
          <span className="w-9 h-9 rounded-full bg-black/10 text-black flex items-center justify-center shrink-0">
            <ImagePlus className="w-4 h-4" />
          </span>
        </button>
      </div>
    </div>
  );
};
