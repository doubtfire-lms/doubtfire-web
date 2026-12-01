import {FloorPlanData} from '@robinweitzel/floor-planner';

export type SvgShapeKind = 'unclassified' | 'wall' | 'door' | 'table' | 'ignore';

export interface SvgShape {
  id: string;
  path: string;
  transform: string;
  kind: SvgShapeKind;
  objectId?: string;
  translateX?: number;
  translateY?: number;
}

export interface SvgLayer {
  id: string;
  name: string;
  viewBox: string;
  hitWidth: number;
  shapes: SvgShape[];
}

export interface FloorPlanExport extends FloorPlanData {
  svgLayers: SvgLayer[];
  imageScale?: number;
}

const NUMBER_PATTERN = /[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g;

function numbers(value: string): number[] {
  return [...value.matchAll(NUMBER_PATTERN)].map((match) => Number(match[0]));
}

function attribute(element: Element, name: string, fallback = 0): number {
  const value = Number.parseFloat(element.getAttribute(name) ?? '');
  return Number.isFinite(value) ? value : fallback;
}

function pathForElement(element: Element): string {
  const tag = element.localName.toLowerCase();
  if (tag === 'path') {
    return element.getAttribute('d') ?? '';
  }
  if (tag === 'line') {
    return `M${attribute(element, 'x1')} ${attribute(element, 'y1')}L${attribute(element, 'x2')} ${attribute(element, 'y2')}`;
  }
  if (tag === 'polyline' || tag === 'polygon') {
    const coordinates = numbers(element.getAttribute('points') ?? '');
    if (coordinates.length < 4) {
      return '';
    }
    let path = `M${coordinates[0]} ${coordinates[1]}`;
    for (let index = 2; index + 1 < coordinates.length; index += 2) {
      path += `L${coordinates[index]} ${coordinates[index + 1]}`;
    }
    return tag === 'polygon' ? `${path}Z` : path;
  }
  if (tag === 'circle' || tag === 'ellipse') {
    const cx = attribute(element, 'cx');
    const cy = attribute(element, 'cy');
    const rx = attribute(element, tag === 'circle' ? 'r' : 'rx');
    const ry = tag === 'circle' ? rx : attribute(element, 'ry');
    if (rx <= 0 || ry <= 0) {
      return '';
    }
    return `M${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}Z`;
  }
  if (tag === 'rect') {
    const x = attribute(element, 'x');
    const y = attribute(element, 'y');
    const width = attribute(element, 'width');
    const height = attribute(element, 'height');
    if (width <= 0 || height <= 0) {
      return '';
    }
    const rx = Math.min(attribute(element, 'rx', attribute(element, 'ry')), width / 2);
    const ry = Math.min(attribute(element, 'ry', rx), height / 2);
    if (rx > 0 && ry > 0) {
      return `M${x + rx} ${y}H${x + width - rx}A${rx} ${ry} 0 0 1 ${x + width} ${y + ry}V${y + height - ry}A${rx} ${ry} 0 0 1 ${x + width - rx} ${y + height}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + height - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`;
    }
    return `M${x} ${y}H${x + width}V${y + height}H${x}Z`;
  }
  return '';
}

function transformsFor(element: Element, root: Element): string {
  const transforms: string[] = [];
  for (let current: Element | null = element; current; current = current.parentElement) {
    const transform = current.getAttribute('transform');
    if (transform) {
      transforms.unshift(transform);
    }
    if (current === root) {
      break;
    }
  }
  return transforms.join(' ');
}

export function importSvgShapes(text: string, name: string): SvgLayer {
  const document = new DOMParser().parseFromString(text, 'image/svg+xml');
  const root = document.documentElement;
  if (root.localName.toLowerCase() !== 'svg' || document.querySelector('parsererror')) {
    throw new Error('This file is not a valid SVG.');
  }

  const bounds = numbers(root.getAttribute('viewBox') ?? '');
  const viewBox =
    bounds.length === 4 ? bounds : [0, 0, attribute(root, 'width'), attribute(root, 'height')];
  if (viewBox[2] <= 0 || viewBox[3] <= 0) {
    throw new Error('The SVG needs a viewBox or numeric width and height.');
  }

  const shapes: SvgShape[] = [];
  for (const element of Array.from(
    root.querySelectorAll('path, line, polyline, polygon, rect, circle, ellipse'),
  )) {
    if (element.closest('defs, clipPath, mask, pattern, symbol')) {
      continue;
    }
    const path = pathForElement(element);
    if (path) {
      shapes.push({
        id: crypto.randomUUID(),
        path,
        transform: transformsFor(element, root),
        kind: 'unclassified',
      });
    }
  }

  return {
    id: crypto.randomUUID(),
    name,
    viewBox: viewBox.join(' '),
    hitWidth: Math.max(viewBox[2], viewBox[3]) * 0.004,
    shapes,
  };
}

export function isFloorPlanData(value: unknown): value is FloorPlanData {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const plan = value as Partial<FloorPlanData>;
  return (
    plan.version === 1 &&
    Array.isArray(plan.walls) &&
    Array.isArray(plan.openings) &&
    Array.isArray(plan.furniture)
  );
}

export function readSvgLayers(value: unknown): SvgLayer[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(
    (layer): layer is SvgLayer =>
      !!layer &&
      typeof layer.id === 'string' &&
      typeof layer.name === 'string' &&
      typeof layer.viewBox === 'string' &&
      typeof layer.hitWidth === 'number' &&
      Array.isArray(layer.shapes) &&
      layer.shapes.every(
        (shape: SvgShape) =>
          !!shape &&
          typeof shape.id === 'string' &&
          typeof shape.path === 'string' &&
          typeof shape.transform === 'string' &&
          (shape.objectId === undefined || typeof shape.objectId === 'string') &&
          (shape.translateX === undefined ||
            (typeof shape.translateX === 'number' && Number.isFinite(shape.translateX))) &&
          (shape.translateY === undefined ||
            (typeof shape.translateY === 'number' && Number.isFinite(shape.translateY))) &&
          ['unclassified', 'wall', 'door', 'table', 'ignore'].includes(shape.kind),
      ),
  );
}
