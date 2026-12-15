import {ChangeDetectionStrategy, Component, OnDestroy, OnInit, Renderer2} from '@angular/core';
import {NavigationEnd, Router} from '@angular/router';
import {Subscription, filter} from 'rxjs';
import {AuthenticationService, UserService} from 'src/app/api/models/doubtfire-model';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  private routerSub?: Subscription;
  private tiiSub?: Subscription;

  constructor(
    private router: Router,
    private renderer: Renderer2,
    private authenticationService: AuthenticationService,
    private userService: UserService,
    private constants: DoubtfireConstants,
  ) {}

  ngOnInit(): void {
    this.setBodyBackground(this.router.url);
    this.routerSub = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.setBodyBackground(event.urlAfterRedirects);
        this.redirectToEulaIfRequired(event.urlAfterRedirects);
      });

    // Login and settings finish after the first navigation on a page load, so recheck then.
    this.tiiSub = this.constants.IsTiiEnabled.subscribe(() =>
      this.redirectToEulaIfRequired(this.router.url),
    );
    this.authenticationService.afterAuthCall(() => this.redirectToEulaIfRequired(this.router.url));
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
    this.tiiSub?.unsubscribe();
  }

  private setBodyBackground(url: string): void {
    const path = url.split('?')[0].split('#')[0];
    const background = path === '/home' || path === '/' ? '#f5f5f5' : '#fff';
    this.renderer.setStyle(document.body, 'background-color', background);
  }

  // Signed-in users must accept the current Turnitin EULA before using the app.
  private redirectToEulaIfRequired(url: string): void {
    const path = url.split('?')[0].split('#')[0];
    const user = this.userService.currentUser;
    if (
      this.constants.IsTiiEnabled.value &&
      !this.userService.isAnonymousUser() &&
      user.hasRunFirstTimeSetup &&
      !user.acceptedTiiEula &&
      path !== '/eula'
    ) {
      this.router.navigateByUrl('/eula');
    }
  }
}
