import React from 'react';
import { Language, LibraryAssetRecord } from '../types/tayf';
import { BUILTIN_DRAWINGS, importDrawingsBatch } from '../utils/assetStorage';
import { AssetCategoryTab, AssetLibraryPage } from './AssetLibraryPage';

interface DrawingsManagerPageProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  customDrawings: LibraryAssetRecord[];
  onDrawingsAdded: (added: LibraryAssetRecord[]) => void;
  onDeleteDrawing: (id: string) => Promise<void> | void;
  onInsertDrawing: (item: LibraryAssetRecord) => Promise<void> | void;
}

const DRAWING_CATEGORIES: AssetCategoryTab[] = [
  { id: 'all', labelAr: 'الكل', labelEn: 'All' },
  { id: 'geometric', labelAr: 'أشكال هندسية', labelEn: 'Geometric' },
  { id: 'ornaments', labelAr: 'زخارف وإطارات', labelEn: 'Ornaments' },
  { id: 'imported', labelAr: 'مستوردة', labelEn: 'Imported' },
];

export const DrawingsManagerPage: React.FC<DrawingsManagerPageProps> = ({
  open,
  onClose,
  lang,
  customDrawings,
  onDrawingsAdded,
  onDeleteDrawing,
  onInsertDrawing,
}) => {
  return (
    <AssetLibraryPage
      open={open}
      onClose={onClose}
      lang={lang}
      library="drawing"
      titleAr="الرسمات والفيكتور"
      titleEn="Drawings & Vectors"
      accept=".svg,image/svg+xml"
      hintAr={
        <>
          يمكنك تحديد واستيراد عدة ملفات{' '}
          <span dir="ltr" className="inline-block font-mono">SVG</span>{' '}
          دفعة واحدة من زر «+ إدراج» في الأعلى لإدراجها وتلوينها بحرية على اللوحة.
        </>
      }
      hintEn="Select and batch-import multiple SVG vector files via (+ Import) above to insert and recolor freely on canvas."
      emptyImportedAr="لا توجد رسمات SVG مستوردة بعد — اضغط «+ إدراج» لاستيراد ملفاتك."
      emptyImportedEn="No imported SVG drawings yet — tap (+ Import) to add your own."
      categories={DRAWING_CATEGORIES}
      builtinItems={BUILTIN_DRAWINGS}
      customItems={customDrawings}
      onImportFiles={(files) => importDrawingsBatch(files)}
      onItemsAdded={onDrawingsAdded}
      onDeleteItem={onDeleteDrawing}
      onInsertToCanvas={onInsertDrawing}
      testIdPrefix="drawings-manager"
    />
  );
};
