import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILTIN_DRAWINGS,
  BUILTIN_STICKERS,
  buildLayerFromLibraryAsset,
  cleanAssetDisplayName,
  detectStickerFormat,
  filterLibraryAssets,
  formatAssetImportToast,
  isSupportedDrawingFilename,
  isSupportedStickerFilename,
} from './assetStorage';

test('isSupportedDrawingFilename accepts only clean SVG files', () => {
  assert.equal(isSupportedDrawingFilename('arabesque_frame.svg'), true);
  assert.equal(isSupportedDrawingFilename('folder/STAR.SVG'), true);
  assert.equal(isSupportedDrawingFilename('sticker.png'), false);
  assert.equal(isSupportedDrawingFilename('__MACOSX/._frame.svg'), false);
  assert.equal(isSupportedDrawingFilename('.hidden.svg'), false);
});

test('isSupportedStickerFilename accepts SVG, PNG, and WebP files', () => {
  assert.equal(isSupportedStickerFilename('badge.svg'), true);
  assert.equal(isSupportedStickerFilename('stamp.PNG'), true);
  assert.equal(isSupportedStickerFilename('icon.webp'), true);
  assert.equal(isSupportedStickerFilename('notes.txt'), false);
  assert.equal(isSupportedStickerFilename('__MACOSX/._badge.png'), false);
});

test('cleanAssetDisplayName strips extensions and normalizes underscores', () => {
  assert.equal(cleanAssetDisplayName('folder/royal_crown_gold.svg'), 'royal crown gold');
  assert.equal(cleanAssetDisplayName('شعار_طيف_الإبداعي.png'), 'شعار طيف الإبداعي');
  assert.equal(detectStickerFormat('badge.webp', ''), 'webp');
  assert.equal(detectStickerFormat('seal.png', ''), 'png');
  assert.equal(detectStickerFormat('ribbon.svg', ''), 'svg');
});

test('filterLibraryAssets filters drawings and stickers by category accurately', () => {
  assert.equal(filterLibraryAssets(BUILTIN_DRAWINGS, 'all').length, BUILTIN_DRAWINGS.length);
  assert.ok(filterLibraryAssets(BUILTIN_DRAWINGS, 'geometric').every((d) => d.category === 'geometric'));
  assert.ok(filterLibraryAssets(BUILTIN_DRAWINGS, 'ornaments').every((d) => d.category === 'ornaments'));
  assert.equal(filterLibraryAssets(BUILTIN_DRAWINGS, 'imported').length, 0);

  assert.equal(filterLibraryAssets(BUILTIN_STICKERS, 'all').length, BUILTIN_STICKERS.length);
  assert.ok(filterLibraryAssets(BUILTIN_STICKERS, 'badges').every((s) => s.category === 'badges'));
  assert.ok(filterLibraryAssets(BUILTIN_STICKERS, 'icons').every((s) => s.category === 'icons'));
});

test('buildLayerFromLibraryAsset builds centered recolorable vector layer for drawings and image/svg layer for stickers', () => {
  const drawingLayer = buildLayerFromLibraryAsset(BUILTIN_DRAWINGS[0], {
    width: 1080,
    height: 1080,
    activeSlideIndex: 1,
  });
  assert.equal(drawingLayer.type, 'vector');
  assert.equal(drawingLayer.vector?.shapeKind, 'svg');
  assert.equal(drawingLayer.vector?.fillType, 'solid');
  assert.equal(drawingLayer.vector?.fillColor, '#FFB800');
  assert.ok(drawingLayer.x >= 1080);

  const svgStickerLayer = buildLayerFromLibraryAsset(BUILTIN_STICKERS[0], {
    width: 1080,
    height: 1080,
    activeSlideIndex: 0,
  });
  assert.equal(svgStickerLayer.type, 'vector');
  assert.equal(svgStickerLayer.vector?.fillType, 'none');

  const pngStickerLayer = buildLayerFromLibraryAsset(
    {
      id: 'stk_custom_png',
      library: 'sticker',
      category: 'imported',
      name: 'ملصق شفاف',
      kind: 'image',
      format: 'png',
      dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
      width: 500,
      height: 250,
      createdAt: 100,
    },
    { width: 1080, height: 1080, activeSlideIndex: 0 },
  );
  assert.equal(pngStickerLayer.type, 'image');
  assert.equal(pngStickerLayer.image?.naturalWidth, 500);
  assert.equal(pngStickerLayer.image?.naturalHeight, 250);
  assert.equal(pngStickerLayer.width, 420);
  assert.equal(pngStickerLayer.height, 210);
});

test('formatAssetImportToast formats Arabic and English messages cleanly', () => {
  assert.equal(formatAssetImportToast(0, 'drawing', 'ar'), 'لم يتم العثور على ملفات SVG صالحة');
  assert.equal(formatAssetImportToast(1, 'drawing', 'ar'), 'تم إضافة رسمة واحدة بنجاح');
  assert.equal(formatAssetImportToast(2, 'sticker', 'ar'), 'تم إضافة ملصقين بنجاح');
  assert.equal(formatAssetImportToast(3, 'sticker', 'en'), 'Added 3 stickers successfully');
});
