import {Component, inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {ActivatedRoute} from '@angular/router';
import {catchError, distinctUntilChanged, map, of, startWith, switchMap} from 'rxjs';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {UserService} from 'src/app/api/services/user.service';
import {userSkillOverview} from './user-skill-overview';

@Component({
  selector: 'f-user-skills',
  standalone: false,
  templateUrl: './user-skills.component.html',
})
export class UserSkillsComponent {
  private readonly competencies = inject(CompetencyService);
  private readonly viewer = inject(UserService).currentUser;
  readonly canManageUsers = ['Admin', 'Auditor'].includes(this.viewer.systemRole);

  readonly view = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => Number(params.get('userId'))),
      distinctUntilChanged(),
      switchMap((userId) => {
        const ownProfile = userId === this.viewer.id;
        if (!Number.isSafeInteger(userId) || userId <= 0) {
          return of({ownProfile, progress: null, error: 'Invalid user ID.'});
        }
        if (!ownProfile && !this.canManageUsers) {
          return of({ownProfile, progress: null, error: 'You do not have access to these skills.'});
        }
        return this.competencies.userProgress(userId).pipe(
          map(({userName, units, totals}) => ({
            ownProfile,
            progress: {userName, ...userSkillOverview(units, totals)},
            error: '',
          })),
          startWith({ownProfile, progress: null, error: ''}),
          catchError((error) =>
            of({
              ownProfile,
              progress: null,
              error:
                error.status === 403
                  ? 'You do not have access to these skills.'
                  : 'Could not load skills for this user.',
            }),
          ),
        );
      }),
    ),
  );
}
