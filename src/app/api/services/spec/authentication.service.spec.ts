import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import {BehaviorSubject, Subject, of} from 'rxjs';
import {UserService} from 'src/app/api/models/doubtfire-model';
import {AlertService} from 'src/app/common/services/alert.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {AuthenticationService} from '../authentication.service';
import {CableService} from '../cable.service';

vi.mock('src/app/app-injector', () => ({
  AppInjector: {
    get: () => ({
      clearUnitsAndProjects: () => undefined,
      hideHeader: () => undefined,
      setView: () => undefined,
    }),
  },
}));

describe('AuthenticationService task token refresh', () => {
  let service: AuthenticationService;
  let userService: UserService;
  let anonymousUser: {id?: number};
  let demand: BehaviorSubject<boolean>;
  let post: ReturnType<typeof vi.fn>;
  let cable: CableService;
  let hidden: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    localStorage.setItem('remember_doubtfire_credentials_token', 'true');

    demand = new BehaviorSubject(false);
    cable = {
      taskConnectionDemand$: demand.asObservable(),
      get taskConnectionDemand() {
        return demand.value;
      },
      setUser: vi.fn(),
      clearUser: vi.fn(),
    } as unknown as CableService;
    const user = {
      id: 1,
      username: 'test-user',
      authenticationToken: 'old-token',
      authenticationTokenExpiry: new Date(Date.now() + 300_000).toISOString(),
    };
    anonymousUser = {};
    userService = {
      currentUser: user,
      anonymousUser,
      cache: {getOrCreate: vi.fn(() => user), clear: vi.fn()},
    } as unknown as UserService;
    let tokenNumber = 0;
    post = vi.fn(() =>
      of({
        user: {id: 1},
        auth_token: `token-${++tokenNumber}`,
        auth_token_expiry: new Date(Date.now() + 300_000).toISOString(),
      }),
    );
    service = new AuthenticationService(
      {post, delete: vi.fn(() => of(null))} as unknown as HttpClient,
      userService,
      {} as AlertService,
      {navigateByUrl: vi.fn()} as unknown as Router,
      {API_URL: '/api'} as DoubtfireConstants,
      cable,
    );
    service.attemptLoginUsingRefreshToken(() => undefined, false);
  });

  afterEach(() => {
    service.ngOnDestroy();
    hidden.mockRestore();
    localStorage.removeItem('remember_doubtfire_credentials_token');
    vi.useRealTimers();
  });

  it('does not refresh on a home page with only notification activity', () => {
    vi.advanceTimersByTime(360_000);

    expect(post).toHaveBeenCalledOnce();
  });

  it('refreshes before expiry while a task channel is needed', () => {
    demand.next(true);
    vi.advanceTimersByTime(239_000);
    expect(post).toHaveBeenCalledOnce();

    vi.advanceTimersByTime(16_000);
    expect(post).toHaveBeenCalledTimes(2);
    expect(cable.setUser).toHaveBeenCalledWith(1, true);
  });

  it('refreshes promptly when a task is opened near token expiry', () => {
    vi.advanceTimersByTime(270_000);
    demand.next(true);
    vi.advanceTimersByTime(0);

    expect(post).toHaveBeenCalledTimes(2);
  });

  it('cancels the refresh when the task context closes', () => {
    demand.next(true);
    demand.next(false);
    vi.advanceTimersByTime(360_000);

    expect(post).toHaveBeenCalledOnce();
  });

  it('waits until the tab is visible before refreshing an expired token', () => {
    demand.next(true);
    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(360_000);
    expect(post).toHaveBeenCalledOnce();

    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(2_000);
    expect(post).toHaveBeenCalledTimes(2);
  });

  it('shares an in-flight refresh with an HTTP request', () => {
    const pending: Subject<{
      user: {id: number};
      auth_token: string;
      auth_token_expiry: string;
    }> = new Subject();
    post.mockReturnValueOnce(pending);
    demand.next(true);
    vi.advanceTimersByTime(255_000);
    const completed = vi.fn();

    service.attemptLoginUsingRefreshToken(completed, false);
    expect(post).toHaveBeenCalledTimes(2);

    pending.next({
      user: {id: 1},
      auth_token: 'token-2',
      auth_token_expiry: new Date(Date.now() + 300_000).toISOString(),
    });
    pending.complete();
    expect(completed).toHaveBeenCalledWith(true);
    expect(cable.setUser).toHaveBeenCalledTimes(2);
  });

  it('ignores a refresh response that arrives after sign-out', () => {
    const pending: Subject<{
      user: {id: number};
      auth_token: string;
      auth_token_expiry: string;
    }> = new Subject();
    post.mockReturnValueOnce(pending);
    demand.next(true);
    vi.advanceTimersByTime(255_000);
    const callback = vi.fn();
    service.attemptLoginUsingRefreshToken(callback, false);

    service.signOut(false);
    pending.next({
      user: {id: 1},
      auth_token: 'late-token',
      auth_token_expiry: new Date(Date.now() + 300_000).toISOString(),
    });
    pending.complete();

    expect(userService.currentUser).toBe(anonymousUser);
    expect(cable.clearUser).toHaveBeenCalledOnce();
    expect(cable.setUser).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith(false, true);
  });
});
