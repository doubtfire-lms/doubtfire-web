import {inject} from '@angular/core';
import {RedirectCommand, ResolveFn, Router} from '@angular/router';
import {catchError, map, of} from 'rxjs';
import {StudentLearningModuleService} from 'src/app/api/services/student-learning-module.service';
import {AlertService} from 'src/app/common/services/alert.service';

export const openStudentModule: ResolveFn<never> = (route) => {
  const router = inject(Router);
  const modules = inject(StudentLearningModuleService);
  const alerts = inject(AlertService);
  const task = route.queryParamMap.get('task');

  return modules.openProject(Number(route.paramMap.get('moduleId'))).pipe(
    map(
      ({project_id}) =>
        new RedirectCommand(
          router.createUrlTree(['/projects', project_id, 'dashboard', ...(task ? [task] : [])]),
        ),
    ),
    catchError(() => {
      alerts.error('Could not open this learning module.', 4000);
      return of(new RedirectCommand(router.createUrlTree(['/modules'])));
    }),
  );
};
