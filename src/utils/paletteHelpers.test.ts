import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildNewPaletteRecord,
  DEFAULT_PALETTE_COLORS,
  formatPaletteCountBadge,
  normalizeHexLabel,
} from './paletteHelpers';

test('formatPaletteCountBadge formats Arabic and English counts cleanly', () => {
  assert.equal(formatPaletteCountBadge(3, 'ar'), '3 لوحة');
  assert.equal(formatPaletteCountBadge(0, 'ar'), '0 لوحة');
  assert.equal(formatPaletteCountBadge(1, 'en'), '1 palette');
  assert.equal(formatPaletteCountBadge(3, 'en'), '3 palettes');
});

test('normalizeHexLabel ensures leading hash and uppercase hex', () => {
  assert.equal(normalizeHexLabel('ff6b00'), '#FF6B00');
  assert.equal(normalizeHexLabel(' #991b1b '), '#991B1B');
  assert.equal(normalizeHexLabel(''), '#000000');
});

test('buildNewPaletteRecord rejects blank names and normalizes colors', () => {
  assert.equal(buildNewPaletteRecord('   ', ['#ffb800'], 1000), null);

  const created = buildNewPaletteRecord('  لوحة الغروب  ', ['ff6b00', '#fef3c7'], 1700000000000);
  assert.deepEqual(created, {
    id: 'pal_1700000000000',
    name: 'لوحة الغروب',
    colors: ['#FF6B00', '#FEF3C7'],
    createdAt: 1700000000000,
  });

  const fallbackColors = buildNewPaletteRecord('Default', [], 42);
  assert.deepEqual(fallbackColors?.colors, DEFAULT_PALETTE_COLORS);
});
