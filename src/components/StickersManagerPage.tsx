import React from 'react';
import { Language, LibraryAssetRecord } from '../types/tayf';
import { BUILTIN_STICKERS, importStickersBatch } from '../utils/assetStorage';
import { AssetCategoryTab, AssetLibraryPage } from './AssetLibraryPage';

interface StickersManagerPageProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  customStickers: LibraryAssetRecord[];
  onStickersAdded: (added: LibraryAssetRecord[]) => void;
  onDeleteSticker: (id: string) => Promise<void> | void;
  onInsertSticker: (item: LibraryAssetRecord) => Promise<void> | void;
}

const STICKER_CATEGORIES: AssetCategoryTab[] = [
  { id: 'all', labelAr: 'الكل', labelEn: 'All' },
  { id: 'badges', labelAr: 'شارات وعناوين', labelEn: 'Badges' },
  { id: 'icons', labelAr: 'أيقونات وعناصر', labelEn: 'Icons' },
  { id: 'imported', labelAr: 'مستوردة', labelEn: 'Imported' },
];

export const StickersManagerPage: React.FC<StickersManagerPageProps> = ({
  open,
  onClose,
  lang,
  customStickers,
  onStickersAdded,
  onDeleteSticker,
  onInsertSticker,
}) => {
  return (
    <AssetLibraryPage
      open={open}
      onClose={onClose}
      lang={lang}
      library="sticker"
      titleAr="الملصقات والشارات"
      titleEn="Stickers & Badges"
      accept=".svg,.png,.webp,image/svg+xml,image/png,image/webp"
      hintAr={
        <>
          يمكنك تحديد واستيراد عدة ملفات{' '}
          <span dir="ltr" className="inline-block font-mono">SVG / PNG / WebP</span>{' '}
          شفافة دفعة واحدة من زر «+ إدراج» في الأعلى.
        </>
      }
      hintEn="Select and batch-import multiple transparent SVG, PNG, or WebP stickers via (+ Import) above."
      emptyImportedAr="لا توجد ملصقات مستوردة بعد — اضغط «+ إدراج» لاستيراد ملصقاتك الشفافة."
      emptyImportedEn="No imported stickers yet — tap (+ Import) to add transparent PNG/SVG/WebP stickers."
      categories={STICKER_CATEGORIES}
      builtinItems={BUILTIN_STICKERS}
      customItems={customStickers}
      onImportFiles={(files) => importStickersBatch(files)}
      onItemsAdded={onStickersAdded}
      onDeleteItem={onDeleteSticker}
      onInsertToCanvas={onInsertSticker}
      testIdPrefix="stickers-manager"
    />
  );
};
