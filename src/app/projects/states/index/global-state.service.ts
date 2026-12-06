import {EntityCache} from 'ngx-entity-service';
import {BreakpointObserver} from '@angular/cdk/layout';
import {Injectable, OnDestroy} from '@angular/core';
import {Router} from '@angular/router';
import {BehaviorSubject, Observable, Subject, find} from 'rxjs';
import {
  CampusService,
  LearningOutcomeService,
  Project,
  ProjectService,
  TeachingPeriodService,
  Unit,
  UnitRole,
  UnitRoleService,
  UnitService,
  User,
  UserService,
} from 'src/app/api/models/doubtfire-model';
import {AuthenticationService} from 'src/app/api/services/authentication.service';
import {FeedbackTemplateService} from 'src/app/api/services/feedback-template.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {currentReturnTo, signInUrl} from 'src/app/sessions/return-to';

/**
 * The different types of views that can be shown. Used by the header to determine details to show.
 */
export enum ViewType {
  UNIT = 'UNIT',
  PROJECT = 'PROJECT',
  OTHER = 'OTHER',
}

/**
 * The current view and entity being shown in the application - maintained currentViewAndEntitySubject$
 * of the global state. This connects with the header to ensure the correct details are shown.
 */
export class DoubtfireViewState {
  public entity: Project | Unit | UnitRole;
  public viewType: ViewType;
}

@Injectable({
  providedIn: 'root',
})
/**
 * The global state for the current user. This uses replay subjects, which acts as subjects, but allow
 * for subscribers to request the previously emitted value.
 *
 * This maintains two sets of values:
 * - Units taught and subjects studied
 * - Current view and selected entity
 */
export class GlobalStateService implements OnDestroy {
  /**
   * The current view and entity, indicating what kind of page is being shown.
   */
  public currentViewAndEntitySubject$: BehaviorSubject<DoubtfireViewState> =
    new BehaviorSubject<DoubtfireViewState | null>(null);

  /**
   * The unit roles loaded from the server
   */
  public loadedUnitRoles: EntityCache<UnitRole>;

  /**
   * The loaded units.
   */
  public loadedUnits: EntityCache<Unit>;

  /**
   * The loaded projects.
   */
  public currentUserProjects: EntityCache<Project>;

  private _showFooter = false;
  private _isInboxState = false;
  private _showFooterWarning = false;

  /**
   * A Unit Role for when a tutor is viewing a Project.
   */
  // public get unitRoleSubject(): Observable<UnitRole>;

  /**
   * The list of all of the units taught by the current user
   */
  public get unitRolesSubject(): Observable<UnitRole[]> {
    return this.loadedUnitRoles.values;
  }

  /**
   * The list of all of the units studied by the current user
   */
  public get projectsSubject(): Observable<Project[]> {
    return this.currentUserProjects.values;
  }

  /**
   * This keeps track of whether the application is loading data or not. This is used to
   * protect views from attempting to access details before they are loaded.
   */
  public isLoadingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(true);

  public showHideHeader: Subject<boolean> = new Subject<boolean>();

