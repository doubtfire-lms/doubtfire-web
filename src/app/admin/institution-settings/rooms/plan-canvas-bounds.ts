import {PlanPoint} from 'src/app/api/services/campus-locations.service';

export const PLAN_SIZE = 1000;
const SAMPLE_SIZE = 640;
const FIT_MARGIN = 25;
const MAX_CACHED_IMAGES = 32;

export interface PlanBounds extends PlanPoint {
  width: number;
  height: number;
}

export interface PlanImage {
  url: string | null;
  rotation: number;
  scale: number;
  offset_x: number;
  offset_y: number;
  opacity: number;
}

const fullPlan = {x: 0, y: 0, width: PLAN_SIZE, height: PLAN_SIZE};
const fullImageEdges: PlanPoint[] = [
  {x: 0, y: 0},
  {x: PLAN_SIZE, y: 0},
  {x: 0, y: PLAN_SIZE},
  {x: PLAN_SIZE, y: PLAN_SIZE},
];
const imageEdges: Map<string, Promise<PlanPoint[] | null>> = new Map();

export function measurePlanImage(url: string): Promise<PlanPoint[] | null> {
  const cached = imageEdges.get(url);
  if (cached !== undefined) {
    return cached;
  }
  if (imageEdges.size >= MAX_CACHED_IMAGES) {
    const oldest = imageEdges.keys().next().value;
    if (oldest) {
      imageEdges.delete(oldest);
    }
  }
  // A failed or unreadable image still has a usable viewport.
  const measurement = sampleImageEdges(url).catch(() => null);
  imageEdges.set(url, measurement);
  return measurement;
}

async function sampleImageEdges(url: string): Promise<PlanPoint[] | null> {
  const image = new Image();
  image.src = url;
  await image.decode();

  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const context = canvas.getContext('2d');
  const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
  if (!context || longestSide === 0) {
    return null;
  }

  // Match the canvas image's xMidYMid meet placement without inserting any SVG markup.
  const scale = SAMPLE_SIZE / longestSide;
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  context.drawImage(image, (SAMPLE_SIZE - width) / 2, (SAMPLE_SIZE - height) / 2, width, height);
  const pixels = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data;
  const step = PLAN_SIZE / SAMPLE_SIZE;
  const points: PlanPoint[] = [];

  // The extremes of each painted row are enough to find the bounds after rotation.
  for (let row = 0; row < SAMPLE_SIZE; row++) {
    const alphaOffset = row * SAMPLE_SIZE * 4 + 3;
    let left = 0;
    let right = SAMPLE_SIZE - 1;
    while (left < SAMPLE_SIZE && pixels[alphaOffset + left * 4] === 0) {
      left++;
    }
    if (left === SAMPLE_SIZE) {
      continue;
    }
    while (pixels[alphaOffset + right * 4] === 0) {
      right--;
    }
    const x1 = left * step;
    const x2 = (right + 1) * step;
    const y1 = row * step;
    const y2 = (row + 1) * step;
    points.push({x: x1, y: y1}, {x: x1, y: y2}, {x: x2, y: y1}, {x: x2, y: y2});
  }
  return points;
}

export function planContentBounds(
  images: PlanImage[],
  edgesByImage: ReadonlyMap<string, PlanPoint[] | null>,
  mask: PlanPoint[],
  project?: (point: PlanPoint) => PlanPoint,
): PlanBounds {
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  const include = (x: number, y: number) => {
    const projected = project?.({x, y});
    left = Math.min(left, projected?.x ?? x);
    top = Math.min(top, projected?.y ?? y);
    right = Math.max(right, projected?.x ?? x);
    bottom = Math.max(bottom, projected?.y ?? y);
  };

  if (mask.length >= 3) {
    for (const point of mask) {
      include(point.x * PLAN_SIZE, point.y * PLAN_SIZE);
    }
  } else {
    for (const image of images) {
      if (!image.url || image.opacity === 0 || !(image.scale > 0)) {
        continue;
      }
      const angle = (image.rotation * Math.PI) / 180;
      const cos = Math.cos(angle) * image.scale;
      const sin = Math.sin(angle) * image.scale;
      const half = PLAN_SIZE / 2;
      const centerX = half + image.offset_x * PLAN_SIZE;
      const centerY = half + image.offset_y * PLAN_SIZE;

      for (const {x, y} of edgesByImage.get(image.url) ?? fullImageEdges) {
        include(
          centerX + (x - half) * cos - (y - half) * sin,
          centerY + (x - half) * sin + (y - half) * cos,
        );
      }
    }
  }

  if (!Number.isFinite(left) || right <= left || bottom <= top) {
    return project ? projectPlanFrame(fullPlan, project) : fullPlan;
  }
  return {x: left, y: top, width: right - left, height: bottom - top};
}

export function projectPlanFrame(
  {x, y, width, height}: PlanBounds,
  project: (point: PlanPoint) => PlanPoint,
): PlanBounds {
  const corners = [
    {x, y},
    {x: x + width, y},
    {x, y: y + height},
    {x: x + width, y: y + height},
  ].map(project);
  const horizontal = corners.map((point) => point.x);
  const vertical = corners.map((point) => point.y);
  const left = Math.min(...horizontal);
  const top = Math.min(...vertical);
  return {
    x: left,
    y: top,
    width: Math.max(...horizontal) - left,
    height: Math.max(...vertical) - top,
  };
}

export function paddedPlanFrame(
  bounds: PlanBounds,
  viewport: Pick<PlanBounds, 'width' | 'height'>,
  leftInset = 0,
): PlanBounds {
  const {width, height} = viewport;
  const availableWidth = width - leftInset;
  if (availableWidth <= FIT_MARGIN * 2 || height <= FIT_MARGIN * 2) {
    return bounds;
  }

  const pixelsPerUnit = Math.min(
    (availableWidth - FIT_MARGIN * 2) / bounds.width,
    (height - FIT_MARGIN * 2) / bounds.height,
  );
  const frameWidth = width / pixelsPerUnit;
  const frameHeight = height / pixelsPerUnit;
  return {
    x: bounds.x + (bounds.width - frameWidth - leftInset / pixelsPerUnit) / 2,
    y: bounds.y + (bounds.height - frameHeight) / 2,
    width: frameWidth,
    height: frameHeight,
  };
}
