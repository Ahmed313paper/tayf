import test from 'node:test';
import assert from 'node:assert/strict';
import { buildImageSizedProject } from './projectFactory';

test('buildImageSizedProject preserves aspect ratio and sets full-bleed image background', () => {
  const proj = buildImageSizedProject({
    dataUrl: 'data:image/jpeg;base64,abc',
    width: 1200,
    height: 1600,
    lang: 'ar',
    existingCount: 4,
    now: 1700000000000,
  });

  assert.equal(proj.id, 'proj_1700000000000');
  assert.equal(proj.name, 'تصميم جديد 5');
  assert.equal(proj.width, 1200);
  assert.equal(proj.height, 1600);
  assert.equal(proj.slideCount, 1);
  assert.equal(proj.background.type, 'image');
  assert.equal(proj.background.imageDataUrl, 'data:image/jpeg;base64,abc');
  assert.equal(proj.background.imageWidth, 1200);
  assert.equal(proj.background.imageHeight, 1600);
  assert.equal(proj.layers.length, 0);
});

test('buildImageSizedProject caps longest edge at 2048px while preserving aspect ratio', () => {
  const proj = buildImageSizedProject({
    dataUrl: 'data:image/png;base64,xyz',
    width: 4096,
    height: 2048,
    lang: 'en',
    existingCount: 2,
    now: 1700000000001,
  });

  assert.equal(proj.name, 'New Design 3');
  assert.equal(proj.width, 2048);
  assert.equal(proj.height, 1024);
  assert.equal(proj.background.imageWidth, 2048);
  assert.equal(proj.background.imageHeight, 1024);
});
