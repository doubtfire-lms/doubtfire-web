import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {of, throwError} from 'rxjs';
import {CampusLocationsService} from 'src/app/api/services/campus-locations.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {FloorLayerPreview} from 'src/app/common/tutorial-room/plan-canvas/plan-canvas.component';
import {FloorLayersComponent} from './floor-layers.component';
import {LocationDrafts} from './location-drafts';

const location = {campusId: 1, buildingId: 1, floorId: 1};
const floorPlan: FloorLayerPreview = {
  id: 1,
  position: 0,
  name: 'Floor Plan',
  rotation: 270,
  scale: 1,
  offset_x: 0,
  offset_y: 0,
  opacity: 1,
  url: null,
};
const furniture = {...floorPlan, id: 2, position: 1, name: 'Furniture'};

describe('FloorLayersComponent drafts', () => {
  let fixture: ComponentFixture<FloorLayersComponent>;
  const updateLayer = vi.fn();
  const removeLayer = vi.fn();

  beforeEach(() => {
    updateLayer.mockReset();
    removeLayer.mockReset();
    TestBed.configureTestingModule({
      providers: [
        LocationDrafts,
        {provide: CampusLocationsService, useValue: {updateLayer, removeLayer}},
        {provide: AlertService, useValue: {error: vi.fn(), success: vi.fn()}},
      ],
    });
    fixture = TestBed.createComponent(FloorLayersComponent);
    fixture.componentRef.setInput('location', location);
    fixture.componentRef.setInput('layers', [floorPlan, furniture]);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
  });

  function saveIcon(name: string): HTMLButtonElement | null {
    return fixture.nativeElement.querySelector(`button[aria-label="Save layer ${name}"]`);
  }

  it('highlights the selected layer only when it is an SVG', () => {
    fixture.componentRef.setInput('layers', [
      {...floorPlan, url: 'blob:floor-plan', contentType: 'image/svg+xml'},
      {...furniture, url: 'blob:furniture', contentType: 'image/png'},
    ]);
    const component = fixture.componentInstance;
    component.selectLayer(floorPlan.id);
    fixture.detectChanges();

    const canvas: HTMLElement = fixture.nativeElement.querySelector('f-plan-canvas');
    const [svg, raster] = Array.from(canvas.querySelectorAll('image'));
    expect(svg.getAttribute('filter')).toMatch(/^url\(#.+\)$/);
    expect(raster.hasAttribute('filter')).toBe(false);

    component.selectLayer(furniture.id);
    fixture.detectChanges();
    expect(canvas.querySelector('image[filter]')).toBeNull();
  });

  it('keeps and previews both drafts and saves an unselected layer independently', () => {
    const component = fixture.componentInstance;
    component.selectLayer(floorPlan.id);
    component.adjustAlignment('offset_x', 1);
    component.selectLayer(furniture.id);
    component.edit('opacity', 0.8);
    fixture.detectChanges();

    expect(component.preview()).toEqual([
      {...floorPlan, offset_x: 0.01},
      {...furniture, opacity: 0.8},
    ]);
    expect(saveIcon('Furniture')).not.toBeNull();

    const savedFloor = {...floorPlan, offset_x: 0.01};
    updateLayer.mockReturnValueOnce(of(savedFloor));
    component.layerUpdated.subscribe((saved) => {
      fixture.componentRef.setInput('layers', [{...floorPlan, ...saved}, furniture]);
    });
    saveIcon('Floor Plan')!.click();
    fixture.detectChanges();

    expect(updateLayer).toHaveBeenCalledExactlyOnceWith(location, floorPlan.id, {
      name: floorPlan.name,
      rotation: floorPlan.rotation,
      scale: floorPlan.scale,
      offset_x: 0.01,
      offset_y: floorPlan.offset_y,
      opacity: floorPlan.opacity,
    });
    expect(component.selected()).toBe(furniture.id);
    expect(component.draft()?.opacity).toBe(0.8);
    expect(saveIcon('Floor Plan')).toBeNull();
    expect(saveIcon('Furniture')).not.toBeNull();
  });

  it('restores a floor layer draft after reopening the floor editor', () => {
    fixture.componentInstance.selectLayer(floorPlan.id);
    fixture.componentInstance.adjustAlignment('offset_x', 1);
    fixture.destroy();

    fixture = TestBed.createComponent(FloorLayersComponent);
    fixture.componentRef.setInput('location', location);
    fixture.componentRef.setInput('layers', [floorPlan, furniture]);
    fixture.detectChanges();
    expect(fixture.componentInstance.preview()[0].offset_x).toBe(0.01);
    expect(saveIcon('Floor Plan')).not.toBeNull();
  });

  it('keeps a failed draft when switching away and back', () => {
    const component = fixture.componentInstance;
    component.selectLayer(floorPlan.id);
    component.rotate(-90);
    updateLayer.mockReturnValueOnce(throwError(() => new Error('Offline')));
    component.save();

    component.selectLayer(furniture.id);
    component.selectLayer(floorPlan.id);
    fixture.detectChanges();

    expect(component.draft()?.rotation).toBe(180);
    expect(saveIcon('Floor Plan')).not.toBeNull();
    expect(saveIcon('Furniture')).toBeNull();
  });

  it('deletes the confirmed row while keeping another layer selected and editable', () => {
    const component = fixture.componentInstance;
    component.selectLayer(furniture.id);
    component.edit('opacity', 0.8);
    component.layerRemoved.subscribe(() => fixture.componentRef.setInput('layers', [furniture]));
    const confirm = vi
      .spyOn(window, 'confirm')
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);
    removeLayer.mockReturnValueOnce(of(undefined));
    fixture.detectChanges();

    const deleteRow: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-label="Delete layer Floor Plan"]',
    );
    deleteRow.click();
    expect(confirm).toHaveBeenCalledWith('Delete the layer “Floor Plan” from the floor plan?');
    expect(removeLayer).not.toHaveBeenCalled();

    deleteRow.click();
    fixture.detectChanges();
    expect(removeLayer).toHaveBeenCalledExactlyOnceWith(location, floorPlan.id);
    expect(component.selected()).toBe(furniture.id);
    expect(component.draft()?.opacity).toBe(0.8);
    expect(saveIcon('Furniture')).not.toBeNull();
  });
});
