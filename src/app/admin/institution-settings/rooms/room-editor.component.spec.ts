import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {TestbedHarnessEnvironment} from '@angular/cdk/testing/testbed';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatButtonHarness} from '@angular/material/button/testing';
import {MatDialog} from '@angular/material/dialog';
import {MatDialogHarness} from '@angular/material/dialog/testing';
import {MatInputHarness} from '@angular/material/input/testing';
import {MatMenuHarness} from '@angular/material/menu/testing';
import {Subject, firstValueFrom, of} from 'rxjs';
import {LocationRoom} from 'src/app/api/models/locations/location-room';
import {DEFAULT_ROOM_PLAN_ORIENTATION} from 'src/app/api/models/locations/room-plan-orientation';
import {CampusLocationsService, RoomPlan} from 'src/app/api/services/campus-locations.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {LocationDrafts} from './location-drafts';
import {RoomEditorComponent} from './room-editor.component';

const room = Object.assign(new LocationRoom(), {id: 1, roomCode: 'LG01'});
const floorLayer = {
  id: 1,
  position: 0,
  name: 'Floor Plan',
  url: 'blob:floor-image',
  rotation: 270,
  scale: 1,
  offset_x: 0,
  offset_y: 0,
  opacity: 1,
};
const floorMask = [
  {x: 0, y: 0},
  {x: 1, y: 0},
  {x: 1, y: 1},
  {x: 0, y: 1},
];

