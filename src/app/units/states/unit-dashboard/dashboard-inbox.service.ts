import {Injectable, inject} from '@angular/core';
import {Router} from '@angular/router';
import {Observable, shareReplay, tap} from 'rxjs';
import {Task, TaskService, Unit, UserService} from 'src/app/api/models/doubtfire-model';

@Injectable({providedIn: 'root'})
export class DashboardInboxService {
  private readonly router = inject(Router);
  private readonly users = inject(UserService);
  private readonly taskService = inject(TaskService);

  private pending?: {
    unit: Unit;
    viewerId: number;
    navigationId: number;
    myStudentsOnly: boolean;
    viewAsUnitRoleId?: number;
    expiresAt: number;
    tasks: Observable<Task[]>;
  };

  private get navigation() {
    return this.router.currentNavigation() ?? this.router.lastSuccessfulNavigation();
  }

  load(unit: Unit, myStudentsOnly: boolean, viewAsUnitRoleId?: number): Observable<Task[]> {
    // Let the inbox finish the request even when navigation destroys the dashboard.
    const tasks = this.taskService
      .queryTasksForTaskInbox(unit, undefined, myStudentsOnly, viewAsUnitRoleId)
      .pipe(
        tap({
          error: () => {
            if (this.pending?.tasks === tasks) {
              this.pending = undefined;
            }
          },
        }),
        shareReplay({bufferSize: 1, refCount: false}),
      );
    this.pending = {
      unit,
      viewerId: this.users.currentUser.id,
      navigationId: this.navigation?.id,
      myStudentsOnly,
      viewAsUnitRoleId,
      expiresAt: Date.now() + 30_000,
      tasks,
    };
    return tasks;
  }

  // Only the next navigation can reuse a result. Manual refreshes always fetch fresh tasks.
  take(
    unit: Unit,
    myStudentsOnly: boolean,
    viewAsUnitRoleId?: number,
  ): Observable<Task[]> | undefined {
    const entry = this.pending;
    this.pending = undefined;
    if (
      entry &&
      entry.unit === unit &&
      entry.viewerId === this.users.currentUser.id &&
      entry.navigationId === this.navigation?.previousNavigation?.id &&
      entry.myStudentsOnly === myStudentsOnly &&
      entry.viewAsUnitRoleId === viewAsUnitRoleId &&
      entry.expiresAt > Date.now()
    ) {
      return entry.tasks;
    }
    return undefined;
  }
}
