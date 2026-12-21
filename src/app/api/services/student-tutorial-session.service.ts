import {HttpClient, HttpContext} from '@angular/common/http';
import {Injectable, inject} from '@angular/core';
import {Observable} from 'rxjs';
import {PRESERVE_HTTP_ERROR} from 'src/app/common/services/http-error-context';
import API_URL from 'src/app/config/constants/apiUrl';

interface StudentTutorialSession {
  status: 'waiting' | 'ready' | 'checked_in' | 'ended';
  starts_at: string | null;
  ends_at: string | null;
  can_check_in: boolean;
  current_table: {id: number; label: string} | null;
}

@Injectable({providedIn: 'root'})
export class StudentTutorialSessionService {
  private readonly http = inject(HttpClient);

  getSession(projectId: number, tutorialId: number): Observable<StudentTutorialSession> {
    const context = new HttpContext().set(PRESERVE_HTTP_ERROR, true);
    return this.http.get<StudentTutorialSession>(
      `${API_URL}/projects/${projectId}/tutorials/${tutorialId}/session`,
      {context},
    );
  }
}
