import {HttpClient} from '@angular/common/http';
import {Injectable, inject} from '@angular/core';
import {map} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';
import {RoomPlanOrientation} from '../models/locations/room-plan-orientation';
import {LocationRoomService} from './locations/location-room.service';

export interface BuildingDetails {
  code: string;
  full_name: string;
  address_line1: string | null;
  address_line2: string | null;
}

export interface CampusBuilding extends BuildingDetails {
  id: number;
}

export interface FloorDetails {
  code: string;
  display_name: string;
  level: number;
}

export interface BuildingFloor extends FloorDetails {
  id: number;
}

export interface FloorLocation {
  campusId: number;
  buildingId: number;
  floorId: number;
}

export interface LayerAlignment {
  name: string;
  rotation: number;
  scale: number;
  offset_x: number;
  offset_y: number;
  opacity: number;
}

export interface FloorLayer extends LayerAlignment {
  id: number;
  position: number;
}

export interface PlanPoint {
  x: number;
  y: number;
}

export interface RoomTable extends PlanPoint {
  id: number;
  label: string;
}

export interface RoomPlan extends Partial<RoomPlanOrientation> {
  id: number;
  lock_version: number;
  source: 'floor' | 'image';
  mask_points: PlanPoint[];
  tables: RoomTable[];
}

@Injectable({providedIn: 'root'})
export class CampusLocationsService {
  private readonly http = inject(HttpClient);
  private readonly rooms = inject(LocationRoomService);

  private buildingsUrl(campusId: number) {
    return `${API_URL}/campuses/${campusId}/buildings`;
  }

  private floorUrl(location: FloorLocation) {
    return `${this.buildingsUrl(location.campusId)}/${location.buildingId}/floors/${location.floorId}`;
  }

  getBuildings(campusId: number) {
    return this.http.get<{campus_name: string; buildings: CampusBuilding[]}>(
      this.buildingsUrl(campusId),
    );
  }

  createBuilding(campusId: number, details: BuildingDetails) {
    return this.http.post<CampusBuilding>(this.buildingsUrl(campusId), details);
  }

  getBuilding(campusId: number, buildingId: number) {
    return this.http.get<CampusBuilding & {campus_name: string; floors: BuildingFloor[]}>(
      `${this.buildingsUrl(campusId)}/${buildingId}`,
    );
  }

  updateBuilding(campusId: number, buildingId: number, details: BuildingDetails) {
    return this.http.put<CampusBuilding>(`${this.buildingsUrl(campusId)}/${buildingId}`, details);
  }

  createFloor(campusId: number, buildingId: number, details: FloorDetails) {
    return this.http.post<BuildingFloor>(
      `${this.buildingsUrl(campusId)}/${buildingId}/floors`,
      details,
    );
  }

  getFloor(location: FloorLocation) {
    return this.http
      .get<
        BuildingFloor & {
          layers: FloorLayer[];
          rooms: {
            id: number;
            room_code: string;
            name?: string | null;
            floor_outline?: PlanPoint[];
            has_room_image?: boolean;
          }[];
        }
      >(this.floorUrl(location))
      .pipe(
        map(({rooms, ...floor}) => ({
          ...floor,
          rooms: rooms.map((room) => this.rooms.buildInstance(room)),
        })),
      );
  }

  updateFloor(location: FloorLocation, details: FloorDetails) {
    return this.http.put<BuildingFloor>(this.floorUrl(location), details);
  }

  deleteFloor(location: FloorLocation) {
    return this.http.delete<void>(this.floorUrl(location));
  }

  addLayer(location: FloorLocation, image: File) {
    const body = new FormData();
    body.append('name', image.name.replace(/\.[^.]+$/, '') || image.name);
    body.append('image', image);
    return this.http.post<FloorLayer>(`${this.floorUrl(location)}/layers`, body);
  }

  getLayerImage(location: FloorLocation, layerId: number) {
    return this.http.get(`${this.floorUrl(location)}/layers/${layerId}/image`, {
      responseType: 'blob',
    });
  }

  updateLayer(location: FloorLocation, layerId: number, alignment: LayerAlignment) {
    return this.http.put<FloorLayer>(`${this.floorUrl(location)}/layers/${layerId}`, alignment);
  }

  removeLayer(location: FloorLocation, layerId: number) {
    return this.http.delete<void>(`${this.floorUrl(location)}/layers/${layerId}`);
  }

  getRoomImage(location: FloorLocation, roomId: number) {
    return this.http.get(`${this.floorUrl(location)}/rooms/${roomId}/layout/image`, {
      responseType: 'blob',
    });
  }

  saveRoomPlan(
    location: FloorLocation,
    roomId: number,
    layout: RoomPlan | null,
    source: RoomPlan['source'],
    maskPoints: PlanPoint[],
    markers: RoomTable[],
    image: File | null,
    orientation: RoomPlanOrientation,
  ) {
    const plan = {
      id: layout?.id,
      lock_version: layout?.lock_version,
      source,
      ...orientation,
      mask_points: source === 'floor' ? maskPoints : [],
      tables: markers.map(({id, label, x, y}) => ({id: id > 0 ? id : undefined, label, x, y})),
    };
    const body = new FormData();
    body.append('plan', JSON.stringify(plan));
    if (source === 'image' && image) {
      body.append('image', image);
    }
    return this.http.put<RoomPlan>(`${this.floorUrl(location)}/rooms/${roomId}/layout`, body);
  }

  removeRoomPlan(location: FloorLocation, roomId: number, {id, lock_version}: RoomPlan) {
    return this.http.delete<void>(`${this.floorUrl(location)}/rooms/${roomId}/layout`, {
      params: {id, lock_version},
    });
  }
}
