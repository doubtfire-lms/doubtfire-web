import {HttpClient} from '@angular/common/http';
import {Injectable, inject} from '@angular/core';
import {forkJoin, map, switchMap} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';

interface Point {
  x: number;
  y: number;
}

export interface FloorLayerDetails {
  id: string;
  name: string;
  width: number;
  height: number;
  rotation: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  opacity: number;
  visible: boolean;
}

export interface FloorRoom {
  id: string;
  name: string;
  points: Point[];
  tables?: RoomTable[];
}

export interface RoomTable {
  number: number;
  label?: string;
  layerId: string;
  // Indices in the immutable SVG source's imported shape order.
  edges: number[];
  anchor: Point;
}

interface SavedFloorPlan {
  id: string;
  revision: string;
  selectedRoomId: string;
  campusId: number;
  campus: string;
  building: string;
  level: string;
  fullName: string;
  addressLine1?: string;
  addressLine2?: string;
  rooms: FloorRoom[];
  layers: (FloorLayerDetails & {layer_id: number})[];
}

export interface AvailableRoom {
  id: number;
  building: string;
  level: string;
  room_code: string;
}

interface RoomPreview {
  building: string;
  level: string;
  room_code: string;
}

export interface ImageRoomDetails extends RoomPreview {
  campus_id: number;
  building_name: string;
}

export interface SavedRoomLayout extends ImageRoomDetails {
  layout_kind: 'floor' | 'image';
  id: number;
}

export interface RoomMarker extends Point {
  id: number;
  label: string;
}

export interface SavedRoomTables {
  id: number;
  tables: RoomMarker[];
  tables_revision: string;
}

export interface CampusBuilding {
  code: string;
  full_name: string;
  address_line1: string | null;
  address_line2: string | null;
  floors: {code: string; display_name: string}[];
}

@Injectable({providedIn: 'root'})
export class RoomPreviewService {
  private readonly http = inject(HttpClient);

  listBuildings(campusId: number) {
    return this.http.get<CampusBuilding[]>(`${API_URL}/campuses/${campusId}/buildings`);
  }

  openFloorPlan(room: SavedRoomLayout) {
    const url = `${API_URL}/campuses/${room.campus_id}/rooms/${room.id}/floor_plan`;
    return this.http
      .get<SavedFloorPlan>(url)
      .pipe(
        switchMap((plan) =>
          forkJoin(
            plan.layers.map(({layer_id, ...layer}) =>
              this.http
                .get(`${url}/layers/${layer_id}`, {responseType: 'blob'})
                .pipe(map((blob) => ({...layer, blob}))),
            ),
          ).pipe(map((layers) => ({...plan, layers}))),
        ),
      );
  }

  deleteFloorRoom(
    campusId: number,
    maskId: string,
    params: {building: string; level: string; plan_id: string; revision: string},
  ) {
    return this.http.delete<{revision: string | null}>(
      `${API_URL}/campuses/${campusId}/floor_plan/rooms/${encodeURIComponent(maskId)}`,
      {params},
    );
  }

  saveFloorPlan(campusId: number, data: FormData) {
    return this.http.put<{revision: string}>(`${API_URL}/campuses/${campusId}/floor_plan`, data);
  }

  listAvailableRooms(campusId: number) {
    return this.http.get<AvailableRoom[]>(`${API_URL}/campuses/${campusId}/rooms`, {
      params: {without_layout: true},
    });
  }

  listSavedRoomLayouts() {
    return this.http.get<SavedRoomLayout[]>(`${API_URL}/rooms/layouts`);
  }

  openImageRoom(campusId: number, roomId: number) {
    const url = `${API_URL}/campuses/${campusId}/rooms/${roomId}/layout`;
    return forkJoin({
      layout: this.http.get<SavedRoomTables>(url),
      image: this.http.get(`${url}/image`, {responseType: 'blob'}),
    });
  }

  updateImageRoom(
    room: SavedRoomLayout,
    revision: string,
    markers: RoomMarker[],
    details?: ImageRoomDetails,
  ) {
    const url = `${API_URL}/campuses/${room.campus_id}/rooms/${room.id}/layout/tables`;
    const tables = markers.map(({id, label, x, y}) => (id > 0 ? {id, label, x, y} : {label, x, y}));
    return this.http.put<SavedRoomTables>(url, {
      tables_revision: revision,
      tables,
      room_details: details,
    });
  }

  deleteImageRoomLayout(room: SavedRoomLayout, layout: SavedRoomTables) {
    const url = `${API_URL}/campuses/${room.campus_id}/rooms/${room.id}/layout`;
    return this.http.delete<void>(url, {
      params: {layout_id: layout.id, tables_revision: layout.tables_revision},
    });
  }

  saveImageRoom(
    campusId: number,
    room: RoomPreview & {building_name: string},
    image: File,
    tables: (Point & {label: string})[],
  ) {
    const data = new FormData();
    data.append('building', room.building);
    data.append('building_name', room.building_name);
    data.append('level', room.level);
    data.append('room_code', room.room_code);
    data.append('image', image);
    for (const {label, x, y} of tables) {
      data.append('tables[][label]', label);
      data.append('tables[][x]', String(x));
      data.append('tables[][y]', String(y));
    }
    return this.http.post<RoomPreview>(`${API_URL}/campuses/${campusId}/rooms`, data);
  }
}
