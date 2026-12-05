import { Language, TayfProject } from '../types/tayf';
import { capDimensionsToMaxEdge, MAX_OUTPUT_LONGEST_EDGE } from './imageCropMath';

export interface ImageProjectInput {
  dataUrl: string;
  width: number;
  height: number;
  lang: Language;
  existingCount: number;
  now?: number;
}

export function buildImageSizedProject({
  dataUrl,
  width,
  height,
  lang,
  existingCount,
  now = Date.now(),
}: ImageProjectInput): TayfProject {
  const capped = capDimensionsToMaxEdge(width, height, MAX_OUTPUT_LONGEST_EDGE);
  return {
    id: `proj_${now}`,
    name:
      lang === 'ar'
        ? `تصميم جديد ${existingCount + 1}`
        : `New Design ${existingCount + 1}`,
    createdAt: now,
    updatedAt: now,
    width: capped.width,
    height: capped.height,
    slideCount: 1,
    activeSlideIndex: 0,
    unit: 'px',
    background: {
      type: 'image',
      color: '#101014',
      imageDataUrl: dataUrl,
      imageWidth: capped.width,
      imageHeight: capped.height,
    },
    layers: [],
  };
}
