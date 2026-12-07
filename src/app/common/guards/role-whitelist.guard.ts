import {inject} from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import {Observable, filter, map, of, take} from 'rxjs';
import {AuthenticationService, UserService} from 'src/app/api/models/doubtfire-model';
import {GlobalStateService} from 'src/app/projects/states/index/global-state.service';
import {signInUrl} from 'src/app/sessions/return-to';

export const roleWhitelistGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
): Observable<boolean | UrlTree> => {
  const authenticationService = inject(AuthenticationService);
  const globalState = inject(GlobalStateService);
  const router = inject(Router);
  const userService = inject(UserService);
  const roleWhitelist = route.data['roleWhitelist'] as string[] | undefined;
  const requiredCapability = route.data['requiredCapability'] as string | undefined;

  if (!roleWhitelist?.length && !requiredCapability) {
    return of(true);
  }

  return globalState.isLoadingSubject.pipe(
    filter((isLoading) => !isLoading),
    take(1),
    map(() => {
      if (!authenticationService.isAuthenticated()) {
        return router.parseUrl(signInUrl(state.url));
      }

      const role = roleForRoute(route, userService, globalState);
      const roleAllowed = roleWhitelist?.length
        ? authenticationService.isAuthorised(roleWhitelist, role)
        : false;
      const capabilityAllowed =
        requiredCapability === 'observeAllUnits' && userService.currentUser.observeAllUnits;
      return roleAllowed || capabilityAllowed ? true : router.createUrlTree(['/unauthorised']);
    }),
  );
};

export function roleForRoute(
  route: ActivatedRouteSnapshot,
  userService: UserService,
  globalState: GlobalStateService,
): string | undefined {
  const unitId = Number(route.paramMap.get('unitId') ?? route.parent?.paramMap.get('unitId'));

  if (!Number.isNaN(unitId) && unitId > 0) {
    if (userService.currentUser.role === 'Admin') {
      return userService.currentUser.role;
    }

    const unitRole = globalState.loadedUnitRoles.currentValues.find(
      (role) => role.unit?.id === unitId,
    );

    if (unitRole) {
      return unitRole.role;
    }

    if (userService.currentUser.observeAllUnits) {
      return 'Convenor';
    }

    if (userService.currentUser.role === 'Admin' || userService.currentUser.role === 'Auditor') {
      return userService.currentUser.role;
    }

    return undefined;
  }

  return userService.currentUser.role;
}
