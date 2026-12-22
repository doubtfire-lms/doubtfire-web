import {HttpClient, HttpContext} from '@angular/common/http';
import {Injectable, inject} from '@angular/core';
import {Observable} from 'rxjs';
import {PRESERVE_HTTP_ERROR} from 'src/app/common/services/http-error-context';
import API_URL from 'src/app/config/constants/apiUrl';

interface StudentTable {
  id: number;
  label: string;
}

export interface StudentTutorialSession {
  status: 'waiting' | 'ready' | 'checked_in' | 'ended';
  starts_at: string | null;
  ends_at: string | null;
  can_check_in: boolean;
  can_change_table: boolean;
  check_in_error?: string;
  allocated_table: StudentTable | null;
  current_table: StudentTable | null;
  current_visit_id: number | null;
  checked_in_at: string | null;
}

@Injectable({providedIn: 'root'})
export class StudentTutorialSessionService {
  private readonly http = inject(HttpClient);

  private sessionUrl(projectId: number, tutorialId: number): string {
    return `${API_URL}/projects/${projectId}/tutorials/${tutorialId}/session`;
  }

  getSession(projectId: number, tutorialId: number): Observable<StudentTutorialSession> {
    const context = new HttpContext().set(PRESERVE_HTTP_ERROR, true);
    return this.http.get<StudentTutorialSession>(this.sessionUrl(projectId, tutorialId), {context});
  }

  checkIn(
    projectId: number,
    tutorialId: number,
    label: string,
    expectedTableId: number | null,
    expectedVisitId?: number,
  ): Observable<StudentTutorialSession> {
    const context = new HttpContext().set(PRESERVE_HTTP_ERROR, true);
    return this.http.post<StudentTutorialSession>(
      `${this.sessionUrl(projectId, tutorialId)}/check_in`,
      {
        table_label: label,
        expected_table_id: expectedTableId,
        ...(expectedVisitId != null && {expected_visit_id: expectedVisitId}),
      },
      {context},
    );
  }
}
