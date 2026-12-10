import test from 'node:test';
import assert from 'node:assert/strict';
import { TextStyle } from '../types/tayf';
import {
  computeTextBoxDimensionsCore,
  computeTextSelectionPadding,
  DoubleTapCandidate,
  DoubleTapState,
  evaluateTextLayerDoubleTap,
} from './textMetrics';

const BASE_STYLE: TextStyle = {
  fontFamily: 'Cairo',
  fontSize: 56,
  fontWeight: 700,
  fontStyle: 'normal',
  color: '#FFFFFF',
  fillType: 'solid',
  gradientStops: [
    { offset: 0, color: '#FFB800' },
    { offset: 100, color: '#FF6B00' },
  ],
  gradientAngle: 135,
  strokeWidth: 0,
  strokeColor: '#000000',
  shadowBlur: 0,
  shadowColor: 'rgba(0,0,0,0.45)',
  shadowOffsetX: 0,
  shadowOffsetY: 4,
  innerShadowBlur: 0,
  innerShadowColor: 'rgba(0,0,0,0.35)',
  outerGlowBlur: 0,
  outerGlowColor: '#FFB800',
  curveAngle: 0,
  pillBgEnabled: false,
  pillBgColor: '#FFB800',
  pillBgRadius: 18,
  pillBgPaddingX: 28,
  pillBgPaddingY: 14,
  letterSpacing: 0,
  lineHeight: 1.25,
  align: 'center',
  kashidaLevel: 0,
};

test('computeTextSelectionPadding provides 14-18px H and 10-14px V screen-space clearance across zoom levels', () => {
  const lowZoom = computeTextSelectionPadding(0.21);
  assert.ok(lowZoom.screenPadX >= 14 && lowZoom.screenPadX <= 18);
  assert.ok(lowZoom.screenPadY >= 10 && lowZoom.screenPadY <= 14);
  assert.ok(Math.abs(lowZoom.x * 0.21 - lowZoom.screenPadX) < 0.01);
  assert.ok(Math.abs(lowZoom.y * 0.21 - lowZoom.screenPadY) < 0.01);

  const highZoom = computeTextSelectionPadding(2.0);
  assert.equal(highZoom.x, 8);
  assert.equal(highZoom.y, 6);
});

test('computeTextBoxDimensionsCore auto-fits wrapped multi-line Arabic text and accounts for ascenders/descenders/lineHeight', () => {
  const single = computeTextBoxDimensionsCore('طيف', BASE_STYLE, { maxAutoWidth: 800 });
  const multi = computeTextBoxDimensionsCore(
    'أهلاً بكم في استوديو طَيف للتصميم العربي الاحترافي\nالسطر الثاني مع تشكيل كامل',
    BASE_STYLE,
    { maxAutoWidth: 420 },
  );

  assert.ok(multi.wrappedLines.length >= 3);
  assert.ok(multi.height > single.height * 2, `Expected multi-line height ${multi.height} to exceed single-line ${single.height}`);
  assert.ok(multi.width <= 420);

  // Larger lineHeight and fontBoundingBoxAscent+Descent prevent bottom-line clipping
  const tallerLineHeight = computeTextBoxDimensionsCore(
    'سطر أول\nسطر ثاني\nسطر ثالث',
    { ...BASE_STYLE, lineHeight: 1.8 },
    { maxAutoWidth: 800 },
  );
  const tighterLineHeight = computeTextBoxDimensionsCore(
    'سطر أول\nسطر ثاني\nسطر ثالث',
    { ...BASE_STYLE, lineHeight: 1.0 },
    {
      maxAutoWidth: 800,
      measureFn: (seg) => ({
        width: seg.length * 28,
        ascent: 68,
        descent: 34,
      }),
    },
  );
  assert.ok(tallerLineHeight.height > single.height * 2.5);
  // Single-line pitch = 56*1.0 = 56, total span = 2*56 + (68+34) = 214 + padding
  assert.ok(tighterLineHeight.height >= 214);
});

