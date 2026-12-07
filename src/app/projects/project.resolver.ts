import {inject} from '@angular/core';
import {ResolveFn, Router} from '@angular/router';
import {Observable} from 'rxjs';
import {Project, ProjectService} from 'src/app/api/models/doubtfire-model';
import {UserService} from 'src/app/api/services/user.service';
import {GlobalStateService, ViewType} from './states/index/global-state.service';

export const resolveProject: ResolveFn<Project> = (route, state) => {
  const projectService = inject(ProjectService);
  const userService = inject(UserService);
  const globalState = inject(GlobalStateService);
  const router = inject(Router);
  const projectId = Number(route.paramMap.get('projectId'));
  const resolveProgressively = state.url.split('?')[0].includes('/dashboard');

  return new Observable<Project>((observer) => {
    const mappingCompleteCallback = (project: Project) => {
      globalState.setView(ViewType.PROJECT, project);
      if (!resolveProgressively) {
        observer.next(project);
        observer.complete();
      }
    };

    const loadProject = () => {
      if (resolveProgressively) {
        observer.next(projectService.cache.getOrCreate(projectId, projectService, {id: projectId}));
        observer.complete();
        return;
      }

      projectService
        .get(
          {id: projectId},
          {
            cacheBehaviourOnGet: 'cacheQuery',
            mappingCompleteCallback,
          },
        )
        .subscribe({
          error: (error) => observer.error(error),
        });
    };

    globalState.onLoad(() => {
      if (userService.currentUser.role !== 'Student' || userService.currentUser.observeAllUnits) {
        loadProject();
        return;
      }

      projectService.fetchAll(undefined, {params: {include_inactive: true}}).subscribe({
        next: (projects) => {
          if (projects.some((project) => project.id === projectId)) {
            loadProject();
            return;
          }

          projectService.cache.delete(projectId);
          router.navigate(['/home']);
          observer.complete();
        },
        error: (error) => observer.error(error),
      });
    });
  });
};
