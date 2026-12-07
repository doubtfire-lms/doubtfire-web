import {HttpClient} from '@angular/common/http';
import {Injectable, inject} from '@angular/core';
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

@Injectable({providedIn: 'root'})
export class RoomPreviewService {
  private readonly http = inject(HttpClient);

  saveImageRoom(
    campusId: number,
    room: RoomPreview,
    image: File,
    tables: (Point & {label: string})[],
  ) {
    const data = new FormData();
    data.append('building', room.building);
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
