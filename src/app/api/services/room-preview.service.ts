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

export interface ImageRoom extends RoomPreview {
  id: number;
  campus_id: number;
  building_name: string;
}

export interface RoomMarker extends Point {
  id: number;
  label: string;
}

export interface CampusBuilding {
  code: string;
  full_name: string;
  address_line_1: string | null;
  address_line_2: string | null;
  floors: {code: string; display_name: string}[];
}

@Injectable({providedIn: 'root'})
export class RoomPreviewService {
  private readonly http = inject(HttpClient);

  listBuildings(campusId: number) {
    return this.http.get<CampusBuilding[]>(`${API_URL}/campuses/${campusId}/buildings`);
  }

  listImageRooms() {
    return this.http.get<ImageRoom[]>(`${API_URL}/rooms/image_layouts`);
  }

  openImageRoom(campusId: number, roomId: number) {
    const url = `${API_URL}/campuses/${campusId}/rooms/${roomId}/layout`;
    return forkJoin({
      layout: this.http.get<{tables: RoomMarker[]}>(url),
      image: this.http.get(`${url}/image`, {responseType: 'blob'}),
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
