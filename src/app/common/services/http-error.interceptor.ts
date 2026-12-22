/* eslint-disable @typescript-eslint/no-explicit-any */
import * as Sentry from '@sentry/angular';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {BehaviorSubject, Observable, throwError} from 'rxjs';
import {catchError, filter, finalize, map, switchMap, take} from 'rxjs/operators';
import {AuthenticationService, UserService} from 'src/app/api/models/doubtfire-model';
import {PRESERVE_HTTP_ERROR} from './http-error-context';
import {extractWafSupportId} from './waf-response';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  private refreshTokenInProgress = false;
  private refreshTokenSubject: BehaviorSubject<{failure?: string} | null> = new BehaviorSubject(
    null,
  );

  constructor(
    private authenticationService: AuthenticationService,
    private userService: UserService,
  ) {}

  attemptRefresh$(): Observable<void> {
    return new Observable<void>((observer) => {
      this.authenticationService.attemptLoginUsingRefreshToken((result, transientFailure) => {
        if (result) {
          observer.next();
          observer.complete();
          return;
        }

        // An unreachable server is not an expired session, so keep the user signed in.
        if (!transientFailure) {
          this.authenticationService.timeoutAuthentication();
        }
        const failure = transientFailure
          ? 'Unable to reach OnTrack. Please try again.'
          : 'Authentication timed out';
        this.refreshTokenInProgress = false;
        // Release requests waiting on this refresh.
        this.refreshTokenSubject.next({failure});
        observer.error(failure);
      }, false); // Don't display splashscreen
    });
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Static assets do not need an access token. Let their HTTP errors reach consumers unchanged.
    if (request.url.startsWith('assets/') || request.url.startsWith('/assets/')) {
      return next.handle(request);
    }

    if (this.isAccessTokenExpired(request)) {
      return this.refreshAccessTokenAndRetry(request, next);
    }

    return next.handle(request).pipe(
      map((event) => this.rejectUnexpectedHtml(event, request)),
      catchError((error: HttpErrorResponse) => {
        if (this.isAccessTokenRequest(request)) {
          this.extractErrorMessage(error, request);
          // AuthenticationService needs the status to tell a rejected refresh from an outage.
          return throwError(() => error);
        }

        if (this.isAuthError(error)) {
          // The server is authoritative about token validity. Refresh even when the
          // client-side expiry indicated that the access token was still valid.
          return this.refreshAccessTokenAndRetry(request, next);
        }

        return this.requestError(error, request);
      }),
    );
  }

  private refreshAccessTokenAndRetry(
    request: HttpRequest<any>,
    next: HttpHandler,
  ): Observable<HttpEvent<any>> {
    if (!this.refreshTokenInProgress) {
      this.refreshTokenInProgress = true;
      this.refreshTokenSubject.next(null);
      return this.attemptRefresh$().pipe(
        switchMap(() => {
          this.refreshTokenSubject.next({});
          return next
            .handle(this.injectToken(request))
            .pipe(map((event) => this.rejectUnexpectedHtml(event, request)));
        }),
        catchError((err: HttpErrorResponse) => {
          this.refreshTokenInProgress = false;
          if (this.isAuthError(err)) {
            this.authenticationService.timeoutAuthentication();
          }
          if (!(err instanceof HttpErrorResponse)) {
            return throwError(() => err);
          }
          return this.requestError(err, request);
        }),
        finalize(() => (this.refreshTokenInProgress = false)),
      );
    }

    return this.refreshTokenSubject.pipe(
      filter((result) => result !== null),
      take(1),
      switchMap((result) =>
        result.failure !== undefined
          ? throwError(() => result.failure)
          : next
              .handle(this.injectToken(request))
              .pipe(map((event) => this.rejectUnexpectedHtml(event, request))),
      ),
      catchError((err: HttpErrorResponse) => {
        if (!(err instanceof HttpErrorResponse)) {
          return throwError(() => err);
        }
        return this.requestError(err, request);
      }),
    );
  }

  private requestError(error: HttpErrorResponse, request: HttpRequest<any>): Observable<never> {
    const message = this.extractErrorMessage(error, request);
    return throwError(() => (request.context.get(PRESERVE_HTTP_ERROR) ? error : message));
  }

  private isAuthError(error: HttpErrorResponse) {
    return error.status === 419 || (error.status === 403 && this.userService.isAnonymousUser());
  }

  private isAccessTokenExpired(request: HttpRequest<any>) {
    const user = this.userService.currentUser;
    const expiry = Date.parse(user.authenticationTokenExpiry);

    return (
      !this.isAccessTokenRequest(request) &&
      !!user.authenticationToken &&
      !Number.isNaN(expiry) &&
      expiry <= Date.now()
    );
  }

  private isAccessTokenRequest(request: HttpRequest<any>) {
    return request.url.endsWith('/auth/access-token');
  }

  private rejectUnexpectedHtml(event: HttpEvent<any>, request: HttpRequest<any>): HttpEvent<any> {
    if (
      event instanceof HttpResponse &&
      request.responseType === 'json' &&
      typeof event.body === 'string' &&
      /^\s*(?:<!doctype\s+html\b|<html\b)/i.test(event.body)
    ) {
      throw new HttpErrorResponse({
        error: {text: event.body},
        headers: event.headers,
        status: event.status,
        statusText: event.statusText,
        url: event.url ?? request.url,
      });
    }

    return event;
  }

  private extractErrorMessage(error: HttpErrorResponse, request: HttpRequest<any>) {
    const responseText = error.error?.text;
    if (
      error.status >= 200 &&
      error.status < 300 &&
      request.responseType === 'json' &&
      typeof responseText === 'string' &&
      /^\s*(?:<!doctype\s+html\b|<html\b)/i.test(responseText)
    ) {
      const supportId = extractWafSupportId(responseText);
      const message = supportId
        ? `A network security service blocked the request. Support ID: ${supportId}. Please contact your tutor or support team.`
        : 'The server returned an unexpected HTML response. Please try again or contact support.';
      this.reportError(message, error.status, request);
      console.error(message);
      return message;
    }

    let errorMessage: string;
    let logMessage: string = '';
    const fallbackMessage = error.status === 500 ? 'Internal Server Error' : 'Unknown error';
    if (error.error instanceof ErrorEvent) {
      // client-side error
      errorMessage = error.error.message;
    } else if (error.error instanceof ProgressEvent) {
      errorMessage = fallbackMessage;
    } else {
      // server-side error
      if (error.error?.error) {
        errorMessage = error.error.error;
      } else if (error.error instanceof Blob) {
        errorMessage = fallbackMessage;
      } else {
        errorMessage = error.error || fallbackMessage;
      }
      logMessage = `Error Code: ${error.status}`;
    }

    this.reportError(`${logMessage}: ${errorMessage}`, error.status, request);

    console.error(`${logMessage}: ${errorMessage}`);
    return errorMessage;
  }

  injectToken(request: HttpRequest<any>) {
    return request.clone({
      setHeaders: {
        'Auth-Token': this.userService.currentUser.authenticationToken,
        Username: this.userService.currentUser.username,
      },
    });
  }

  reportError(message: string, statusCode: number, request: HttpRequest<any>) {
    // Authentication failures are handled by token refresh or sign-out.
    if (statusCode === 419) {
      return;
    }

    const url = new URL(request.url, window.location.href);
    // Group requests to the same endpoint without exposing record IDs, file paths, or query values.
    const route = url.pathname
      .replace(/\/(?:\d+|[0-9a-f]{8}-[0-9a-f-]{27,}|[0-9a-f]{16,})(?=\/|$)/gi, '/:id')
      .replace(/\/files\/.*$/, '/files/:path');
    const method = request.method;

    // Status 0 means no response (offline, sleep, cancelled), so keep it as context only.
    if (statusCode === 0) {
      Sentry.addBreadcrumb({
        category: 'http',
        level: 'warning',
        message: `${method} ${route}: no response`,
      });
      return;
    }

    Sentry.captureException(new HttpRequestError(`${method} ${route}: ${message}`, statusCode), {
      fingerprint: ['http-request-error', `${statusCode}`, method, url.host, route],
      tags: {
        'http.host': url.host,
        'http.method': method,
        'http.route': route,
        'http.status_code': statusCode,
      },
    });
  }
}

class HttpRequestError extends Error {
  constructor(
    message: string | undefined,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'HttpRequestError';
  }
}
