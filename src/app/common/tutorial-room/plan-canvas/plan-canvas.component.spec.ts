import {beforeEach, describe, expect, it, vi} from 'vitest';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {paddedPlanFrame, planContentBounds} from './plan-canvas-bounds';
import {PlanCanvasComponent} from './plan-canvas.component';

describe('PlanCanvasComponent', () => {
  let fixture: ComponentFixture<PlanCanvasComponent>;

  function canvasWithScreenCoordinates(): SVGSVGElement {
    const canvas: SVGSVGElement = fixture.nativeElement.querySelector('svg');
    Object.defineProperty(canvas, 'getScreenCTM', {
      value: () => ({inverse: () => ({a: 1, b: 0, c: 0, d: 1, e: 0, f: 0})}),
    });
    return canvas;
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(PlanCanvasComponent);
    fixture.componentRef.setInput('images', [
      {url: 'blob:floor-plan', rotation: 270, scale: 1, offset_x: 0, offset_y: 0, opacity: 1},
    ]);
  });

  it('renders uploaded plans as images and crops a floor plan with the room mask', () => {
    fixture.componentRef.setInput('mask', [
      {x: 0.2, y: 0.2},
      {x: 0.6, y: 0.2},
      {x: 0.6, y: 0.6},
    ]);
    fixture.detectChanges();

    const canvas: SVGSVGElement = fixture.nativeElement.querySelector('svg');
    const image = canvas.querySelector('image');
    const clip = canvas.querySelector('clipPath');

    expect(image?.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(image?.getAttribute('href')).toBe('blob:floor-plan');
    expect(image?.getAttribute('transform')).toContain('rotate(270)');
    expect(image?.parentElement?.getAttribute('clip-path')).toBe(`url(#${clip?.id})`);
    expect(clip?.querySelector('polygon')?.getAttribute('points')).toBe('200,200 600,200 600,600');
  });

  it('shows raster previews while panning and restores the original floor layers afterward', () => {
    const [plan] = fixture.componentInstance.images();
    fixture.componentRef.setInput('images', [plan, {...plan, url: 'blob:furniture'}]);
    fixture.componentRef.setInput(
      'panPreviews',
      new Map([['blob:floor-plan', 'blob:pan-preview']]),
    );
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    const visibleImages = () =>
      [...canvas.querySelectorAll('image:not(.hidden)')].map((image) => image.getAttribute('href'));
    expect(visibleImages()).toEqual(['blob:floor-plan', 'blob:furniture']);

    const down = {pointerId: 1, isPrimary: true, clientX: 150, clientY: 150};
    const moved = {...down, clientX: 210};
    canvas.dispatchEvent(new PointerEvent('pointerdown', down));
    canvas.dispatchEvent(new PointerEvent('pointermove', moved));
    fixture.detectChanges();
    expect(visibleImages()).toEqual(['blob:pan-preview', 'blob:furniture']);

    canvas.dispatchEvent(new PointerEvent('pointerup', moved));
    fixture.detectChanges();
    expect(visibleImages()).toEqual(['blob:floor-plan', 'blob:furniture']);
  });

  it('keeps room overlays visible during wheel zoom and restores SVGs after the last scroll', () => {
    vi.useFakeTimers({toFake: ['setTimeout', 'clearTimeout']});
    try {
      fixture.componentRef.setInput(
        'panPreviews',
        new Map([['blob:floor-plan', 'blob:pan-preview']]),
      );
      fixture.componentRef.setInput('roomOutlines', [
        {
          id: 1,
          label: '101',
          points: [
            {x: 0.1, y: 0.1},
            {x: 0.4, y: 0.1},
            {x: 0.1, y: 0.4},
          ],
        },
      ]);
      fixture.detectChanges();

      const canvas = canvasWithScreenCoordinates();
      const visibleImage = () => canvas.querySelector('image:not(.hidden)')?.getAttribute('href');
      const room = canvas.querySelector('polygon[role="button"]');
      const label = canvas.querySelector('text');
      const wheel = () =>
        canvas.dispatchEvent(new WheelEvent('wheel', {deltaY: -120, clientX: 150, clientY: 150}));

      expect(visibleImage()).toBe('blob:floor-plan');
      expect(room?.getAttribute('aria-label')).toBe('Open room 101');
      expect(label?.textContent?.trim()).toBe('101');
      wheel();
      fixture.detectChanges();
      expect(visibleImage()).toBe('blob:pan-preview');
      expect(canvas.querySelector('polygon[role="button"]')).toBe(room);
      expect(canvas.querySelector('text')).toBe(label);

      vi.advanceTimersByTime(100);
      wheel();
      vi.advanceTimersByTime(100);
      fixture.detectChanges();
      expect(visibleImage()).toBe('blob:pan-preview');

      vi.advanceTimersByTime(50);
      fixture.detectChanges();
      expect(visibleImage()).toBe('blob:floor-plan');
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the masked plan hidden until its images finish loading', () => {
    const [floor] = fixture.componentInstance.images();
    fixture.componentRef.setInput('images', [floor, {...floor, url: 'blob:furniture'}]);
    fixture.componentRef.setInput('mask', [
      {x: 0.2, y: 0.2},
      {x: 0.6, y: 0.2},
      {x: 0.6, y: 0.6},
    ]);
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const canvas = root.querySelector('svg')!;
    const [plan, furniture] = canvas.querySelectorAll('image');
    expect(canvas.classList.contains('invisible')).toBe(true);
    expect(root.querySelector('mat-spinner')).not.toBeNull();

    plan.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(canvas.classList.contains('invisible')).toBe(true);

    furniture.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(canvas.classList.contains('invisible')).toBe(false);
    expect(root.querySelector('mat-spinner')).toBeNull();
  });

  it('renders differently colored outlines and labels without cropping the floor', () => {
    fixture.componentRef.setInput('roomOutlines', [
      {
        id: 1,
        label: '101',
        points: [
          {x: 0.1, y: 0.1},
          {x: 0.4, y: 0.1},
          {x: 0.1, y: 0.4},
        ],
      },
      {
        id: 2,
        label: '102',
        points: [
          {x: 0.6, y: 0.6},
          {x: 0.9, y: 0.6},
          {x: 0.6, y: 0.9},
        ],
      },
    ]);
    fixture.detectChanges();

    const canvas: SVGSVGElement = fixture.nativeElement.querySelector('svg');
    const [first, second] = canvas.querySelectorAll('polygon');
    expect(first.getAttribute('points')).toBe('100,100 400,100 100,400');
    expect(first.getAttribute('stroke')).not.toBe(second.getAttribute('stroke'));
    expect(
      Array.from(canvas.querySelectorAll('text'), (label) => label.textContent?.trim()),
    ).toEqual(['101', '102']);
    expect(canvas.querySelector('clipPath')).toBeNull();
  });

  it('opens a room by click or keyboard and pans without opening it', () => {
    fixture.componentRef.setInput('roomOutlines', [
      {
        id: 1,
        label: '101',
        points: [
          {x: 0.1, y: 0.1},
          {x: 0.4, y: 0.1},
          {x: 0.1, y: 0.4},
        ],
      },
    ]);
    const select = vi.fn();
    fixture.componentInstance.selectRoom.subscribe(select);
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    const room = canvas.querySelector<SVGPolygonElement>('[aria-label="Open room 101"]')!;
    const down = {
      isPrimary: true,
      pointerId: 1,
      button: 0,
      clientX: 150,
      clientY: 150,
      bubbles: true,
    };
    const moved = {...down, clientX: 210};
    const initialTransform = fixture.componentInstance.viewTransform();
    room.dispatchEvent(new PointerEvent('pointerdown', down));
    room.dispatchEvent(new PointerEvent('pointermove', moved));
    room.dispatchEvent(new PointerEvent('pointerup', moved));
    room.dispatchEvent(new MouseEvent('click', {...moved, detail: 1}));

    expect(fixture.componentInstance.viewTransform()).not.toBe(initialTransform);
    expect(select).not.toHaveBeenCalled();

    room.dispatchEvent(new PointerEvent('pointerdown', down));
    room.dispatchEvent(new PointerEvent('pointerup', down));
    room.dispatchEvent(new MouseEvent('click', {...down, detail: 1}));
    room.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
    expect(select.mock.calls).toEqual([[1], [1]]);
  });

  it('fits the outer painted bounds of all visible layers with a 25 pixel margin', () => {
    const floor = {url: 'floor', rotation: 270, scale: 1, offset_x: 0, offset_y: 0, opacity: 1};
    const furniture = {...floor, url: 'furniture', rotation: 0, offset_x: 0.15, offset_y: 0.05};
    const edges = new Map([
      [
        'floor',
        [
          {x: 200, y: 100},
          {x: 400, y: 700},
        ],
      ],
      [
        'furniture',
        [
          {x: 650, y: 50},
          {x: 750, y: 250},
        ],
      ],
    ]);
    const bounds = planContentBounds(
      [floor, furniture, {...floor, scale: 20, opacity: 0}],
      edges,
      [],
    );
    expect(bounds.x).toBeCloseTo(100);
    expect(bounds.y).toBeCloseTo(100);
    expect(bounds.width).toBeCloseTo(800);
    expect(bounds.height).toBeCloseTo(700);

    const viewport = {width: 1070, height: 650};
    const frame = paddedPlanFrame(bounds, viewport);
    const pixelsPerUnit = viewport.height / frame.height;
    expect((bounds.y - frame.y) * pixelsPerUnit).toBeCloseTo(25);
    expect((frame.y + frame.height - bounds.y - bounds.height) * pixelsPerUnit).toBeCloseTo(25);
    expect((bounds.x - frame.x) * pixelsPerUnit).toBeGreaterThan(25);
    expect(frame.width / frame.height).toBeCloseTo(viewport.width / viewport.height);
  });

  it('fits the plan with extra space on the left for the toolbar', () => {
    const viewport = {width: 840, height: 600};
    const bounds = {x: 100, y: 70, width: 800, height: 500};
    const frame = paddedPlanFrame(bounds, viewport, 50);
    const pixelsPerUnit = viewport.width / frame.width;

    expect((bounds.x - frame.x) * pixelsPerUnit).toBeCloseTo(75);
    expect((frame.x + frame.width - bounds.x - bounds.width) * pixelsPerUnit).toBeCloseTo(25);
    expect(frame.width / frame.height).toBeCloseTo(viewport.width / viewport.height);
  });

  it('keeps a marker click separate from placing a point on the canvas', () => {
    fixture.componentRef.setInput('mode', 'tables');
    fixture.componentRef.setInput('tables', [{id: 4, label: '2', x: 0.25, y: 0.5}]);
    const place = vi.fn();
    const select = vi.fn();
    fixture.componentInstance.placePoint.subscribe(place);
    fixture.componentInstance.selectTable.subscribe(select);
    fixture.detectChanges();

    const canvas: SVGSVGElement = fixture.nativeElement.querySelector('svg');
    canvas
      .querySelector('[aria-label="Table 2"]')
      ?.dispatchEvent(new MouseEvent('click', {bubbles: true}));
    expect(select).toHaveBeenCalledWith(4);
    expect(place).not.toHaveBeenCalled();

    canvas.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter'}));
    expect(place).toHaveBeenCalledWith({x: 0.5, y: 0.5});
  });

  it('centres a selected table on a rotated and scaled plan when zooming in and out', () => {
    const table = {id: 4, label: 'A', x: 0.25, y: 0.35};
    fixture.componentRef.setInput('mode', 'tables');
    fixture.componentRef.setInput('orientation', {rotation: -90, scale: 1.2});
    fixture.componentRef.setInput('tables', [table]);
    const place = vi.fn();
    fixture.componentInstance.placePoint.subscribe(place);
    fixture.detectChanges();
    const canvas = canvasWithScreenCoordinates();
    for (const factor of [1.2, 1 / 1.2]) {
      fixture.componentInstance.zoomCentre(factor, table);
      canvas.dispatchEvent(new MouseEvent('click', {clientX: 500, clientY: 500}));
      expect(place.mock.lastCall?.[0].x).toBeCloseTo(table.x);
      expect(place.mock.lastCall?.[0].y).toBeCloseTo(table.y);
    }
    expect(place).toHaveBeenCalledTimes(2);
  });

  it('keeps the plan point under the cursor while zooming with the wheel', () => {
    fixture.componentRef.setInput('mode', 'outline');
    const place = vi.fn();
    fixture.componentInstance.placePoint.subscribe(place);
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    const cursor = {clientX: 350, clientY: 250};
    const wheel = new WheelEvent('wheel', {...cursor, cancelable: true, deltaY: -120});
    canvas.dispatchEvent(wheel);
    canvas.dispatchEvent(new WheelEvent('wheel', {...cursor, deltaY: -120}));
    canvas.dispatchEvent(new MouseEvent('click', cursor));

    expect(wheel.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.zoom()).toBeGreaterThan(1);
    expect(place.mock.lastCall?.[0].x).toBeCloseTo(0.35);
    expect(place.mock.lastCall?.[0].y).toBeCloseTo(0.25);

    canvas.dispatchEvent(new WheelEvent('wheel', {...cursor, deltaY: 120}));
    expect(fixture.componentInstance.zoom()).toBeCloseTo(Math.exp(120 * 0.0009));
  });

  it('maps a click on a rotated and scaled plan back to the stored table coordinates', () => {
    fixture.componentRef.setInput('mode', 'tables');
    fixture.componentRef.setInput('orientation', {rotation: -90, scale: 1.2});
    fixture.componentRef.setInput('tables', [{id: 4, label: '2', x: 0.25, y: 0.35}]);
    const place = vi.fn();
    fixture.componentInstance.placePoint.subscribe(place);
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    const marker = canvas.querySelector('[aria-label="Table 2"]');
    expect(marker?.querySelector('text')?.getAttribute('transform')).toBe('rotate(90)');

    const cursor = {clientX: 320, clientY: 800};
    canvas.dispatchEvent(new WheelEvent('wheel', {...cursor, deltaY: -120, cancelable: true}));
    canvas.dispatchEvent(new MouseEvent('click', cursor));
    expect(place.mock.lastCall?.[0].x).toBeCloseTo(0.25);
    expect(place.mock.lastCall?.[0].y).toBeCloseTo(0.35);
  });

  it('preserves the room viewport while editing or applying an outline until explicitly refitted', () => {
    const mask = [
      {x: 0.125, y: 0.25},
      {x: 0.625, y: 0.25},
      {x: 0.625, y: 0.75},
      {x: 0.125, y: 0.75},
    ];
    fixture.componentRef.setInput('mask', mask);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const initialViewBox = component.viewBox();
    expect(initialViewBox).toBe('125 250 500 500');

    fixture.componentRef.setInput('mode', 'edit-outline');
    fixture.componentRef.setInput('mask', [...mask]);
    fixture.detectChanges();
    expect(component.viewBox()).toBe(initialViewBox);

    const canvas = canvasWithScreenCoordinates();
    const down = {pointerId: 1, isPrimary: true, bubbles: true, clientX: 350, clientY: 450};
    const moved = {...down, clientX: 385, clientY: 470};
    canvas.dispatchEvent(new WheelEvent('wheel', {...down, deltaY: -120, cancelable: true}));
    canvas.dispatchEvent(new PointerEvent('pointerdown', down));
    canvas.dispatchEvent(new PointerEvent('pointermove', moved));
    canvas.dispatchEvent(new PointerEvent('pointerup', moved));
    const adjustedView = component.viewTransform();
    expect(component.zoom()).toBeGreaterThan(1);

    const edited = mask.map(({x, y}) => ({x: Math.max(0.25, x), y}));
    fixture.componentRef.setInput('mask', edited);
    fixture.detectChanges();
    expect(component.viewBox()).toBe(initialViewBox);
    expect(component.viewTransform()).toBe(adjustedView);

    fixture.componentRef.setInput('mode', 'preview');
    fixture.detectChanges();
    expect(component.viewBox()).toBe(initialViewBox);
    expect(component.viewTransform()).toBe(adjustedView);

    component.resetView();
    expect(component.viewBox()).toBe('250 250 375 500');
    expect(component.zoom()).toBe(1);
  });

  it('pans from a marker without selecting it or placing a table and still accepts the next click', () => {
    fixture.componentRef.setInput('mode', 'tables');
    fixture.componentRef.setInput('tables', [{id: 4, label: '2', x: 0.25, y: 0.5}]);
    const place = vi.fn();
    const select = vi.fn();
    fixture.componentInstance.placePoint.subscribe(place);
    fixture.componentInstance.selectTable.subscribe(select);
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    const marker = canvas.querySelector('[aria-label="Table 2"]')!;
    const capture = vi.fn();
    Object.defineProperty(marker, 'setPointerCapture', {value: capture});
    const down = {pointerId: 1, isPrimary: true, bubbles: true, clientX: 250, clientY: 500};
    const moved = {...down, clientX: 350, clientY: 550};
    marker.dispatchEvent(new PointerEvent('pointerdown', down));
    marker.dispatchEvent(new PointerEvent('pointermove', moved));
    marker.dispatchEvent(new PointerEvent('pointerup', moved));
    marker.dispatchEvent(new MouseEvent('click', {...moved, detail: 1}));

    expect(capture).toHaveBeenCalledWith(1);
    expect(fixture.componentInstance.viewTransform()).toBe('translate(100 50) scale(1)');
    expect(place).not.toHaveBeenCalled();
    expect(select).not.toHaveBeenCalled();

    const next = {...down, clientX: 550, clientY: 350};
    canvas.dispatchEvent(new PointerEvent('pointerdown', next));
    canvas.dispatchEvent(new PointerEvent('pointermove', {...next, clientX: 552}));
    canvas.dispatchEvent(new PointerEvent('pointerup', next));
    canvas.dispatchEvent(new MouseEvent('click', {...next, detail: 1}));
    expect(place).toHaveBeenCalledWith({x: 0.45, y: 0.3});
    expect(fixture.componentInstance.viewTransform()).toBe('translate(100 50) scale(1)');

    fixture.detectChanges();
    canvas.querySelector('image')?.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    const reset: HTMLButtonElement = fixture.nativeElement.querySelector(
      '[aria-label="Reset view"]',
    );
    reset.click();
    expect(fixture.componentInstance.viewTransform()).toBe('translate(0 0) scale(1)');
  });

  it('moves an editable marker without panning or adding a table and stays inside the room', () => {
    fixture.componentRef.setInput('mode', 'tables');
    fixture.componentRef.setInput('tablesMovable', true);
    fixture.componentRef.setInput('tables', [{id: 4, label: '2', x: 0.25, y: 0.5}]);
    fixture.componentRef.setInput('mask', [
      {x: 0.1, y: 0.1},
      {x: 0.8, y: 0.1},
      {x: 0.8, y: 0.8},
      {x: 0.1, y: 0.8},
    ]);
    const place = vi.fn();
    const select = vi.fn();
    const move = vi.fn();
    fixture.componentInstance.placePoint.subscribe(place);
    fixture.componentInstance.selectTable.subscribe(select);
    fixture.componentInstance.moveTable.subscribe(move);
    fixture.detectChanges();

    const marker = canvasWithScreenCoordinates().querySelector('[aria-label="Table 2"]')!;
    const down = {pointerId: 1, isPrimary: true, bubbles: true, clientX: 255, clientY: 500};
    const moved = {...down, clientX: 355, clientY: 550};
    const outside = {...down, clientX: 905, clientY: 550};
    marker.dispatchEvent(new PointerEvent('pointerdown', down));
    marker.dispatchEvent(new PointerEvent('pointermove', moved));
    expect(fixture.componentInstance.visibleTables()[0]).toEqual({
      id: 4,
      label: '2',
      x: expect.closeTo(0.35),
      y: expect.closeTo(0.55),
    });
    marker.dispatchEvent(new PointerEvent('pointermove', outside));
    marker.dispatchEvent(new PointerEvent('pointerup', outside));
    marker.dispatchEvent(new MouseEvent('click', {...outside, detail: 1}));

    expect(move).toHaveBeenCalledExactlyOnceWith({
      id: 4,
      x: expect.closeTo(0.35),
      y: expect.closeTo(0.55),
    });
    expect(fixture.componentInstance.viewTransform()).toBe('translate(0 0) scale(1)');
    expect(place).not.toHaveBeenCalled();
    expect(select).not.toHaveBeenCalled();

    marker.dispatchEvent(new PointerEvent('pointerdown', down));
    marker.dispatchEvent(new PointerEvent('pointerup', down));
    marker.dispatchEvent(new MouseEvent('click', {...down, detail: 1}));
    expect(select).toHaveBeenCalledExactlyOnceWith(4);
    expect(move).toHaveBeenCalledTimes(1);
  });

  it('draws an editable rectangle when the pointer is dragged in either direction', () => {
    fixture.componentRef.setInput('mode', 'rectangle');
    const draw = vi.fn();
    fixture.componentInstance.drawRectangle.subscribe(draw);
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    const pointer = {pointerId: 1, isPrimary: true, bubbles: true, clientX: 550, clientY: 450};
    const opposite = {...pointer, clientX: 200, clientY: 150};
    canvas.dispatchEvent(new PointerEvent('pointerdown', pointer));
    canvas.dispatchEvent(new PointerEvent('pointermove', opposite));
    canvas.dispatchEvent(new PointerEvent('pointerup', opposite));

    expect(draw).toHaveBeenCalledExactlyOnceWith([
      {x: 0.2, y: 0.15},
      {x: 0.55, y: 0.15},
      {x: 0.55, y: 0.45},
      {x: 0.2, y: 0.45},
    ]);
    expect(fixture.componentInstance.viewTransform()).toBe('translate(0 0) scale(1)');
  });

  it('closes a manual outline when clicked near an open endpoint', () => {
    fixture.componentRef.setInput('mode', 'outline');
    fixture.componentRef.setInput('mask', [
      {x: 0.1, y: 0.1},
      {x: 0.5, y: 0.1},
      {x: 0.5, y: 0.4},
    ]);
    const close = vi.fn();
    const place = vi.fn();
    fixture.componentInstance.closeOutline.subscribe(close);
    fixture.componentInstance.placePoint.subscribe(place);
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    canvas.dispatchEvent(new MouseEvent('click', {clientX: 108, clientY: 104}));
    expect(close).toHaveBeenCalledTimes(1);
    expect(place).not.toHaveBeenCalled();
  });

  it('extends the haze over floor layers outside the fitted room', () => {
    fixture.componentRef.setInput('images', [
      {url: 'blob:floor-plan', rotation: 0, scale: 1, offset_x: 0.5, offset_y: 0, opacity: 1},
    ]);
    fixture.componentRef.setInput('mask', [
      {x: 0.3, y: 0.2},
      {x: 0.5, y: 0.2},
      {x: 0.5, y: 0.4},
      {x: 0.3, y: 0.4},
    ]);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    expect(component.viewBox()).toBe('300 200 200 200');

    fixture.componentRef.setInput('mode', 'edit-outline');
    fixture.detectChanges();
    const canvas: SVGSVGElement = fixture.nativeElement.querySelector('svg');
    expect(canvas.querySelector('path[fill-rule="evenodd"]')?.getAttribute('d')).toBe(
      'M0,0 H1500 V1000 H0 Z M300,200 500,200 500,400 300,400 Z',
    );
  });

  it('dims outside a closed outline and supports inserting and dragging edge points', () => {
    fixture.componentRef.setInput('mode', 'edit-outline');
    fixture.componentRef.setInput('mask', [
      {x: 0.1, y: 0.1},
      {x: 0.6, y: 0.1},
      {x: 0.6, y: 0.4},
      {x: 0.1, y: 0.4},
    ]);
    const change = vi.fn();
    fixture.componentInstance.changeOutline.subscribe(change);
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    expect(canvas.querySelector('path[fill-rule="evenodd"]')).not.toBeNull();
    expect(canvas.querySelector('clipPath')).toBeNull();
    const edge = canvas.querySelector('[aria-label="Insert point on edge 1"]')!;
    const click = {clientX: 400, clientY: 104, bubbles: true};
    edge.dispatchEvent(new MouseEvent('click', click));
    expect(change).not.toHaveBeenCalled();
    edge.dispatchEvent(new MouseEvent('click', {...click, shiftKey: true}));
    const inserted = change.mock.lastCall?.[0];
    expect(inserted).toHaveLength(5);
    expect(inserted[1]).toEqual({x: expect.closeTo(0.4), y: 0.1});

    fixture.componentRef.setInput('mask', inserted);
    fixture.detectChanges();
    const handle = canvas.querySelector('[aria-label="Outline point 2"]')!;
    const pointer = {pointerId: 1, isPrimary: true, bubbles: true, clientX: 400, clientY: 100};
    const moved = {...pointer, clientX: 440, clientY: 145};
    handle.dispatchEvent(new PointerEvent('pointerdown', pointer));
    fixture.detectChanges();
    expect(canvas.querySelectorAll('circle.fill-red-600')).toHaveLength(1);
    expect(handle.querySelector('circle.fill-red-600')).not.toBeNull();
    handle.dispatchEvent(new PointerEvent('pointermove', moved));
    handle.dispatchEvent(new PointerEvent('pointerup', moved));
    fixture.detectChanges();
    expect(handle.querySelector('circle.fill-red-600')).toBeNull();
    expect(change.mock.lastCall?.[0][1]).toEqual({
      x: expect.closeTo(0.44),
      y: expect.closeTo(0.145),
    });
  });

  it('snaps a dragged point to the nearest alignment and restores free movement when Shift is released', () => {
    const points = [
      {x: 0.1, y: 0.1},
      {x: 0.6, y: 0.2},
      {x: 0.6, y: 0.5},
      {x: 0.2, y: 0.4},
    ];
    fixture.componentRef.setInput('mode', 'edit-outline');
    fixture.componentRef.setInput('mask', points);
    const change = vi.fn();
    fixture.componentInstance.changeOutline.subscribe(change);
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    const handle = canvas.querySelector('[aria-label="Outline point 1"]')!;
    const pointer = {pointerId: 1, isPrimary: true, bubbles: true, clientX: 100, clientY: 100};
    handle.dispatchEvent(new PointerEvent('pointerdown', pointer));
    handle.dispatchEvent(
      new PointerEvent('pointermove', {...pointer, clientX: 230, clientY: 90, shiftKey: true}),
    );
    expect(change.mock.lastCall?.[0]).toEqual([
      {x: 0.2, y: expect.closeTo(0.09)},
      ...points.slice(1),
    ]);

    window.dispatchEvent(new KeyboardEvent('keyup', {key: 'Shift'}));
    expect(change.mock.lastCall?.[0][0]).toEqual({
      x: expect.closeTo(0.23),
      y: expect.closeTo(0.09),
    });
    window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Shift', shiftKey: true}));
    expect(change.mock.lastCall?.[0][0]).toEqual({x: 0.2, y: expect.closeTo(0.09)});

    const moved = {...pointer, clientX: 330, clientY: 220, shiftKey: true};
    handle.dispatchEvent(new PointerEvent('pointermove', moved));
    handle.dispatchEvent(new PointerEvent('pointerup', moved));
    expect(change.mock.lastCall?.[0][0]).toEqual({x: expect.closeTo(0.33), y: 0.2});
  });

  it('snaps both edges of a dragged corner within the threshold and only the nearest edge farther away', () => {
    const points = [
      {x: 0.1, y: 0.1},
      {x: 0.6, y: 0.1},
      {x: 0.6, y: 0.6},
      {x: 0.1, y: 0.6},
    ];
    fixture.componentRef.setInput('mode', 'edit-outline');
    fixture.componentRef.setInput('mask', points);
    const change = vi.fn();
    fixture.componentInstance.changeOutline.subscribe(change);
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    const handle = canvas.querySelector('[aria-label="Outline point 1"]')!;
    const pointer = {pointerId: 1, isPrimary: true, bubbles: true, clientX: 100, clientY: 100};
    handle.dispatchEvent(new PointerEvent('pointerdown', pointer));
    handle.dispatchEvent(
      new PointerEvent('pointermove', {...pointer, clientX: 108, clientY: 110, shiftKey: true}),
    );
    expect(change.mock.lastCall?.[0]).toEqual(points);

    handle.dispatchEvent(
      new PointerEvent('pointermove', {...pointer, clientX: 108, clientY: 124, shiftKey: true}),
    );
    expect(change.mock.lastCall?.[0]).toEqual([
      {x: 0.1, y: expect.closeTo(0.124)},
      ...points.slice(1),
    ]);
    handle.dispatchEvent(new PointerEvent('pointerup', pointer));
  });

  it('slides both endpoints of a diagonal closing edge and ignores Shift-click after a drag', () => {
    const points = [
      {x: 0.2, y: 0.3},
      {x: 0.7, y: 0.3},
      {x: 0.7, y: 0.8},
      {x: 0.5, y: 0.6},
    ];
    fixture.componentRef.setInput('mode', 'edit-outline');
    fixture.componentRef.setInput('mask', points);
    const change = vi.fn();
    fixture.componentInstance.changeOutline.subscribe(change);
    fixture.detectChanges();

    const canvas = canvasWithScreenCoordinates();
    const edge = canvas.querySelector('[aria-label="Insert point on edge 4"]')!;
    const pointer = {pointerId: 1, isPrimary: true, bubbles: true, clientX: 350, clientY: 450};
    const moved = {...pointer, clientX: 410, clientY: 410};
    edge.dispatchEvent(new PointerEvent('pointerdown', pointer));
    fixture.detectChanges();
    expect(canvas.querySelectorAll('line.stroke-red-600')).toHaveLength(1);
    expect(edge.querySelector('line.stroke-red-600')).not.toBeNull();
    edge.dispatchEvent(new PointerEvent('pointermove', moved));
    expect(change.mock.lastCall?.[0]).toEqual([
      {x: expect.closeTo(0.25), y: expect.closeTo(0.25)},
      points[1],
      points[2],
      {x: expect.closeTo(0.55), y: expect.closeTo(0.55)},
    ]);

    const beyondPlan = {...pointer, clientX: 900, clientY: 100};
    edge.dispatchEvent(new PointerEvent('pointermove', beyondPlan));
    edge.dispatchEvent(new PointerEvent('pointerup', beyondPlan));
    fixture.detectChanges();
    expect(edge.querySelector('line.stroke-red-600')).toBeNull();
    edge.dispatchEvent(new MouseEvent('click', {...pointer, detail: 1, shiftKey: true}));
    const shifted = change.mock.lastCall?.[0];
    expect(change).toHaveBeenCalledTimes(2);
    expect(shifted).toEqual([
      {x: expect.closeTo(0.5), y: 0},
      points[1],
      points[2],
      {x: expect.closeTo(0.8), y: expect.closeTo(0.3)},
    ]);

    fixture.componentRef.setInput('mask', shifted);
    fixture.detectChanges();
    const click = {...pointer, clientX: 650, clientY: 150, shiftKey: true};
    edge.dispatchEvent(new PointerEvent('pointerdown', click));
    edge.dispatchEvent(new PointerEvent('pointerup', click));
    edge.dispatchEvent(new MouseEvent('click', {...click, detail: 1}));
    expect(change.mock.lastCall?.[0]).toEqual([
      ...shifted,
      {x: expect.closeTo(0.65), y: expect.closeTo(0.15)},
    ]);
  });
});