describe('RoomEditorComponent plan source', () => {
  let fixture: ComponentFixture<RoomEditorComponent>;
  const saveRoomPlan = vi.fn();
  const removeRoomPlan = vi.fn();
  const showConfirmation = vi.fn<ConfirmationModalService['show']>();

  beforeEach(() => {
    saveRoomPlan.mockClear();
    removeRoomPlan.mockReset();
    showConfirmation.mockClear();
    vi.stubGlobal(
      'URL',
      class extends URL {
        static override createObjectURL() {
          return 'blob:room-image';
        }

        static override revokeObjectURL = vi.fn();
      },
    );

    TestBed.configureTestingModule({
      providers: [
        LocationDrafts,
        {
          provide: CampusLocationsService,
          useValue: {saveRoomPlan, removeRoomPlan},
        },
        {provide: ConfirmationModalService, useValue: {show: showConfirmation}},
        {provide: AlertService, useValue: {error: vi.fn(), success: vi.fn()}},
      ],
    });
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
  });

  function openRoom(
    layout: RoomPlan | null,
    hasFloorPlan = true,
    layouts = layout ? [layout] : [],
  ): RoomEditorComponent {
    fixture = TestBed.createComponent(RoomEditorComponent);
    fixture.componentRef.setInput('location', {campusId: 1, buildingId: 1, floorId: 1});
    fixture.componentRef.setInput('room', room);
    fixture.componentRef.setInput('floorLayers', hasFloorPlan ? [floorLayer] : []);
    fixture.componentRef.setInput('initialPlan', {
      layout,
      layouts,
      image: layouts.some(({source}) => source === 'image') ? new Blob() : null,
    });
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  function button(label: string): HTMLButtonElement {
    const card: HTMLElement = fixture.nativeElement;
    return Array.from(card.querySelectorAll('button')).find(
      (element) =>
        element.getAttribute('aria-label') === label || element.textContent?.trim() === label,
    )!;
  }

  async function openPlanMenu(): Promise<MatMenuHarness> {
    const toolbar = await TestbedHarnessEnvironment.loader(fixture).getChildLoader(
      '[aria-label="Room plan tools"]',
    );
    const menu = await toolbar.getHarness(
      MatMenuHarness.with({selector: '[aria-label="Room plan options"]'}),
    );
    await menu.open();
    return menu;
  }

  it('defaults to shared floor layers and offers both outline tools from the canvas', async () => {
    const component = openRoom(null);
    const card: HTMLElement = fixture.nativeElement;
    const planHeading = Array.from(card.querySelectorAll('h3')).find(
      ({textContent}) => textContent === 'Room plan',
    );

    expect(component.source()).toBe('floor');
    expect(planHeading?.parentElement?.textContent).not.toContain('Upload room plan');
    expect(planHeading?.parentElement?.querySelector('[aria-label="Add table"]')).toBeNull();
    expect(card.querySelector('mat-button-toggle-group')).toBeNull();
    expect(card.textContent).not.toContain('Unsaved changes');
    expect(button('Save room plan')).toBeUndefined();

    const toolbar = await TestbedHarnessEnvironment.loader(fixture).getChildLoader(
      '[aria-label="Room plan tools"]',
    );
    const menu = await toolbar.getHarness(
      MatMenuHarness.with({selector: '[aria-label="Create room outline"]'}),
    );
    await menu.open();
    expect(await menu.getItems({text: /Draw rectangle$/})).toHaveLength(1);
    expect(await menu.getItems({text: /Draw room outline$/})).toHaveLength(1);
  });

  it('opens the upload picker from the toolbar even when the room has no plan', async () => {
    openRoom(null, false);
    const picker: HTMLInputElement = fixture.nativeElement.querySelector('input[type="file"]');
    const click = vi.spyOn(picker, 'click').mockImplementationOnce(() => undefined);
    const menu = await openPlanMenu();
    const [upload] = await menu.getItems({text: /Upload room plan$/});
    await upload.click();

    expect(click).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.querySelector('f-plan-canvas')).toBeNull();
  });

  it('keeps the current source when the picker is cancelled and previews a selected image', () => {
    const component = openRoom(null);
    const picker: HTMLInputElement = fixture.nativeElement.querySelector('input[type="file"]');
    component.startOutline();

    picker.dispatchEvent(new Event('change'));
    expect(component.source()).toBe('floor');
    expect(component.outline()?.points).toEqual([]);
    expect(component.hasUnsavedChanges()).toBe(false);

    const file = new File(['image'], 'room.png', {type: 'image/png'});
    Object.defineProperty(picker, 'files', {value: [file]});
    picker.dispatchEvent(new Event('change'));
    expect(component.source()).toBe('image');
    expect(component.images()[0].url).toBe('blob:room-image');
    expect(component.hasUnsavedChanges()).toBe(true);
    expect(saveRoomPlan).not.toHaveBeenCalled();
  });

  it('keeps an existing image selected and can switch to the floor plan from the menu', async () => {
    const component = openRoom({
      id: 1,
      lock_version: 0,
      source: 'image',
      mask_points: [],
      tables: [],
    });

    expect(component.source()).toBe('image');
    const menu = await openPlanMenu();
    const [useFloorPlan] = await menu.getItems({text: /Use floor plan$/});
    await useFloorPlan.click();

    expect(component.source()).toBe('floor');
    expect(component.images()).toEqual([floorLayer]);
    expect(component.hasUnsavedChanges()).toBe(true);
    component.changeSource('image');
    expect(component.hasUnsavedChanges()).toBe(false);
    expect(saveRoomPlan).not.toHaveBeenCalled();
  });

  it('uses each saved plan and retains unsaved tables for the inactive source', () => {
    const floor: RoomPlan = {
      id: 1,
      lock_version: 3,
      source: 'floor',
      mask_points: floorMask,
      tables: [{id: 3, label: '1', x: 0.2, y: 0.2}],
    };
    const image: RoomPlan = {
      id: 2,
      lock_version: 1,
      source: 'image',
      mask_points: [],
      tables: [{id: 4, label: '2', x: 0.6, y: 0.6}],
    };
    const component = openRoom(floor, true, [floor, image]);
    const moved = {...floor.tables[0], x: 0.4};
    component.moveTable(moved);
    component.changeSource('image');
    expect(component.markers()).toEqual(image.tables);
    expect(component.images()[0].url).toBe('blob:room-image');
    saveRoomPlan.mockReturnValueOnce(of({...image, lock_version: 2}));
    component.savePlan();
    expect(saveRoomPlan.mock.lastCall?.[2]).toBe(image);
    component.changeSource('floor');
    expect(component.markers()).toEqual([moved]);
    expect(component.mask()).toEqual(floorMask);
  });

  it('restores a room draft when its editor is reopened and keeps its original revision', () => {
    const layout: RoomPlan = {
      id: 2,
      lock_version: 1,
      source: 'floor',
      mask_points: floorMask,
      tables: [{id: 3, label: '1', x: 0.2, y: 0.2}],
    };
    const moved = {...layout.tables[0], x: 0.4};
    openRoom(layout).moveTable(moved);
    fixture.destroy();

    const reopened = openRoom({...layout, lock_version: 2});
    expect(reopened.markers()).toEqual([moved]);
    expect(reopened.hasUnsavedChanges()).toBe(true);
    saveRoomPlan.mockReturnValueOnce(of({...layout, tables: [moved]}));
    reopened.savePlan();
    expect(saveRoomPlan.mock.lastCall?.[2]).toBe(layout);
  });

  it('only shows Save room plan for a changed table and clears the label after saving', () => {
    const layout: RoomPlan = {
      id: 1,
      lock_version: 0,
      source: 'floor',
      rotation: -90,
      scale: 1.2,
      mask_points: floorMask,
      tables: [{id: 4, label: '2', x: 0.2, y: 0.2}],
    };
    const component = openRoom(layout);
    const moved = {id: 4, label: '2', x: 0.45, y: 0.6};
    saveRoomPlan.mockReturnValueOnce(of({...layout, tables: [moved]}));

    component.moveTable({id: moved.id, x: moved.x, y: moved.y});
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Unsaved changes');
    component.moveTable(layout.tables[0]);
    fixture.detectChanges();
    expect(button('Save room plan')).toBeUndefined();
    expect(fixture.nativeElement.textContent).not.toContain('Unsaved changes');

    component.moveTable(moved);
    fixture.detectChanges();
    const canvas: HTMLElement = fixture.nativeElement.querySelector('f-plan-canvas');
    expect(button('Save room plan').compareDocumentPosition(canvas)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    button('Save room plan').click();

    expect(saveRoomPlan).toHaveBeenCalledExactlyOnceWith(
      {campusId: 1, buildingId: 1, floorId: 1},
      room.id,
      layout,
      'floor',
      layout.mask_points,
      [moved],
      null,
      {rotation: -90, scale: 1.2},
    );
    fixture.detectChanges();
    expect(button('Save room plan')).toBeUndefined();
    expect(fixture.nativeElement.textContent).not.toContain('Unsaved changes');
  });

  it('rotates in either direction and saves the angle without changing the saved scale', async () => {
    const layout: RoomPlan = {
      id: 1,
      lock_version: 0,
      source: 'floor',
      mask_points: [],
      tables: [],
      rotation: -90,
      scale: 1.25,
    };
    const component = openRoom(layout);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const edit = await loader.getHarness(
      MatButtonHarness.with({selector: '[aria-label="Edit plan orientation"]'}),
    );
    await edit.click();
    expect(button('Save orientation').disabled).toBe(true);
    const left = await loader.getHarness(
      MatButtonHarness.with({selector: '[aria-label="Rotate left 90°"]'}),
    );
    const right = await loader.getHarness(
      MatButtonHarness.with({selector: '[aria-label="Rotate right 90°"]'}),
    );
    await left.click();
    expect(component.previewOrientation()).toEqual({rotation: 180, scale: 1.25});
    await right.click();
    expect(component.hasUnsavedChanges()).toBe(false);
    await right.click();

    const orientation = {rotation: 0, scale: 1.25};
    expect(component.previewOrientation()).toEqual(orientation);
    expect(fixture.nativeElement.textContent).toContain('Unsaved changes');
    expect(saveRoomPlan).not.toHaveBeenCalled();
    saveRoomPlan.mockReturnValueOnce(of({...layout, ...orientation, lock_version: 1}));

    await (await loader.getHarness(MatButtonHarness.with({text: 'Save orientation'}))).click();
    expect(saveRoomPlan).toHaveBeenCalledExactlyOnceWith(
      {campusId: 1, buildingId: 1, floorId: 1},
      room.id,
      layout,
      'floor',
      [],
      [],
      null,
      orientation,
    );
    expect(component.rotationDraft()).toBeNull();
    expect(component.previewOrientation()).toEqual(orientation);
    expect(component.hasUnsavedChanges()).toBe(false);
    expect(component.canResetPlan()).toBe(true);
  });

  it('can add and save tables on shared floor layers before drawing an outline', async () => {
    const component = openRoom(null);
    const table = {id: 4, label: '1', x: 0.25, y: 0.5};
    const tableButton = await TestbedHarnessEnvironment.loader(fixture).getHarness(
      MatButtonHarness.with({selector: '[aria-label="Add table"]'}),
    );
    await tableButton.click();
    component.placePoint({x: table.x, y: table.y});
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('select')).toBeNull();
    saveRoomPlan.mockReturnValueOnce(
      of({id: 1, lock_version: 0, source: 'floor', mask_points: [], tables: [table]}),
    );

    button('Save room plan').click();
    expect(saveRoomPlan).toHaveBeenCalledExactlyOnceWith(
      {campusId: 1, buildingId: 1, floorId: 1},
      room.id,
      null,
      'floor',
      [],
      [{...table, id: -1}],
      null,
      DEFAULT_ROOM_PLAN_ORIENTATION,
    );
    expect(component.mask()).toEqual([]);
    expect(component.markers()).toEqual([table]);
  });

  it('omits Reset room plan from the menu when the layout only references the shared floor', async () => {
    const component = openRoom({
      id: 1,
      lock_version: 0,
      source: 'floor',
      mask_points: [],
      tables: [],
    });

    expect(component.canResetPlan()).toBe(false);
    const menu = await openPlanMenu();
    expect(await menu.getItems({text: /Reset room plan$/})).toHaveLength(0);
  });

  it('resets the room plan from the toolbar only after confirmation', async () => {
    const layout: RoomPlan = {
      id: 1,
      lock_version: 2,
      source: 'floor',
      mask_points: floorMask,
      tables: [{id: 4, label: '1', x: 0.25, y: 0.5}],
    };
    const component = openRoom(layout);
    removeRoomPlan.mockReturnValueOnce(of(undefined));

    let menu = await openPlanMenu();
    const [reset] = await menu.getItems({text: /Reset room plan$/});
    await reset.click();
    expect(removeRoomPlan).not.toHaveBeenCalled();
    const [title, message, , cancel] = showConfirmation.mock.lastCall!;
    expect(title).toBe('Reset room plan');
    expect(message).toContain('outline, table markers, and orientation');
    cancel!();
    expect(removeRoomPlan).not.toHaveBeenCalled();

    menu = await openPlanMenu();
    const [confirmReset] = await menu.getItems({text: /Reset room plan$/});
    await confirmReset.click();
    showConfirmation.mock.lastCall?.[2]?.();
    expect(removeRoomPlan).toHaveBeenCalledExactlyOnceWith(
      {campusId: 1, buildingId: 1, floorId: 1},
      room.id,
      layout,
    );
    expect(component.canResetPlan()).toBe(false);
    expect(component.markers()).toEqual([]);
    expect(component.source()).toBe('floor');
  });

  it('renames a table through the dialog and removes only the chosen marker', async () => {
    const first = {id: 4, label: '1', x: 0.25, y: 0.5};
    const second = {id: 5, label: '2', x: 0.5, y: 0.5};
    const component = openRoom({
      id: 1,
      lock_version: 0,
      source: 'floor',
      mask_points: floorMask,
      tables: [first, second],
    });
    component.editTableNumber(first.id);
    const loader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const dialog = await loader.getHarness(MatDialogHarness);
    const input = await dialog.getHarness(MatInputHarness);
    const save = await dialog.getHarness(MatButtonHarness.with({text: 'Save'}));
    expect(await input.getValue()).toBe('1');
    await input.setValue('2');
    expect(await save.isDisabled()).toBe(true);
    await input.setValue('10');
    await save.click();
    await firstValueFrom(fixture.debugElement.injector.get(MatDialog).afterAllClosed);
    expect(component.markers()).toEqual([{...first, label: '10'}, second]);

    component.removeTable(second.id);
    expect(component.markers()).toEqual([{...first, label: '10'}]);
  });

  it('saves an outline from Apply, keeping the draft open for retry after a failed request', () => {
    const layout: RoomPlan = {
      id: 1,
      lock_version: 2,
      source: 'floor',
      mask_points: floorMask,
      tables: [{id: 4, label: '2', x: 0.2, y: 0.2}],
    };
    const component = openRoom(layout);
    const updatedMask = floorMask.map(({x, y}) => ({x: Math.max(0.1, x), y}));
    const failedRequest: Subject<RoomPlan> = new Subject();
    saveRoomPlan.mockReturnValueOnce(failedRequest);
    component.startOutline('edit-outline');
    fixture.detectChanges();
    expect(button('Apply outline').closest('[aria-label="Room outline tools"]')).not.toBeNull();
    expect(button('Redraw outline').disabled).toBe(false);
    expect(button('Cancel outline').disabled).toBe(false);
    expect(button('Add table').disabled).toBe(true);
    expect(button('Edit room outline').disabled).toBe(true);
    expect(button('Edit plan orientation').disabled).toBe(true);
    expect(button('Room plan options').disabled).toBe(true);
    expect(button('Apply outline').disabled).toBe(true);
    component.changeOutline(updatedMask);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Unsaved changes');

    button('Apply outline').click();
    expect(saveRoomPlan).toHaveBeenCalledExactlyOnceWith(
      {campusId: 1, buildingId: 1, floorId: 1},
      room.id,
      layout,
      'floor',
      updatedMask,
      layout.tables,
      null,
      DEFAULT_ROOM_PLAN_ORIENTATION,
    );
    fixture.detectChanges();
    expect(button('Apply outline').disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Saving outline…');
    expect(component.mask()).toEqual(floorMask);

    failedRequest.error({error: {error: 'Unable to save'}});
    fixture.detectChanges();
    expect(component.outline()?.points).toEqual(updatedMask);
    expect(button('Apply outline').disabled).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('Unsaved changes');

    saveRoomPlan.mockReturnValueOnce(of({...layout, mask_points: updatedMask, lock_version: 3}));
    button('Apply outline').click();
    expect(component.outline()).toBeNull();
    expect(component.mask()).toEqual(updatedMask);
    expect(component.hasUnsavedChanges()).toBe(false);
  });

  it('discards the outline draft on Escape without saving', () => {
    const component = openRoom({
      id: 1,
      lock_version: 2,
      source: 'floor',
      mask_points: floorMask,
      tables: [],
    });
    component.startOutline('edit-outline');
    component.changeOutline(floorMask.map(({x, y}) => ({x: Math.max(0.1, x), y})));
    fixture.detectChanges();
    const canvas: SVGSVGElement = fixture.nativeElement.querySelector('f-plan-canvas svg');
    const escape = new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true});
    canvas.dispatchEvent(escape);

    expect(escape.defaultPrevented).toBe(true);
    expect(component.outline()).toBeNull();
    expect(component.mask()).toEqual(floorMask);
    expect(saveRoomPlan).not.toHaveBeenCalled();
  });

  it('creates a floor plan when applying the first outline', () => {
    const component = openRoom(null);
    saveRoomPlan.mockReturnValueOnce(
      of({id: 1, lock_version: 0, source: 'floor', mask_points: floorMask, tables: []}),
    );
    component.startOutline('rectangle');
    component.closeOutline(floorMask);
    fixture.detectChanges();

    button('Apply outline').click();
    expect(saveRoomPlan).toHaveBeenCalledExactlyOnceWith(
      {campusId: 1, buildingId: 1, floorId: 1},
      room.id,
      null,
      'floor',
      floorMask,
      [],
      null,
      DEFAULT_ROOM_PLAN_ORIENTATION,
    );
    expect(component.canResetPlan()).toBe(true);
  });
});
