import {ChangeDetectionStrategy, Component, OnDestroy, OnInit} from '@angular/core';
import {AuthenticationService} from '../../../api/services/authentication.service';
import {currentReturnTo} from '../../../sessions/return-to';

@Component({
  selector: 'f-timeout',
  templateUrl: 'timeout.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TimeoutComponent implements OnInit, OnDestroy {
  private timeoutHandle: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly authenticationService: AuthenticationService) {}

  ngOnInit(): void {
    this.timeoutHandle = setTimeout(() => {
      this.authenticationService.signOut(false, currentReturnTo());
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.timeoutHandle) {
      clearTimeout(this.timeoutHandle);
      this.timeoutHandle = null;
    }
  }
}