  constructor(
    private unitRoleService: UnitRoleService,
    private unitService: UnitService,
    private userService: UserService,
    private authenticationService: AuthenticationService,
    private projectService: ProjectService,
    private campusService: CampusService,
    private teachingPeriodService: TeachingPeriodService,
    private learningOutcomeService: LearningOutcomeService,
    private feedbackTemplateService: FeedbackTemplateService,
    private router: Router,
    private alerts: AlertService,
    private breakpointObserver: BreakpointObserver,
  ) {
    this.loadedUnitRoles = this.unitRoleService.cache;
    this.loadedUnits = this.unitService.cache;
    this.currentUserProjects = this.projectService.cache;
    const returnTo = currentReturnTo();
    const returningWithLoginToken =
      window.location.pathname === '/sign_in' &&
      new URLSearchParams(window.location.search).has('authToken');

    // Use timeout to ensure everything is loaded before we try to login
    setTimeout(() => {
      if (returningWithLoginToken) {
        this.isLoadingSubject.next(false);
        return;
      }

      // LTI launch errors are shown to users who have no OnTrack session
      const isLtiLaunchError =
        window.location.pathname === '/lti' &&
        new URLSearchParams(window.location.search).has('launchError');
      if (isLtiLaunchError) {
        this.isLoadingSubject.next(false);
        return;
      }

      // Try to login using the refresh token
      this.authenticationService.attemptLoginUsingRefreshToken((result: boolean) => {
        if (result) {
          const ltiLaunch =
            sessionStorage.getItem('ltiLaunch') === 'true' ||
            window.location.pathname === '/lti' ||
            (window.location.pathname === '/sign_in' &&
              new URLSearchParams(window.location.search).get('isLtiLogin')?.toLowerCase() ===
                'true');
          if (
            this.userService.currentUser.hasRunFirstTimeSetup === false &&
            window.location.pathname !== '/welcome' &&
            !ltiLaunch
          ) {
            this.router.navigateByUrl('/welcome');
          }
        } else {
          // Loading is finshed...
          this.isLoadingSubject.next(false);

          // and if we are not going to the sign in page, then redirect to it
          if (window.location.pathname !== '/sign_in') {
            this.router.navigateByUrl(signInUrl(returnTo));
          }
        }
      });
    }, 100);

    // this is a hack to workaround horrific IOS "feature"
    // https://stackoverflow.com/questions/37112218/css3-100vh-not-constant-in-mobile-browser

    window.addEventListener('orientationchange', this.resetHeight.bind(this));
    window.addEventListener('resize', this.resetHeight.bind(this));
    this.resetHeight();
  }

  private resetHeight() {
    setTimeout(() => {
      const vh = window.innerHeight * 0.01;

      if (this._isInboxState) {
        document.body.style.setProperty('--vh', `${vh}px`);
      } else if (!this.breakpointObserver.isMatched('(min-width: 960px)') || !this._showFooter) {
        document.body.style.setProperty('--vh', `${vh - 0.2}px`);
      } else {
        if (this._showFooter && !this._showFooterWarning) {
          document.body.style.setProperty('--vh', `${vh - 0.85}px`);
        } else {
          document.body.style.setProperty('--vh', `${vh - 0.85 - 0.2}px`);
        }
      }
    }, 0);
  }

  public get isInboxState(): boolean {
    return this._isInboxState;
  }

  public setInboxState() {
    this._isInboxState = true;
    // set background color to inbox grey
    document.body.style.setProperty('background-color', '#f5f5f5');
    this.resetHeight();
  }

  public goHome() {
    this.showHeader();
    document.body.style.setProperty('background-color', '#f5f5f5');
  }

  public setNotInboxState() {
    this._isInboxState = false;
    // set background color to white
    document.body.style.setProperty('background-color', '#fff');
    this.resetHeight();
  }

  public showFooter(): void {
    this._showFooter = true;
    this.resetHeight();
  }

  public hideFooter(): void {
    this._showFooter = false;
    this.resetHeight();
  }

  // called when we need to set the footer to be a bit taller
  // to account for the alert div
  public showFooterWarning(): void {
    if (!this._showFooter) {
      return;
    }
    this._showFooterWarning = true;
    this.resetHeight();
  }

  // called when we need to set the footer to be normal sized
  public hideFooterWarning(): void {
    if (!this._showFooter) {
      return;
    }
    this._showFooterWarning = false;
    this.resetHeight();
  }

  public signOut(): void {
    // Show loading splash, and clear data.
    this.isLoadingSubject.next(true);
    this.userService.cache.clear();
    this.clearUnitsAndProjects();
    this.isLoadingSubject.next(false);
    this.authenticationService.signOut();
  }

  // Keeps notification times local for students who travel, unless they picked a timezone themselves.
  private syncBrowserTimezone(): void {
    const user = this.userService.currentUser;
    const timezone = User.browserTimezone;
    if (!user.autoTimezone || !timezone || user.timezone === timezone) {
      return;
    }

    user.updateTimezone(timezone, true).subscribe({error: () => undefined});
  }

