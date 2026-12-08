import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {Injectable, OnDestroy} from '@angular/core';
import {Router} from '@angular/router';
import {AsyncSubject, Observable, Subscription, catchError, map, throwError} from 'rxjs';
import {User, UserService} from 'src/app/api/models/doubtfire-model';
import {CableService} from 'src/app/api/services/cable.service';
import {AppInjector} from 'src/app/app-injector';
import {AlertService} from 'src/app/common/services/alert.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {GlobalStateService, ViewType} from 'src/app/projects/states/index/global-state.service';
import {RETURN_TO_KEY, currentReturnTo, signInUrl} from 'src/app/sessions/return-to';

/**
 * The format for the data returned from the auth api.
 */
interface AuthResponse {
  user: object;
  auth_token: string;
  auth_token_expiry: string;
  lti_token?: string;
}

@Injectable()
export class AuthenticationService implements OnDestroy {
  /**
   * The URL for the authentication API endpoint
   */
  private readonly AUTH_URL: string;

  /**
   * The key used to store the username in local storage - now removed.
   */
  public readonly USERNAME_KEY: string = 'doubtfire_user';

  /**
   * The key used to store the remember me option in local storage.
   */
  public readonly REMEMBER_DOUBTFIRE_CREDENTIALS_TOKEN: string =
    'remember_doubtfire_credentials_token';

  /**
   * AsyncSubject to indicate when the authentication process is complete.
   */
  private authComplete$: AsyncSubject<boolean> = new AsyncSubject<boolean>();
  private taskConnectionDemandSub?: Subscription;
  private taskTokenRefreshTimer?: ReturnType<typeof setTimeout>;
  private tokenReceivedAt = 0;
  private visibleSince = Date.now();
  private readonly refreshJitterMs = Math.random() * 15_000;
  private refreshGeneration = 0;
  private refreshRequest?: Subscription;
  private refreshTokenInProgress = false;
  private refreshCallbacks: {
    callback: (result: boolean, transientFailure?: boolean) => void;
    firstTime: boolean;
  }[] = [];
  private readonly onVisibilityChange = (): void => {
    if (!document.hidden) {
      this.visibleSince = Date.now();
    }
    this.scheduleTaskTokenRefresh();
  };
  private readonly onOnline = (): void => this.scheduleTaskTokenRefresh();

  constructor(
    private httpClient: HttpClient,
    private userService: UserService,
    private alertService: AlertService,
    private angularRouter: Router,
    private doubtfireConstants: DoubtfireConstants,
    private cableService: CableService,
  ) {
    this.AUTH_URL = `${this.doubtfireConstants.API_URL}/auth`;
    // Ensure any only user data is removed from local storage
    localStorage.removeItem(this.USERNAME_KEY);
  }

  public ngOnDestroy(): void {
    this.stopTaskTokenRefresh();
  }

  private actionAuthFailed() {
    this.signOut(false, currentReturnTo());
  }

  /**
   * Attempt to login using the refresh token secure cookie.
   * This requires the remember option to be true - and the server to have sent a
   * secure cookie.
   * @param loginResultCallback - Callback function to indicate success or failure of login.
   */
  public attemptLoginUsingRefreshToken(
    loginResultCallback: (result: boolean, transientFailure?: boolean) => void,
    firstTime: boolean = true,
  ): void {
    // Check we have indication of secure cookie in local storage
    const remember: boolean = this.rememberMe;

    if (!remember) {
      loginResultCallback(false);
      return;
    }

    this.refreshCallbacks.push({callback: loginResultCallback, firstTime});
    if (this.refreshTokenInProgress) {
      return;
    }
    this.refreshTokenInProgress = true;
    const refreshGeneration = this.refreshGeneration;

    // Attempt to get an access token using the refresh token cookie
    this.refreshRequest = this.httpClient.post(this.AUTH_URL + '/access-token', {}).subscribe({
      next: (response: AuthResponse | null) => {
        if (refreshGeneration !== this.refreshGeneration) {
          return;
        }
        const callbacks = this.refreshCallbacks.splice(0);
        this.refreshTokenInProgress = false;
        if (response && response.auth_token) {
          this.setupUserFromResponse(
            response,
            callbacks.some(({firstTime}) => firstTime),
          );
          callbacks.forEach(({callback}) => callback(true));
        } else {
          this.actionAuthFailed();
          callbacks.forEach(({callback}) => callback(false));
        }
      },
      error: (error: unknown) => {
        if (refreshGeneration !== this.refreshGeneration) {
          return;
        }
        const callbacks = this.refreshCallbacks.splice(0);
        this.refreshTokenInProgress = false;
        // Keep the session when the server could not answer; the refresh cookie may still be valid.
        if (error instanceof HttpErrorResponse && this.isTransientFailure(error)) {
          callbacks.forEach(({callback}) => callback(false, true));
          return;
        }
        this.actionAuthFailed();
        callbacks.forEach(({callback}) => callback(false));
      },
    });
  }

