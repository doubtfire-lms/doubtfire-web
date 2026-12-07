import * as Sentry from '@sentry/angular';
import {HttpBackend, HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {BehaviorSubject} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';
import HOST_URL from 'src/app/config/constants/hostUrl';

interface SettingsResponseFormat {
  externalName: string;
  hasLogo: boolean;
  logoUrl: string;
  logoLinkUrl: string;
  overseerEnabled: boolean;
  tiiEnabled: boolean;
  d2lEnabled: boolean;
  ltiEnabled: boolean;
  liveUpdates?: boolean;
  maxSubmissionFileSize: number;
}

export interface LogoSettings {
  hasLogo: boolean;
  logoUrl: string;
  logoLinkUrl: string;
}

interface SignOutUrlResponseFormat {
  auth_signout_url: string;
}

@Injectable({providedIn: 'root'})
export class DoubtfireConstants {
  private http: HttpClient;

  public mainContributors: readonly string[] = [
    'macite', // Andrew Cain
    'alexcu', // Alex Cummaudo
    'jakerenzella', // Jake Renzella
  ];

  public HOST_URL: string = HOST_URL;
  public API_URL: string = API_URL;

  // Where should we redirect users on signout?
  public SignoutURL: string;

  // initialise exernal name to loading.
  public ExternalName: BehaviorSubject<string> = new BehaviorSubject<string>('Loading...');

  /**
   * Whether or not the Overseer feature is enabled.
   */
  public IsOverseerEnabled: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  /**
   * Whether or not the D2L integration is enabled.
   */
  public IsD2LEnabled: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  /**
   * Whether or not LTI is enabled, which enables the unit LMS tab.
   */
  public IsLtiEnabled: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  // Null until settings arrive; missing settings leave Cable disabled.
  public LiveUpdatesEnabled: BehaviorSubject<boolean | null> = new BehaviorSubject<boolean | null>(
    null,
  );

  /**
   * Details on the logo
   */
  public LogoSettings: BehaviorSubject<LogoSettings> = new BehaviorSubject<LogoSettings>({
    hasLogo: false,
    logoUrl: '/assets/images/institution-logo.png',
    logoLinkUrl: '/',
  });

  /**
   * Whether or not the TurnItIn integration is enabled.
   */
  public IsTiiEnabled: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  /**
   * Per-file task submission limit in bytes, or null until settings load.
   */
  public MaxSubmissionFileSize: BehaviorSubject<number | null> = new BehaviorSubject<number | null>(
    null,
  );

  private readonly settingsUrl: string = `${this.API_URL}/settings`;

  constructor(handler: HttpBackend) {
    // Don't use interceptors for Doubtfire Constants
    this.http = new HttpClient(handler);
    this.loadSettings();
    this.loadSignoutUrl();
  }

  private loadSignoutUrl() {
    const url: string = `${this.API_URL}/auth/signout_url`;

    this.http.get<SignOutUrlResponseFormat>(url, {headers: {'ngsw-bypass': 'true'}}).subscribe(
      (result) => (this.SignoutURL = result.auth_signout_url),
      (error) => console.error(error),
    );
  }

  // publish update to ExternalName when get request finishes.
  private loadSettings() {
    this.http
      .get<SettingsResponseFormat | null>(this.settingsUrl, {headers: {'ngsw-bypass': 'true'}})
      .subscribe((result) => {
        if (result === null) {
          Sentry.captureException(new Error('GET /api/settings produced a null response body'));
          this.ExternalName.next('OnTrack');
          return;
        }

        this.ExternalName.next(result.externalName);
        this.IsOverseerEnabled.next(result.overseerEnabled);
        this.IsTiiEnabled.next(result.tiiEnabled);
        this.IsD2LEnabled.next(result.d2lEnabled);
        this.IsLtiEnabled.next(result.ltiEnabled === true);
        this.LiveUpdatesEnabled.next(result.liveUpdates === true);
        this.MaxSubmissionFileSize.next(result.maxSubmissionFileSize ?? null);

        this.LogoSettings.next({
          hasLogo: result.hasLogo,
          logoUrl: result.logoUrl,
          logoLinkUrl: result.logoLinkUrl,
        });
      });
  }
}
