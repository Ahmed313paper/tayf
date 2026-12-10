import { Layer, LayerType, TextStyle } from '../types/tayf';
import { applyArabicKashida, computeArcCharacterPositions } from './geometry';

export interface SelectionPadding {
  x: number;
  y: number;
  screenPadX: number;
  screenPadY: number;
}

/**
 * Computes zoom-compensated visual clearance around a text layer's glyphs
 * so the golden selection frame and resize handles sit cleanly outside letters
 * (16px horizontal within 14-18px, 12px vertical within 10-14px screen-space).
 */
export function computeTextSelectionPadding(scale: number): SelectionPadding {
  const safeScale = Math.max(0.08, Number.isFinite(scale) ? scale : 1);
  const screenPadX = 16;
  const screenPadY = 12;
  return {
    x: screenPadX / safeScale,
    y: screenPadY / safeScale,
    screenPadX,
    screenPadY,
  };
}

export interface DoubleTapState {
  lastTapTime: number;
  lastTapLayerId: string | null;
}

export interface DoubleTapCandidate {
  layerId: string;
  layerType: LayerType;
  locked: boolean;
  wasSelectedOnDown: boolean;
  downX: number;
  downY: number;
  downTime: number;
}

/**
 * Pure two-step pointer tap state machine:
 * 1) Single tap on unselected text selects it without opening edit mode.
 * 2) Double-tap on already-selected text within 320ms (<10px drift) opens Text Edit Mode.
 */
export function evaluateTextLayerDoubleTap(
  state: DoubleTapState,
  candidate: DoubleTapCandidate | null,
  upX: number,
  upY: number,
  now: number,
  options: { maxIntervalMs?: number; maxDriftPx?: number; maxTapDurationMs?: number } = {},
): { shouldOpenEdit: boolean; nextState: DoubleTapState } {
  const maxIntervalMs = options.maxIntervalMs ?? 320;
  const maxDriftPx = options.maxDriftPx ?? 10;
  const maxTapDurationMs = options.maxTapDurationMs ?? 450;

  const cleared: DoubleTapState = { lastTapTime: 0, lastTapLayerId: null };

  if (!candidate || candidate.layerType !== 'text' || candidate.locked) {
    return { shouldOpenEdit: false, nextState: cleared };
  }

  const drift = Math.hypot(upX - candidate.downX, upY - candidate.downY);
  const tapDuration = now - candidate.downTime;
  if (drift >= maxDriftPx || tapDuration > maxTapDurationMs) {
    return { shouldOpenEdit: false, nextState: cleared };
  }

  if (!candidate.wasSelectedOnDown) {
    return { shouldOpenEdit: false, nextState: cleared };
  }

  if (
    state.lastTapLayerId === candidate.layerId &&
    state.lastTapTime > 0 &&
    now - state.lastTapTime <= maxIntervalMs
  ) {
    return { shouldOpenEdit: true, nextState: cleared };
  }

  return {
    shouldOpenEdit: false,
    nextState: {
      lastTapTime: now,
      lastTapLayerId: candidate.layerId,
    },
  };
}

export interface LineMetricsResult {
  width: number;
  ascent: number;
  descent: number;
}

export type TextMeasureFn = (segment: string) => LineMetricsResult;

export interface TextMeasureOptions {
  maxAutoWidth?: number;
  fixedWidth?: number;
  minWidth?: number;
  measureFn?: TextMeasureFn;
  domMeasureFn?: (innerMaxWidth: number, fixedInnerWidth?: number) => {
    width: number;
    height: number;
    naturalWidth: number;
  } | null;
}

export interface TextBoxMeasurement {
  width: number;
  height: number;
  wrappedLines: string[];
  naturalSingleLineWidth: number;
}

