import { Language, SavedPaletteRecord } from '../types/tayf';

export const DEFAULT_PALETTE_COLORS: string[] = [
  '#FFB800',
  '#09090B',
  '#FFFFFF',
  '#E59400',
  '#3F3F46',
];

export function formatPaletteCountBadge(count: number, lang: Language): string {
  if (lang === 'ar') {
    return `${count} لوحة`;
  }
  return count === 1 ? '1 palette' : `${count} palettes`;
}

export function normalizeHexLabel(raw: string): string {
  const trimmed = raw.trim().toUpperCase();
  if (!trimmed) return '#000000';
  return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
}

export function buildNewPaletteRecord(
  name: string,
  colors: string[],
  timestamp: number = Date.now(),
): SavedPaletteRecord | null {
  const trimmedName = name.trim();
  if (!trimmedName) return null;

  const normalizedColors = (colors.length > 0 ? colors : DEFAULT_PALETTE_COLORS).map(normalizeHexLabel);

  return {
    id: `pal_${timestamp}`,
    name: trimmedName,
    colors: normalizedColors,
    createdAt: timestamp,
  };
}