  private isTransientFailure(error: HttpErrorResponse): boolean {
    return (
      error.status === 0 || error.status === 408 || error.status === 429 || error.status >= 500
    );
  }

  /**
   * Check if the user is authenticated.
   *
   * @returns true if the user is authenticated, false otherwise.
   */
  public isAuthenticated(): boolean {
    return (
      this.userService.currentUser.id !== undefined &&
      !!this.userService.currentUser.authenticationToken
    );
  }

  public get rememberMe(): boolean {
    return localStorage.getItem(this.REMEMBER_DOUBTFIRE_CREDENTIALS_TOKEN) !== 'false';
  }

  public set rememberMe(remember: boolean) {
    localStorage.setItem(this.REMEMBER_DOUBTFIRE_CREDENTIALS_TOKEN, remember ? 'true' : 'false');
  }

  private startTaskTokenRefresh(): void {
    if (!this.taskConnectionDemandSub) {
      this.taskConnectionDemandSub = this.cableService.taskConnectionDemand$.subscribe(() =>
        this.scheduleTaskTokenRefresh(),
      );
      document.addEventListener('visibilitychange', this.onVisibilityChange);
      window.addEventListener('online', this.onOnline);
    }
    this.scheduleTaskTokenRefresh();
  }

  private stopTaskTokenRefresh(): void {
    clearTimeout(this.taskTokenRefreshTimer);
    this.taskTokenRefreshTimer = undefined;
    this.taskConnectionDemandSub?.unsubscribe();
    this.taskConnectionDemandSub = undefined;
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.removeEventListener('online', this.onOnline);
  }

  private scheduleTaskTokenRefresh(): void {
    clearTimeout(this.taskTokenRefreshTimer);
    this.taskTokenRefreshTimer = undefined;
    if (
      document.hidden ||
      !this.cableService.taskConnectionDemand ||
      !this.rememberMe ||
      !this.isAuthenticated() ||
      this.refreshTokenInProgress
    ) {
      return;
    }

    const expiry = Date.parse(this.userService.currentUser.authenticationTokenExpiry);
    if (Number.isNaN(expiry)) {
      return;
    }

    const lifetime = expiry - this.tokenReceivedAt;
    if (lifetime <= 0) {
      return;
    }
    // The API rotates tokens after 75% of their lifetime, so refresh after that point.
    const leadTime = Math.min(45_000 + this.refreshJitterMs, lifetime / 5);
    const delay = Math.max(
      0,
      expiry - leadTime - Date.now(),
      this.visibleSince + 2_000 - Date.now(),
    );
    this.taskTokenRefreshTimer = setTimeout(() => {
      this.taskTokenRefreshTimer = undefined;
      if (
        document.hidden ||
        !this.cableService.taskConnectionDemand ||
        !this.rememberMe ||
        !this.isAuthenticated() ||
        this.refreshTokenInProgress
      ) {
        return;
      }
      this.attemptLoginUsingRefreshToken(() => undefined, false);
    }, delay);
  }

  private readonly validRoles: string[] = [
    'anon',
    'Student',
    'Tutor',
    'Convenor',
    'Admin',
    'Auditor',
  ];

  private isValidRoleWhitelist(roleWhitelist: string[]) {
    return roleWhitelist.filter((role: string) => this.validRoles.includes(role)).length !== 0;
  }

  public isAuthorised(roleWhitelist: string[], role?: string): boolean {
    if (!role) {
      role = this.userService.currentUser.role;
    }

    return (
      roleWhitelist.length > 0 &&
      this.isValidRoleWhitelist(roleWhitelist) &&
      roleWhitelist.includes(role)
    );
  }