test('computeTextBoxDimensionsCore expands height when fixedWidth wraps text narrower and accounts for pill padding/stroke', () => {
  const wide = computeTextBoxDimensionsCore('Tayf Creative Studio Title Layout', BASE_STYLE, {
    fixedWidth: 700,
  });
  const narrow = computeTextBoxDimensionsCore('Tayf Creative Studio Title Layout', BASE_STYLE, {
    fixedWidth: 220,
  });
  assert.equal(narrow.width, 220);
  assert.ok(narrow.wrappedLines.length > wide.wrappedLines.length);
  assert.ok(narrow.height > wide.height);

  const pillAndStroke = computeTextBoxDimensionsCore('طيف', {
    ...BASE_STYLE,
    pillBgEnabled: true,
    pillBgPaddingX: 30,
    pillBgPaddingY: 20,
    strokeWidth: 6,
  });
  const plain = computeTextBoxDimensionsCore('طيف', BASE_STYLE);
  assert.ok(pillAndStroke.width >= plain.width + 72);
  assert.ok(pillAndStroke.height >= plain.height + 52);
});

test('evaluateTextLayerDoubleTap enforces single-tap select then double-tap edit within 320ms and <10px drift', () => {
  const empty: DoubleTapState = { lastTapTime: 0, lastTapLayerId: null };
  const makeCandidate = (overrides: Partial<DoubleTapCandidate> = {}): DoubleTapCandidate => ({
    layerId: 'txt_1',
    layerType: 'text',
    locked: false,
    wasSelectedOnDown: true,
    downX: 200,
    downY: 300,
    downTime: 1000,
    ...overrides,
  });

  // 1. Unselected text single tap -> selects only, never opens edit mode or arms timer
  const tapUnselected = evaluateTextLayerDoubleTap(
    empty,
    makeCandidate({ wasSelectedOnDown: false, downTime: 1000 }),
    201,
    301,
    1040,
  );
  assert.equal(tapUnselected.shouldOpenEdit, false);
  assert.deepEqual(tapUnselected.nextState, empty);

  // Even a second quick tap right after unselected tap only counts as the 1st selected tap
  const firstSelectedTap = evaluateTextLayerDoubleTap(
    tapUnselected.nextState,
    makeCandidate({ wasSelectedOnDown: true, downTime: 1120 }),
    202,
    301,
    1150,
  );
  assert.equal(firstSelectedTap.shouldOpenEdit, false);
  assert.equal(firstSelectedTap.nextState.lastTapLayerId, 'txt_1');

  // 2. Second consecutive tap while selected within 320ms and <10px drift -> opens edit!
  const secondSelectedTap = evaluateTextLayerDoubleTap(
    firstSelectedTap.nextState,
    makeCandidate({ wasSelectedOnDown: true, downX: 204, downY: 303, downTime: 1320 }),
    206,
    305,
    1360,
  );
  assert.equal(secondSelectedTap.shouldOpenEdit, true);
  assert.deepEqual(secondSelectedTap.nextState, empty);

  // 3. Too slow (>320ms) -> resets to new 1st tap without opening
  const slowTap = evaluateTextLayerDoubleTap(
    firstSelectedTap.nextState,
    makeCandidate({ wasSelectedOnDown: true, downTime: 1520 }),
    202,
    301,
    1550,
  );
  assert.equal(slowTap.shouldOpenEdit, false);
  assert.equal(slowTap.nextState.lastTapTime, 1550);

  // 4. Drag drift >= 10px -> never opens edit and clears tap state
  const dragged = evaluateTextLayerDoubleTap(
    firstSelectedTap.nextState,
    makeCandidate({ wasSelectedOnDown: true, downX: 200, downY: 300, downTime: 1200 }),
    212,
    300,
    1260,
  );
  assert.equal(dragged.shouldOpenEdit, false);
  assert.deepEqual(dragged.nextState, empty);

  // 5. Locked text layer -> never opens edit
  const lockedTap = evaluateTextLayerDoubleTap(
    firstSelectedTap.nextState,
    makeCandidate({ locked: true, wasSelectedOnDown: true, downTime: 1200 }),
    200,
    300,
    1240,
  );
  assert.equal(lockedTap.shouldOpenEdit, false);
});
