import {HttpClient, HttpEvent} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, map} from 'rxjs';
import {Task} from 'src/app/api/models/task';
import API_URL from 'src/app/config/constants/apiUrl';

/**
 * One of a task's upload requirements, saying whether a file is saved for it. Only the file's
 * details are sent, never the file itself.
 */
export interface RequiredFileMarker {
  key: string;
  name: string;
  uploaded: boolean;
  filename: string | null;
  byte_size: number | null;
  changed_since_submission: boolean;
  /** The file as last submitted can be put back. */
  can_restore: boolean;
  /** The tutor asked for this file to be replaced (Fix and Resubmit). */
  fix_requested: boolean;
  uploaded_at: string | null;
  uploaded_by: {id: number; name: string} | null;
}

/** The answer from every change to the saved files: the markers as they now stand. */
export interface RequiredFiles {
  required_files: RequiredFileMarker[];
}

/**
 * Talks to the API's working files endpoints: files saved one at a time towards a task's
 * submission, which stay between submissions.
 */
@Injectable({providedIn: 'root'})
export class SubmissionWorkingFilesService {
  constructor(private readonly httpClient: HttpClient) {}

  public baseUrl(task: Task): string {
    return `${this.taskUrl(task)}/working_files`;
  }

  public fileUrl(task: Task, key: string): string {
    return `${this.baseUrl(task)}/${encodeURIComponent(key)}`;
  }

  /** The address the dialog submits to, sending the status, comment and contributions. */
  public submitUrl(task: Task): string {
    return `${this.baseUrl(task)}/submit`;
  }

  /** The markers, read from the task's submission details. */
  public requiredFiles(task: Task): Observable<RequiredFileMarker[]> {
    return this.httpClient
      .get<Partial<RequiredFiles>>(`${this.taskUrl(task)}/submission_details`)
      .pipe(map((details) => details?.required_files ?? []));
  }

  /** Fill an empty set of saved files from the last submission (older tasks only). */
  public fillFromLastSubmission(task: Task): Observable<RequiredFiles> {
    return this.httpClient.post<RequiredFiles>(`${this.baseUrl(task)}/from_last_submission`, {});
  }

  /** Upload or replace one file, reporting upload progress as it goes. */
  public upload(task: Task, key: string, file: File): Observable<HttpEvent<RequiredFiles>> {
    const form = new FormData();
    form.append('file', file);
    return this.httpClient.put<RequiredFiles>(this.fileUrl(task, key), form, {
      observe: 'events',
      reportProgress: true,
    });
  }

  public remove(task: Task, key: string): Observable<RequiredFiles> {
    return this.httpClient.delete<RequiredFiles>(this.fileUrl(task, key));
  }

  public clear(task: Task): Observable<RequiredFiles> {
    return this.httpClient.delete<RequiredFiles>(this.baseUrl(task));
  }

  /** Put back the file as it was last submitted. */
  public restore(task: Task, key: string): Observable<RequiredFiles> {
    return this.httpClient.post<RequiredFiles>(`${this.fileUrl(task, key)}/restore`, {});
  }

  private taskUrl(task: Task): string {
    return `${API_URL}/projects/${task.project.id}/task_def_id/${task.definition.id}`;
  }
}
