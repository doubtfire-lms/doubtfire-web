import {Entity, EntityMapping} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Observable, map} from 'rxjs';
import {AppInjector} from 'src/app/app-injector';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';

export type Tutor = User;

// "-" is a placeholder for a blank name (e.g. from imports).
function cleanName(value?: string | null): string {
  const trimmed = (value ?? '').trim();
  return trimmed === '-' ? '' : trimmed;
}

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

  /** Nickname, then first name, then last name. Placeholders count as blank. */
  public get preferredName(): string {
    return cleanName(this.nickname) || cleanName(this.firstName) || cleanName(this.lastName);
  }

  /** Short display name: given name (nickname or first name) plus surname, once. */
  public get name(): string {
    const given = (cleanName(this.nickname) || cleanName(this.firstName)).slice(0, 11).trim();
    const surname = cleanName(this.lastName).slice(0, 11).trim();
    return `${given} ${surname}`.trim();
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
