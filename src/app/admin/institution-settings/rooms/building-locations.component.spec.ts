import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {Router, provideRouter} from '@angular/router';
import {RouterTestingHarness} from '@angular/router/testing';
import {Subject, of, throwError} from 'rxjs';
import {LocationRoom} from 'src/app/api/models/locations/location-room';
import {
  BuildingFloor,
  CampusLocationsService,
  FloorDetails,
  FloorLayer,
  FloorLocation,
  RoomPlan,
} from 'src/app/api/services/campus-locations.service';
import {LocationRoomService} from 'src/app/api/services/locations/location-room.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {BuildingLocationsComponent} from './building-locations.component';

const buildingUrl = '/campuses/1/locations/1';
const floors: BuildingFloor[] = [
  {id: 1, code: 'LG', display_name: 'Lower Ground', level: -1},
  {id: 2, code: '0G', display_name: 'Ground', level: 0},
];

function floorDetails(floor: BuildingFloor) {
  const layers: FloorLayer[] = [];
  const rooms = [
    Object.assign(new LocationRoom(), {id: floor.id * 10, roomCode: `${floor.code}01`}),
  ];
  return {...floor, layers, rooms};
}

describe('BuildingLocationsComponent', () => {
  const getFloor = vi.fn((location: FloorLocation) =>
    of(floorDetails(floors[location.floorId - 1])),
  );
  const getLayerImage = vi.fn<CampusLocationsService['getLayerImage']>();
  const getRoomImage = vi.fn<CampusLocationsService['getRoomImage']>();
  const getRoom = vi.fn(({id}: FloorLocation & {id: number}) =>
    of(Object.assign(new LocationRoom(), {id, layout: null})),
  );
  const updateFloor = vi.fn((location: FloorLocation, details: FloorDetails) =>
    of({...details, id: location.floorId}),
  );
  const deleteFloor = vi.fn(() => of(undefined));
  const updateRoom = vi.fn<LocationRoomService['updateRoom']>((_location, id, details) =>
    of(Object.assign(new LocationRoom(), {id, ...details})),
  );
  const deleteRoom = vi.fn(() => of(undefined));
  const showConfirmation = vi.fn<ConfirmationModalService['show']>();
  const reportError = vi.fn();
  let harness: RouterTestingHarness;
  let router: Router;

  beforeEach(async () => {
    getFloor.mockClear();
    getLayerImage.mockReset();
    getRoomImage.mockReset();
    getRoom.mockClear();
    updateFloor.mockClear();
    deleteFloor.mockClear();
    updateRoom.mockClear();
    deleteRoom.mockClear();
    showConfirmation.mockClear();
    reportError.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {path: 'campuses/:campusId/locations/:buildingId', component: BuildingLocationsComponent},
        ]),
        {
          provide: CampusLocationsService,
          useValue: {
            getBuilding: () =>
              of({
                id: 1,
                code: '000940',
                full_name: 'Alan Finkel Building',
                campus_name: 'Clayton',
                floors,
              }),
            getFloor,
            getLayerImage,
            getRoomImage,
            updateFloor,
            deleteFloor,
          },
        },
        {provide: LocationRoomService, useValue: {get: getRoom, updateRoom, delete: deleteRoom}},
        {provide: ConfirmationModalService, useValue: {show: showConfirmation}},
        {provide: AlertService, useValue: {error: reportError, success: vi.fn()}},
      ],
    }).overrideComponent(BuildingLocationsComponent, {set: {template: ''}});
    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('opens the bookmarked room when its floor data arrives', async () => {
    const response: Subject<ReturnType<typeof floorDetails>> = new Subject();
    getFloor.mockReturnValueOnce(response);
    const component = await harness.navigateByUrl(
      `${buildingUrl}?floor=2&room=20`,
      BuildingLocationsComponent,
    );

    expect(getFloor).toHaveBeenCalledExactlyOnceWith({campusId: 1, buildingId: 1, floorId: 2});
    expect(component.roomId()).toBeNull();
    response.next(floorDetails(floors[1]));
    response.complete();
    expect(component.panel()).toBe('room');
    expect(component.roomId()).toBe(20);
  });

  it('updates selection through the URL and reuses the current floor when switching views', async () => {
    const floor = floorDetails(floors[0]);
    floor.rooms[0].name = 'Collaborative';
    floor.rooms[0].hasRoomImage = true;
    getFloor.mockReturnValueOnce(of(floor));
    const component = await harness.navigateByUrl(buildingUrl, BuildingLocationsComponent);
    const roomItems = component.roomItems();
    expect(roomItems[0]).toMatchObject({
      description: 'Collaborative',
      planStatus: 'Uploaded room plan',
    });
    component.selectRoom(10);
    await harness.fixture.whenStable();

    expect(router.parseUrl(router.url).queryParams).toEqual({floor: '1', room: '10'});
    expect(component.roomId()).toBe(10);
    expect(component.roomItems()).toEqual(roomItems);

    component.selectFloor(1);
    await harness.fixture.whenStable();
    expect(router.parseUrl(router.url).queryParams).toEqual({floor: '1'});
    expect(component.panel()).toBe('floor');
    expect(getFloor).toHaveBeenCalledTimes(1);
  });

  it('keeps the current room and floor images visible until the next floor images arrive', async () => {
    const revokeURL = vi.fn();
    vi.stubGlobal(
      'URL',
      class extends URL {
        static override createObjectURL = vi
          .fn()
          .mockReturnValueOnce('blob:old-floor')
          .mockReturnValueOnce('blob:new-floor');
        static override revokeObjectURL = revokeURL;
      },
    );
    const layer: FloorLayer = {
      id: 1,
      position: 0,
      name: 'Floor plan',
      rotation: 0,
      scale: 1,
      offset_x: 0,
      offset_y: 0,
      opacity: 1,
    };
    getFloor.mockReturnValueOnce(of({...floorDetails(floors[0]), layers: [layer]}));
    getLayerImage.mockReturnValueOnce(of(new Blob()));
    const component = await harness.navigateByUrl(
      `${buildingUrl}?floor=1&room=10`,
      BuildingLocationsComponent,
    );

    const image: Subject<Blob> = new Subject();
    getFloor.mockReturnValueOnce(of({...floorDetails(floors[1]), layers: [{...layer, id: 2}]}));
    getLayerImage.mockReturnValueOnce(image);
    await harness.navigateByUrl(`${buildingUrl}?floor=2&room=20`, BuildingLocationsComponent);

    expect(component.loadingFloor()).toBe(true);
    expect(component.floorSelection()).toBe(2);
    expect(component.floorId()).toBe(1);
    expect(component.roomId()).toBe(10);
    expect(component.layers()[0].url).toBe('blob:old-floor');
    expect(revokeURL).not.toHaveBeenCalled();

    image.next(new Blob());
    image.complete();

    expect(component.loadingFloor()).toBe(false);
    expect(component.floorId()).toBe(2);
    expect(component.roomId()).toBe(20);
    expect(component.layers()[0].url).toBe('blob:new-floor');
    expect(revokeURL).toHaveBeenCalledWith('blob:old-floor');
  });

  it('keeps the current room open until the selected room and its image arrive', async () => {
    const floor = floorDetails(floors[0]);
    const layout: RoomPlan = {id: 1, lock_version: 0, source: 'image', mask_points: [], tables: []};
    const room = Object.assign(new LocationRoom(), {id: 11, roomCode: 'LG02', layout});
    getFloor.mockReturnValueOnce(of({...floor, rooms: [...floor.rooms, room]}));
    const component = await harness.navigateByUrl(
      `${buildingUrl}?floor=1&room=10`,
      BuildingLocationsComponent,
    );
    const currentPlan = component.roomPlan();
    const details: Subject<LocationRoom> = new Subject();
    const image: Subject<Blob> = new Subject();
    getRoom.mockReturnValueOnce(details);
    getRoomImage.mockReturnValueOnce(image);

    await harness.navigateByUrl(`${buildingUrl}?floor=1&room=11`, BuildingLocationsComponent);
    expect(component.roomSelection()).toBe(11);
    expect(component.roomId()).toBe(10);
    expect(component.roomPlan()).toBe(currentPlan);

    details.next(room);
    details.complete();
    expect(component.loadingRoom()).toBe(true);
    expect(component.loadingRoomPlan()).toBe(true);
    expect(component.roomPlan()).toBe(currentPlan);

    const blob = new Blob();
    image.next(blob);
    image.complete();
    expect(component.loadingRoom()).toBe(false);
    expect(component.loadingRoomPlan()).toBe(false);
    expect(component.roomId()).toBe(11);
    expect(component.roomPlan()).toEqual({id: 11, layout, image: blob});
    expect(getFloor).toHaveBeenCalledOnce();
  });

  it('keeps the visible room if a room switch is superseded', async () => {
    const floor = floorDetails(floors[0]);
    const room = Object.assign(new LocationRoom(), {id: 11, roomCode: 'LG02', layout: null});
    getFloor.mockReturnValueOnce(of({...floor, rooms: [...floor.rooms, room]}));
    const component = await harness.navigateByUrl(
      `${buildingUrl}?floor=1&room=10`,
      BuildingLocationsComponent,
    );
    const details: Subject<LocationRoom> = new Subject();
    getRoom.mockReturnValueOnce(details);
    await harness.navigateByUrl(`${buildingUrl}?floor=1&room=11`, BuildingLocationsComponent);
    await harness.navigateByUrl(`${buildingUrl}?floor=1&room=10`, BuildingLocationsComponent);

    details.next(room);
    details.complete();
    expect(component.loadingRoom()).toBe(false);
    expect(component.roomSelection()).toBe(10);
    expect(component.roomId()).toBe(10);
    expect(getRoom).toHaveBeenCalledTimes(2);
  });

  it('cancels a pending floor switch when the current floor is selected again', async () => {
    const component = await harness.navigateByUrl(buildingUrl, BuildingLocationsComponent);
    const response: Subject<ReturnType<typeof floorDetails>> = new Subject();
    getFloor.mockReturnValueOnce(response);

    await harness.navigateByUrl(`${buildingUrl}?floor=2`, BuildingLocationsComponent);
    expect(component.floorSelection()).toBe(2);
    await harness.navigateByUrl(`${buildingUrl}?floor=1`, BuildingLocationsComponent);
    response.next(floorDetails(floors[1]));
    response.complete();

    expect(component.loadingFloor()).toBe(false);
    expect(component.floorSelection()).toBe(1);
    expect(component.floorId()).toBe(1);
    expect(getFloor).toHaveBeenCalledTimes(2);
  });

  it('shows the floor details if the room in the URL is outside the selected floor', async () => {
    const component = await harness.navigateByUrl(
      `${buildingUrl}?floor=2&room=10`,
      BuildingLocationsComponent,
    );
    expect(component.panel()).toBe('floor');
    expect(component.selectedFloor()?.code).toBe('0G');
    expect(component.floorDraft()).toBeNull();
    expect(component.roomId()).toBeNull();
  });

  it('keeps floor details read-only until editing and updates the displayed name after Save', async () => {
    const component = await harness.navigateByUrl(buildingUrl, BuildingLocationsComponent);
    expect(component.selectedFloor()?.display_name).toBe('Lower Ground');
    expect(component.floorDraft()).toBeNull();

    component.editFloor();
    component.floorDraft()!.display_name = 'Draft name';
    component.cancelFloor();
    expect(component.floorDraft()).toBeNull();
    expect(component.floorItems()[0].title).toBe('Lower Ground');
    expect(updateFloor).not.toHaveBeenCalled();

    component.editFloor();
    const draft = component.floorDraft()!;
    draft.display_name = 'Lower Ground Floor';
    component.saveFloor(draft);
    expect(updateFloor).toHaveBeenCalledExactlyOnceWith(
      {campusId: 1, buildingId: 1, floorId: 1},
      draft,
    );
    expect(component.floorDraft()).toBeNull();
    expect(component.selectedFloor()?.display_name).toBe('Lower Ground Floor');
    expect(component.floorItems()[0].title).toBe('Lower Ground Floor');
  });

  it('removes an empty floor after confirmation and opens the next floor', async () => {
    getFloor.mockReturnValueOnce(of({...floorDetails(floors[0]), rooms: []}));
    const component = await harness.navigateByUrl(
      `${buildingUrl}?floor=1`,
      BuildingLocationsComponent,
    );

    component.confirmDeleteFloor();
    expect(showConfirmation.mock.lastCall?.[0]).toBe('Delete floor LG?');
    expect(deleteFloor).not.toHaveBeenCalled();
    showConfirmation.mock.lastCall?.[2]?.();
    await harness.fixture.whenStable();

    expect(deleteFloor).toHaveBeenCalledExactlyOnceWith({campusId: 1, buildingId: 1, floorId: 1});
    expect(component.floorItems().map(({id}) => id)).toEqual([2]);
    expect(component.selectedFloor()?.id).toBe(2);
    expect(router.parseUrl(router.url).queryParams).toEqual({floor: '2'});
  });

  it('updates the selected room code and optional name from its header', async () => {
    const component = await harness.navigateByUrl(
      `${buildingUrl}?floor=1&room=10`,
      BuildingLocationsComponent,
    );
    component.editRoomDetails(component.selectedRoom()!);
    const draft = component.roomDetailsDraft()!;
    draft.roomCode = 'LG02';
    draft.name = '  Collaborative  ';
    component.saveRoomDetails(draft);

    expect(updateRoom).toHaveBeenCalledExactlyOnceWith(
      {campusId: 1, buildingId: 1, floorId: 1},
      10,
      {roomCode: 'LG02', name: 'Collaborative'},
    );
    expect(component.selectedRoom()?.name).toBe('Collaborative');
    expect(component.roomItems()[0].title).toBe('LG02');
    expect(component.roomId()).toBe(10);
    expect(component.roomDetailsDraft()).toBeNull();
  });

  it('keeps the room header editable if its update fails', async () => {
    updateRoom.mockReturnValueOnce(
      throwError(() => ({error: {error: 'Room code is already in use.'}})),
    );
    const component = await harness.navigateByUrl(
      `${buildingUrl}?floor=1&room=10`,
      BuildingLocationsComponent,
    );
    component.editRoomDetails(component.selectedRoom()!);
    const draft = component.roomDetailsDraft()!;
    draft.roomCode = 'LG02';
    component.saveRoomDetails(draft);

    expect(component.roomItems()[0].title).toBe('LG01');
    expect(component.roomDetailsDraft()).toBe(draft);
    expect(component.busy()).toBe(false);
    expect(reportError).toHaveBeenCalledWith('Room code is already in use.');
  });

  it('moves inactive rooms below active rooms and restores their saved floor outlines when enabled', async () => {
    const floor = floorDetails(floors[0]);
    const outline = [
      {x: 0.1, y: 0.1},
      {x: 0.2, y: 0.1},
      {x: 0.2, y: 0.2},
    ];
    floor.rooms[0].active = true;
    floor.rooms[0].floorOutline = outline;
    floor.rooms.push(Object.assign(new LocationRoom(), {id: 11, roomCode: 'LG02'}));
    getFloor.mockReturnValueOnce(of(floor));
    const component = await harness.navigateByUrl(
      `${buildingUrl}?floor=1&room=10`,
      BuildingLocationsComponent,
    );

    updateRoom.mockReturnValueOnce(
      of(Object.assign(new LocationRoom(), {id: 10, roomCode: 'LG01', active: false})),
    );
    component.editRoomDetails(component.selectedRoom()!);
    const inactiveDraft = component.roomDetailsDraft()!;
    inactiveDraft.active = false;
    expect(component.selectedRoom()?.active).toBe(true);
    expect(updateRoom).not.toHaveBeenCalled();
    component.saveRoomDetails(inactiveDraft);
    expect(updateRoom).toHaveBeenLastCalledWith({campusId: 1, buildingId: 1, floorId: 1}, 10, {
      active: false,
    });
    expect(component.roomItems().map(({id}) => id)).toEqual([11, 10]);
    expect(component.roomItems()[1]).toMatchObject({
      inactive: true,
      planStatus: 'Saved room outline',
    });
    expect(component.floorRoomOutlines()).toEqual([]);
    expect(component.roomId()).toBe(10);

    updateRoom.mockReturnValueOnce(
      of(Object.assign(new LocationRoom(), {id: 10, roomCode: 'LG01', active: true})),
    );
    component.editRoomDetails(component.selectedRoom()!);
    const activeDraft = component.roomDetailsDraft()!;
    expect(activeDraft.active).toBe(false);
    activeDraft.active = true;
    component.saveRoomDetails(activeDraft);
    expect(updateRoom).toHaveBeenLastCalledWith({campusId: 1, buildingId: 1, floorId: 1}, 10, {
      active: true,
    });
    expect(component.roomItems().map(({id}) => id)).toEqual([10, 11]);
    expect(component.floorRoomOutlines()).toEqual([{id: 10, label: 'LG01', points: outline}]);
  });

  it('removes the selected room and clears it from the URL after deletion is confirmed', async () => {
    const component = await harness.navigateByUrl(
      `${buildingUrl}?floor=1&room=10`,
      BuildingLocationsComponent,
    );

    component.confirmDeleteRoom(10);
    expect(showConfirmation.mock.lastCall?.[0]).toBe('Delete room LG01?');
    expect(deleteRoom).not.toHaveBeenCalled();
    showConfirmation.mock.lastCall?.[2]?.();
    await harness.fixture.whenStable();

    expect(deleteRoom).toHaveBeenCalledExactlyOnceWith({
      campusId: 1,
      buildingId: 1,
      floorId: 1,
      id: 10,
    });
    expect(component.roomItems()).toEqual([]);
    expect(component.panel()).toBe('floor');
    expect(router.parseUrl(router.url).queryParams).toEqual({floor: '1'});
  });
});