  /**
   * Use the user service to get or create a user object, and update it
   * from the response. Ensure that the authentication token is set.
   *
   * @param response the response from the authentication API
   */
  private setupUserFromResponse(response: AuthResponse, firstTime: boolean = true): void {
    const previousUser = this.userService.currentUser;
    const tokenChanged = previousUser.authenticationToken !== response.auth_token;
    const userChanged = previousUser.id !== undefined && previousUser.id !== response.user['id'];
    if (userChanged) {
      AppInjector.get(GlobalStateService).clearUnitsAndProjects();
    }

    // Extract relevant data from response and construct user object to store in cache.
    const user: User = this.userService.cache.getOrCreate(
      response.user['id'],
      this.userService,
      response.user,
    );

    // Set the user's authentication token for access to api.
    user.authenticationToken = response['auth_token'];
    user.authenticationTokenExpiry = response['auth_token_expiry'];
    this.tokenReceivedAt = Date.now();
    // Record the current user
    this.userService.currentUser = user;
    this.cableService.setUser(user.id, tokenChanged);
    this.startTaskTokenRefresh();
    if (userChanged) {
      AppInjector.get(GlobalStateService).setView(ViewType.OTHER);
      this.angularRouter.navigateByUrl('/home');
    }

    if (firstTime) {
      // Load everything!
      AppInjector.get(GlobalStateService).loadGlobals();
    }

    // Inidcate that the authentication was successful
    this.authComplete$.next(true);
    this.authComplete$.complete();
  }

  /**
   * Register a callback to be called when the authentication process is complete.
   * This is used by the runtime.coffee for now to check authorisation after login
   * completes. The callback will be called with true if user is authorised and if
   * not will redirect to another page.
   *
   * @param callback the callback function to call
   */
  public afterAuthCall(callback: (result: boolean) => void): void {
    this.authComplete$.subscribe({
      next: (result) => {
        callback(result);
      },
    });
  }

  public signIn(
    userCredentials:
      | {
          username: string;
          password: string;
          remember: boolean;
        }
      | {
          auth_token: string;
          username: string;
          remember: boolean;
        },
  ): Observable<void> {
    return this.httpClient.post(this.AUTH_URL, userCredentials).pipe(
      map((response: AuthResponse) => {
        this.setupUserFromResponse(response, true);
      }),
      catchError((error) => {
        // this.authComplete$.next(false);
        // this.authComplete$.complete();

        return throwError(() => error);
      }),
    );
  }

  public signOut(ssoSignOut = true, returnTo?: string): void {
    this.stopTaskTokenRefresh();
    // This function is called after the token is deleted...
    const doSignOut = () => {
      // A refresh response that arrives after sign-out must not restore the user or Cable.
      this.refreshGeneration += 1;
      this.refreshRequest?.unsubscribe();
      this.refreshRequest = undefined;
      this.refreshTokenInProgress = false;
      const refreshCallbacks = this.refreshCallbacks.splice(0);
      refreshCallbacks.forEach(({callback}) => callback(false, true));
      sessionStorage.removeItem('ltiLaunch');
      if (!returnTo) {
        sessionStorage.removeItem(RETURN_TO_KEY);
      }
      // Setup ability to auth again
      this.authComplete$.complete();
      this.authComplete$ = new AsyncSubject<boolean>();

      this.cableService.clearUser();

      // Change the current user to the anonymous user
      this.userService.currentUser = this.userService.anonymousUser;

      // Clear global state
      const globalStateService = AppInjector.get(GlobalStateService);
      globalStateService.clearUnitsAndProjects();
      this.userService.cache.clear();

      // Trigger the UI changes
      globalStateService.hideHeader();
      globalStateService.setView(ViewType.OTHER);

      // if we have a signout URL, redirect to it
      if (ssoSignOut && this.doubtfireConstants.SignoutURL) {
        window.location.assign(this.doubtfireConstants.SignoutURL);
      } else {
        this.angularRouter.navigateByUrl(signInUrl(returnTo));
      }
    };

    // If we have a token, delete it...
    if (this.userService.currentUser.authenticationToken) {
      this.httpClient.delete(this.AUTH_URL, {params: {remember: false}}).subscribe({
        next: (_response) => doSignOut(),
        error: (_response) => doSignOut(),
      });
    } else {
      doSignOut();
    }
  }

  public timeoutAuthentication(): void {
    if (window.location.pathname !== '/timeout') {
      this.alertService.error('Authentication timed out', 6000);
      const returnTo = currentReturnTo();
      const timeoutUrl = returnTo
        ? `/timeout?returnTo=${encodeURIComponent(returnTo)}`
        : '/timeout';
      setTimeout(() => this.angularRouter.navigateByUrl(timeoutUrl), 500);
    }
  }

  public getScormToken(): Observable<string> {
    return this.httpClient.get(this.AUTH_URL + '/scorm').pipe(
      map((response) => {
        return response['scorm_auth_token'];
      }),
    );
  }

  public prepareContentAccess(): Observable<void> {
    return this.httpClient.get(this.AUTH_URL + '/content').pipe(map(() => undefined));
  }
}