export function wrapParagraphLines(
  text: string,
  maxInnerWidth: number,
  measureWidth: (s: string) => number,
): string[] {
  const rawParagraphs = text.split('\n');
  const wrapped: string[] = [];

  for (const para of rawParagraphs) {
    if (para.length === 0) {
      wrapped.push('');
      continue;
    }

    if (measureWidth(para) <= maxInnerWidth) {
      wrapped.push(para);
      continue;
    }

    // Split preserving word boundaries while falling back to character breaks for long tokens
    const tokens = para.match(/\S+\s*|\s+/g) ?? [para];
    let currentLine = '';

    for (const token of tokens) {
      const candidate = currentLine + token;
      const trimmedCandidate = candidate.replace(/\s+$/, '');
      if (!currentLine || measureWidth(trimmedCandidate || candidate) <= maxInnerWidth) {
        currentLine = candidate;
      } else {
        const trimmedLine = currentLine.replace(/\s+$/, '');
        if (trimmedLine.length > 0) {
          wrapped.push(trimmedLine);
        }
        const cleanToken = token.trimStart();
        if (measureWidth(cleanToken.replace(/\s+$/, '')) <= maxInnerWidth) {
          currentLine = cleanToken;
        } else {
          // Break oversized single word across lines cleanly
          let chunk = '';
          for (const ch of Array.from(cleanToken)) {
            if (chunk && measureWidth(chunk + ch) > maxInnerWidth) {
              wrapped.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          currentLine = chunk;
        }
      }
    }

    const tail = currentLine.replace(/\s+$/, '');
    if (tail.length > 0 || wrapped.length === 0) {
      wrapped.push(tail);
    }
  }

  return wrapped.length > 0 ? wrapped : [''];
}

/**
 * Pure core computation for multi-line wrapped text bounding dimensions,
 * accounting for fontBoundingBoxAscent + fontBoundingBoxDescent, Arabic diacritics,
 * lineHeight, letterSpacing, strokeWidth, pill box padding, and curved arcs.
 */
export function computeTextBoxDimensionsCore(
  rawText: string,
  style: TextStyle,
  options: TextMeasureOptions = {},
): TextBoxMeasurement {
  const shaped = applyArabicKashida(rawText || '', style.kashidaLevel);
  const displayText = shaped.length > 0 ? shaped : ' ';
  const fontSize = Math.max(12, style.fontSize || 48);
  const lineHeight = Math.max(0.85, style.lineHeight || 1.25);
  const letterSpacing = style.letterSpacing || 0;
  const strokeExtra = Math.max(0, style.strokeWidth || 0) * 2;
  const pillPadX = style.pillBgEnabled ? Math.max(0, style.pillBgPaddingX || 0) * 2 : 0;
  const pillPadY = style.pillBgEnabled ? Math.max(0, style.pillBgPaddingY || 0) * 2 : 0;
  const innerMarginX = 24; // 12px horizontal breathing inside text box
  const innerMarginY = Math.max(10, Math.ceil(fontSize * 0.22));

  const extraW = pillPadX + strokeExtra + innerMarginX;
  const extraH = pillPadY + strokeExtra + innerMarginY;

  const fallbackMeasure: TextMeasureFn = (segment) => {
    const chars = Array.from(segment);
    let unitSum = 0;
    for (const ch of chars) {
      if (ch === ' ') unitSum += 0.32;
      else if (/[\u064B-\u065F\u0670]/.test(ch)) unitSum += 0; // combining Arabic diacritics add 0 width
      else if (/[\u0600-\u06FF]/.test(ch)) unitSum += 0.56;
      else if (/[MW@&#%]/.test(ch)) unitSum += 0.85;
      else if (/[ijlI1!.,:;|]/.test(ch)) unitSum += 0.34;
      else unitSum += 0.58;
    }
    const spacingTotal = Math.max(0, chars.length - 1) * letterSpacing;
    return {
      width: unitSum * fontSize + spacingTotal,
      ascent: fontSize * 0.96,
      descent: fontSize * 0.42,
    };
  };

  const measureFn = options.measureFn ?? fallbackMeasure;
  const measureWidth = (segment: string) => Math.max(0, measureFn(segment).width);

  const isCurved = Math.abs(style.curveAngle) >= 2 && !displayText.includes('\n');
  if (isCurved) {
    const approxTextWidth = Math.max(160, measureWidth(displayText));
    const radiusBase = Math.max(120, approxTextWidth * 0.55);
    const arc = computeArcCharacterPositions(displayText, style.curveAngle, radiusBase);
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const pt of arc) {
      if (pt.xOffset < minX) minX = pt.xOffset;
      if (pt.xOffset > maxX) maxX = pt.xOffset;
      if (pt.yOffset < minY) minY = pt.yOffset;
      if (pt.yOffset > maxY) maxY = pt.yOffset;
    }
    const spanW = Number.isFinite(minX) ? maxX - minX : 0;
    const spanH = Number.isFinite(minY) ? maxY - minY : 0;
    const width = Math.max(options.minWidth ?? 96, Math.ceil(spanW + fontSize * 1.8 + extraW));
    const height = Math.max(Math.ceil(fontSize * 1.8 + extraH), Math.ceil(spanH + fontSize * 1.8 + extraH));
    return {
      width: options.fixedWidth ? Math.max(options.fixedWidth, options.minWidth ?? 48) : width,
      height,
      wrappedLines: [displayText],
      naturalSingleLineWidth: width,
    };
  }

  const rawLines = displayText.split('\n');
  const widestRawLine = rawLines.reduce((acc, line) => Math.max(acc, measureWidth(line)), 0);
  const naturalSingleLineWidth = Math.max(options.minWidth ?? 64, Math.ceil(widestRawLine + extraW));

  const maxAutoW = Math.max(options.minWidth ?? 160, options.maxAutoWidth ?? 860);
  const targetOuterMaxW = options.fixedWidth
    ? Math.max(options.minWidth ?? 48, options.fixedWidth)
    : maxAutoW;
  const innerWrapLimit = Math.max(24, targetOuterMaxW - extraW);

  const wrappedLines = wrapParagraphLines(displayText, innerWrapLimit, measureWidth);

  let maxWrappedW = 0;
  let maxAscent = fontSize * 0.92;
  let maxDescent = fontSize * 0.38;

  // Probe reference Arabic + Latin glyphs with tall ascenders, deep descenders, and tashkeel
  const refMetrics = measureFn('أبجدية طَيفْ ً ٌ ٍ لإ Agy');
  maxAscent = Math.max(maxAscent, refMetrics.ascent);
  maxDescent = Math.max(maxDescent, refMetrics.descent);

  for (const line of wrappedLines) {
    const m = measureFn(line || ' ');
    if (m.width > maxWrappedW) maxWrappedW = m.width;
    if (m.ascent > maxAscent) maxAscent = m.ascent;
    if (m.descent > maxDescent) maxDescent = m.descent;
  }

  const linePitch = fontSize * lineHeight;
  const glyphBoxHeight = Math.max(maxAscent + maxDescent, fontSize * 1.42);

  let innerContentW = Math.max(fontSize * 0.8, maxWrappedW);
  let innerContentH =
    wrappedLines.length <= 1
      ? Math.max(glyphBoxHeight, linePitch)
      : (wrappedLines.length - 1) * linePitch + glyphBoxHeight;

  let finalNaturalWidth = naturalSingleLineWidth;
  if (options.domMeasureFn) {
    const domRes = options.domMeasureFn(
      innerWrapLimit,
      options.fixedWidth ? Math.max(24, options.fixedWidth - extraW) : undefined,
    );
    if (domRes) {
      innerContentW = Math.max(innerContentW, domRes.width);
      innerContentH = Math.max(innerContentH, domRes.height);
      finalNaturalWidth = Math.max(finalNaturalWidth, Math.ceil(domRes.naturalWidth + extraW));
    }
  }

  const computedWidth = options.fixedWidth
    ? Math.max(options.minWidth ?? 48, Math.round(options.fixedWidth))
    : Math.max(options.minWidth ?? 64, Math.min(maxAutoW, Math.ceil(innerContentW + extraW)));

  const computedHeight = Math.max(
    Math.ceil(glyphBoxHeight + extraH),
    Math.ceil(innerContentH + extraH),
  );

  return {
    width: computedWidth,
    height: computedHeight,
    wrappedLines,
    naturalSingleLineWidth: finalNaturalWidth,
  };
}

let cachedMeasureCanvas: HTMLCanvasElement | null = null;
let cachedDomProbe: HTMLDivElement | null = null;

function buildCanvasFontString(style: TextStyle): string {
  return `${style.fontStyle || 'normal'} ${style.fontWeight || 700} ${style.fontSize || 48}px "${style.fontFamily || 'Cairo'}", "Cairo", sans-serif`;
}

function measureLineInBrowserCanvas(segment: string, style: TextStyle): LineMetricsResult {
  if (!cachedMeasureCanvas && typeof document !== 'undefined') {
    cachedMeasureCanvas = document.createElement('canvas');
  }
  const ctx = cachedMeasureCanvas?.getContext('2d');
  if (!ctx) {
    return {
      width: segment.length * style.fontSize * 0.56,
      ascent: style.fontSize * 0.96,
      descent: style.fontSize * 0.42,
    };
  }

  ctx.font = buildCanvasFontString(style);
  const ctxAny = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  const supportsLetterSpacing = typeof ctxAny.letterSpacing === 'string';
  if (supportsLetterSpacing) {
    ctxAny.letterSpacing = `${style.letterSpacing || 0}px`;
  }

  const m = ctx.measureText(segment || ' ');
  const charCount = Array.from(segment).length;
  const fallbackSpacing =
    !supportsLetterSpacing && style.letterSpacing ? Math.max(0, charCount - 1) * style.letterSpacing : 0;

  const ascent = Math.max(
    m.fontBoundingBoxAscent || 0,
    m.actualBoundingBoxAscent || 0,
    style.fontSize * 0.92,
  );
  const descent = Math.max(
    m.fontBoundingBoxDescent || 0,
    m.actualBoundingBoxDescent || 0,
    style.fontSize * 0.38,
  );

  return {
    width: m.width + fallbackSpacing,
    ascent,
    descent,
  };
}

function measureTextInBrowserDom(
  shapedText: string,
  style: TextStyle,
  innerMaxWidth: number,
  fixedInnerWidth?: number,
): { width: number; height: number; naturalWidth: number } | null {
  if (typeof document === 'undefined' || !document.body) return null;

  if (!cachedDomProbe) {
    cachedDomProbe = document.createElement('div');
    cachedDomProbe.setAttribute('aria-hidden', 'true');
    cachedDomProbe.style.position = 'fixed';
    cachedDomProbe.style.left = '-99999px';
    cachedDomProbe.style.top = '-99999px';
    cachedDomProbe.style.visibility = 'hidden';
    cachedDomProbe.style.pointerEvents = 'none';
    cachedDomProbe.style.margin = '0';
    cachedDomProbe.style.padding = '0';
    cachedDomProbe.style.boxSizing = 'border-box';
    document.body.appendChild(cachedDomProbe);
  }

  const el = cachedDomProbe;
  el.setAttribute('dir', 'auto');
  el.style.fontFamily = `"${style.fontFamily || 'Cairo'}", "Cairo", sans-serif`;
  el.style.fontSize = `${style.fontSize || 48}px`;
  el.style.fontWeight = String(style.fontWeight || 700);
  el.style.fontStyle = style.fontStyle || 'normal';
  el.style.lineHeight = String(style.lineHeight || 1.25);
  el.style.letterSpacing = `${style.letterSpacing || 0}px`;
  el.style.textAlign = style.align || 'center';
  el.style.wordBreak = 'break-word';
  el.textContent = shapedText.length > 0 ? shapedText : ' ';

  // Measure unconstrained single/explicit-newline natural width first
  el.style.whiteSpace = 'pre';
  el.style.width = 'auto';
  el.style.maxWidth = 'none';
  const naturalWidth = el.getBoundingClientRect().width;

  // Measure actual wrapped box dimensions matching CanvasViewport DOM rendering
  el.style.whiteSpace = 'pre-wrap';
  if (fixedInnerWidth) {
    el.style.width = `${fixedInnerWidth}px`;
    el.style.maxWidth = `${fixedInnerWidth}px`;
  } else {
    el.style.width = 'fit-content';
    el.style.maxWidth = `${innerMaxWidth}px`;
  }

  const rect = el.getBoundingClientRect();
  return {
    width: Math.ceil(rect.width),
    height: Math.ceil(rect.height),
    naturalWidth: Math.ceil(naturalWidth),
  };
}

/**
 * Browser-ready measurement wrapper combining Canvas 2D font metrics
 * (`fontBoundingBoxAscent` + `fontBoundingBoxDescent`) and offscreen DOM layout.
 */
export function measureTextLayerDimensions(
  rawText: string,
  style: TextStyle,
  options: { maxAutoWidth?: number; fixedWidth?: number; minWidth?: number } = {},
): TextBoxMeasurement {
  const shaped = applyArabicKashida(rawText || '', style.kashidaLevel);
  return computeTextBoxDimensionsCore(rawText, style, {
    ...options,
    measureFn: (seg) => measureLineInBrowserCanvas(seg, style),
    domMeasureFn: (innerMaxW, fixedInnerW) =>
      measureTextInBrowserDom(shaped, style, innerMaxW, fixedInnerW),
  });
}

/**
 * Computes an auto-fitted center-preserving patch `{ x, y, width, height }`
 * whenever a text layer's content or typography style changes.
 */
export function computeAutoFitTextPatch(
  layer: Layer,
  nextText: string,
  nextStyle: TextStyle,
  projectWidth: number,
  options: { forceAutoWidth?: boolean; fixedWidth?: number } = {},
): Partial<Layer> {
  const maxAutoWidth = Math.max(240, Math.round(projectWidth * 0.84));
  const currentMeasure = measureTextLayerDimensions(layer.text ?? '', layer.textStyle ?? nextStyle, {
    maxAutoWidth,
  });

  // Preserve manual wrapped column width if the user had previously narrowed the box
  const wasManuallyNarrowed =
    !options.forceAutoWidth &&
    !options.fixedWidth &&
    layer.width < currentMeasure.naturalSingleLineWidth - 18 &&
    layer.width >= 96;

  const nextMetrics = measureTextLayerDimensions(nextText, nextStyle, {
    maxAutoWidth,
    fixedWidth: options.fixedWidth ?? (wasManuallyNarrowed ? layer.width : undefined),
    minWidth: 72,
  });

  const cx = layer.x + layer.width / 2;
  const cy = layer.y + layer.height / 2;

  return {
    width: nextMetrics.width,
    height: nextMetrics.height,
    x: Math.round(cx - nextMetrics.width / 2),
    y: Math.round(cy - nextMetrics.height / 2),
  };
}