  public ngOnDestroy(): void {
    this.isLoadingSubject.complete();
    this.showHideHeader.complete();
    this.currentViewAndEntitySubject$.complete();
  }

  public loadGlobals(): void {
    this.syncBrowserTimezone();

    let loaded = 0;
    // Indicate we are loading data...
    this.isLoadingSubject.next(true);

    // Loading observer watches for loading of campuses, and teaching periods before loading unit roles, and projects
    const loadingObserver = new Observable((subscriber) => {
      // Loading campuses
      this.campusService.query().subscribe({
        next: (_response) => {
          subscriber.next(++loaded);
        },
        error: (_response) => {
          this.alerts.error('Unable to access service. Failed loading campuses.', 6000);
        },
      });

      if (this.userService.currentUser.isStaff) {
        this.learningOutcomeService
          .query({}, {endpointFormat: LearningOutcomeService.globalEndpoint})
          .subscribe({
            next: (_response) => {
              subscriber.next(null);
            },
            error: (_response) => {
              this.alerts.error('Unable to access service. Failed loading GLOs.', 6000);
            },
          });

        this.feedbackTemplateService
          .query({}, {endpointFormat: FeedbackTemplateService.globalEndpoint})
          .subscribe({
            next: (_response) => {
              subscriber.next(null);
            },
            error: (_response) => {
              this.alerts.error(
                'Unable to access service. Failed loading GLO feedback templates.',
                6000,
              );
            },
          });
      }

      // Loading teaching periods
      this.teachingPeriodService.query().subscribe({
        next: (_response) => {
          subscriber.next(++loaded);
        },
        error: (_response) => {
          this.alerts.error('Unable to access service. Failed loading teaching periods.', 6000);
        },
      });
    });

    // Watch for load of campuses and teaching periods, then trigger loading of unit roles and projects
    loadingObserver.pipe(find((loaded) => loaded === 2)).subscribe({
      next: () => {
        // trigger loading of units and projects - this will end the loading when complete
        this.loadUnitsAndProjects();
      },
    });
  }

  /**
   * Query the API for the units taught and studied by the current user.
   */
  private loadUnitsAndProjects() {
    this.unitRoleService.query().subscribe({
      next: (_unitRoles: UnitRole[]) => {
        // unit roles are now in the cache

        this.projectService.query(undefined, {params: {include_in_active: false}}).subscribe({
          next: (_projects: Project[]) => {
            // projects updated in cache

            setTimeout(() => {
              this.isLoadingSubject.next(false);
            }, 800);
          },
          error: (_response) => {
            this.alerts.error('Unable to access the units you study.', 6000);
          },
        });
      },
      error: (_response) => {
        this.alerts.error('Unable to access your units.', 6000);
      },
    });
  }

  /**
   * The passed in function is called after the global user data is loaded.
   * This is only called once, and then the subscription is removed.
   *
   * @param run the function to run
   */
  public onLoad(run: () => void): void {
    const subscription = this.isLoadingSubject.subscribe((loading: boolean) => {
      // Only when the subject changes to "not loading"
      if (!loading) {
        run();
        setTimeout(() => subscription.unsubscribe());
      }
    });
  }

  /**
   * Clear all of the project and unit role data on sign out
   */
  public clearUnitsAndProjects(): void {
    this.loadedUnits.clear();
    this.loadedUnitRoles.clear();
    this.userService.cache.clear();
    this.currentUserProjects.clear();
  }

  /**
   * Switch to a new view, and its associated entity object
   */
  public setView(kind: ViewType, entity?: Project | Unit | UnitRole): void {
    this.currentViewAndEntitySubject$.next({viewType: kind, entity: entity});
  }

  /**
   * Show the header
   */
  public showHeader(): void {
    this.showHideHeader.next(true);
  }

  /**
   * Show the header
   */
  public hideHeader(): void {
    this.showHideHeader.next(false);
  }
}
