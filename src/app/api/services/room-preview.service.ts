import {HttpClient} from '@angular/common/http';
import {Injectable, inject} from '@angular/core';
import {forkJoin} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';

interface Point {
  x: number;
  y: number;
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

  preview(
    campusId: number,
    room: RoomPreview & {
      mask_points?: Point[];
      tables?: (Point & {label: string})[];
    },
  ) {
    return this.http.post<RoomPreview & {geometry: {mask_points?: Point[]}}>(
      `${API_URL}/campuses/${campusId}/rooms/preview`,
      room,
    );
  }
}
