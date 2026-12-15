import {Entity, EntityMapping} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Observable, map} from 'rxjs';
import {AppInjector} from 'src/app/app-injector';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';

export type Tutor = User;

export class User extends Entity {
  public id: number;
  public firstName: string;
  public lastName: string;
  public optInToResearch: boolean;
  public studentId: string;
  public email: string;
  public username: string;
  public nickname: string;
  public systemRole: 'Admin' | 'Convenor' | 'Tutor' | 'Student' | 'Auditor';
  public observeAllUnits: boolean;
  public receiveTaskNotifications: boolean;
  public receivePortfolioNotifications: boolean;
  public receiveFeedbackNotifications: boolean;
  public hasRunFirstTimeSetup: boolean;
  public authenticationToken: string;
  public authenticationTokenExpiry: string;
  public pronouns: string | null;
  public acceptedTiiEula: boolean;
  public timezone: string | null;
  public autoTimezone: boolean;
  public createdAt: Date;

  public static get browserTimezone(): string {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  public override toJson<T extends Entity>(
    mappingData: EntityMapping<T>,
    ignoreKeys?: string[],
  ): object {
    return {
      user: super.toJson(mappingData, ignoreKeys),
    };
  }

  public get role(): string {
    return this.systemRole;
  }

  public get isStaff(): boolean {
    return ['Tutor', 'Convenor', 'Admin'].includes(this.systemRole);
  }

  public get name(): string {
    const clean = (value?: string | null): string => (value ?? '').trim();

    // "-" is a placeholder for a blank name (e.g. from imports).
    // Prefer the nickname, fall back to the first name, and if both are
    // placeholders show just the surname.
    const preferred = [clean(this.nickname), clean(this.firstName)].find(
      (n) => n !== '' && n !== '-',
    );

    const fn = (preferred ?? '').slice(0, 11).trim();
    const sn = (this.lastName ?? '').slice(0, 11).trim();

    return `${fn} ${sn}`.trim();
  }

  public get preferredName(): string {
    const nickname = this.nickname?.trim();
    const firstName = this.firstName?.trim() ?? '';
    if (nickname) {
      return nickname;
    }
    return firstName;
  }

  /**
   * Does any of the user's details contain the passed in text?
   *
   * @param text the search text, in lower case
   */
  public matches(text: string): boolean {
    return [
      this.studentId,
      this.name,
      this.firstName,
      this.lastName,
      this.email,
      this.nickname,
      this.username,
    ].some((value) => value?.toLowerCase().includes(text));
  }

  /** Saves the timezone notifications are scheduled in. */
  public updateTimezone(timezone: string, autoTimezone: boolean): Observable<User> {
    const httpClient = AppInjector.get(HttpClient);
    const uri = `${AppInjector.get(DoubtfireConstants).API_URL}/users/${this.id}`;
    return httpClient.put(uri, {user: {timezone, auto_timezone: autoTimezone}}).pipe(
      map(() => {
        this.timezone = timezone;
        this.autoTimezone = autoTimezone;
        return this;
      }),
    );
  }

  public acceptTiiEula(): Observable<boolean> {
    const httpClient = AppInjector.get(HttpClient);
    const uri = `${AppInjector.get(DoubtfireConstants).API_URL}/tii_eula/users/${this.id}/accept`;
    return httpClient.put(uri, {}).pipe(
      map(() => {
        this.acceptedTiiEula = true;
        // AppInjector.get(AuthenticationService).saveCurrentUser();
        return true;
      }),
    );
  }
}
