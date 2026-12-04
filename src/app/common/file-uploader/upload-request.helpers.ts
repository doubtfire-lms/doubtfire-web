import {HttpClient, HttpErrorResponse, HttpEventType, HttpResponse} from '@angular/common/http';
import {MatDialog} from '@angular/material/dialog';
import {Subscription} from 'rxjs';
import {SubmissionRequestDeniedModalComponent} from 'src/app/tasks/modals/submission-request-denied-modal/submission-request-denied-modal.component';

/**
 * Upload request handling shared by the file uploaders (`f-file-uploader` and
 * `f-submission-file-upload`), so both send files and read responses the same way.
 */

export const UPLOAD_BLOCKED_MESSAGE =
  'A network security service blocked the upload. Copy the support ID from the dialog and contact your tutor or support team.';

export const INVALID_UPLOAD_RESPONSE_MESSAGE =
  'The server returned an invalid upload response. Please try again.';

export type UploadOutcome =
  | {kind: 'denied'; supportId: string}
  | {kind: 'success'; response: unknown}
  | {kind: 'failure'; response: unknown; error: string};

export interface UploadRequestHandlers {
  /** Upload progress as a whole percentage. */
  onProgress: (progress: number) => void;
  /** The final HTTP status (or -1 when it is unknown) and the raw response body. */
  onResponse: (status: number, body: unknown) => void;
}

/** Builds the multipart body: one entry per file, then the payload (objects sent as JSON). */
export function buildUploadForm(files: Record<string, File>, payload?: unknown): FormData {
  const form = new FormData();

  for (const [name, file] of Object.entries(files)) {
    form.append(name, file);
  }

  if (payload) {
    for (const [key, value] of Object.entries(payload)) {
      form.append(key, typeof value === 'object' ? JSON.stringify(value) : value);
    }
  }

  return form;
}

/** Sends the form, reporting upload progress and then the final status and body. */
export function sendUploadForm(
  httpClient: HttpClient,
  method: string,
  url: string,
  form: FormData,
  handlers: UploadRequestHandlers,
): Subscription {
  return httpClient
    .request(method, url, {
      body: form,
      observe: 'events',
      reportProgress: true,
      responseType: 'text',
    })
    .subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          handlers.onProgress(Math.floor((event.loaded / event.total) * 100));
        } else if (event instanceof HttpResponse) {
          handlers.onResponse(event.status, event.body);
        }
      },
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse) {
          handlers.onResponse(error.status, error.error);
        } else {
          // Interceptors may propagate an extracted API error rather than the
          // original HttpErrorResponse.
          handlers.onResponse(-1, error);
        }
      },
    });
}

/** Works out what an upload response means: blocked by a firewall, accepted, or failed. */
export function interpretUploadResponse(
  status: number,
  responseBody: unknown,
  externalName: string,
): UploadOutcome {
  const response = parseUploadResponse(status, responseBody, externalName);
  const supportId = extractWafSupportId(response);

  if (supportId) {
    return {kind: 'denied', supportId};
  }

  const isOk = status >= 200 && status < 300;
  if (isOk && typeof response !== 'string') {
    return {kind: 'success', response};
  }

  return {
    kind: 'failure',
    response,
    error: isOk ? INVALID_UPLOAD_RESPONSE_MESSAGE : extractUploadError(response),
  };
}

/** Shows the dialog explaining that a network security service rejected the upload. */
export function showRequestDeniedDialog(
  dialog: MatDialog,
  supportId: string,
  requestedAt: Date | null,
): void {
  dialog.open(SubmissionRequestDeniedModalComponent, {
    autoFocus: false,
    width: '100%',
    maxWidth: '640px',
    data: {
      requestedAt: requestedAt ?? new Date(),
      supportId,
    },
  });
}

function parseUploadResponse(status: number, responseBody: unknown, externalName: string): unknown {
  if (status === 0) {
    return {error: `Could not connect to the ${externalName} server`};
  }

  if (typeof responseBody !== 'string') {
    return responseBody;
  }

  try {
    return JSON.parse(responseBody);
  } catch {
    return responseBody;
  }
}

function extractWafSupportId(response: unknown): string | null {
  if (
    typeof response !== 'string' ||
    !/Request Rejected/i.test(response) ||
    !/requested URL was rejected/i.test(response)
  ) {
    return null;
  }

  return /Your support ID is\s*([^<\r\n]+)/i.exec(response)?.[1]?.trim() || null;
}

function extractUploadError(response: unknown): string {
  if (typeof response === 'string') {
    return response;
  }

  if (response && typeof response === 'object' && 'error' in response) {
    const error = response.error;
    return typeof error === 'string' ? error : JSON.stringify(error);
  }

  return 'Unknown error';
}
