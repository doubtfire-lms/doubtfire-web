import {ChangeDetectionStrategy, Component, signal} from '@angular/core';
import {Router} from '@angular/router';
import {Observable, ReplaySubject, take} from 'rxjs';
import {UserService} from 'src/app/api/models/doubtfire-model';
import {TiiService} from 'src/app/api/services/tii.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';

@Component({
  selector: 'f-accept-eula',
  templateUrl: './accept-eula.component.html',
  styleUrls: ['./accept-eula.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AcceptEulaComponent {
  public toolName: Observable<string>;
  public eulaHtml: string;
  public scrolledToBottom = signal(false);

  public iframeDoc$: ReplaySubject<Document> = new ReplaySubject(1);

  constructor(
    private constants: DoubtfireConstants,
    private tiiService: TiiService,
    private userService: UserService,
    private alertService: AlertService,
    private router: Router,
  ) {
    this.constants.IsTiiEnabled.subscribe((enabled) => {
      if (enabled) {
        this.getEulaHtml();
      } else {
        this.router.navigateByUrl('/home');
      }
    });

    this.toolName = constants.ExternalName;
  }

  public getEulaHtml() {
    this.tiiService.getTiiEula().subscribe((eulaHtml) => {
      this.eulaHtml = eulaHtml;
      this.updateHtmlEulaInIFrame();
    });
  }

  public acceptEula(): void {
    this.userService.currentUser.acceptTiiEula().subscribe(() => {
      this.alertService.success('You have accepted the EULAs');
      this.router.navigateByUrl('/home');
    });
  }

  public onIframeLoad(iframe: HTMLIFrameElement): void {
    if (iframe.contentDocument) {
      this.iframeDoc$.next(iframe.contentDocument);
    }
  }

  getIframeDoc(): Observable<Document> {
    return this.iframeDoc$.asObservable();
  }

  updateHtmlEulaInIFrame(): void {
    this.getIframeDoc()
      .pipe(take(1))
      .subscribe((iframeDoc) => {
        iframeDoc.open();
        iframeDoc.write(this.eulaHtml);
        iframeDoc.close();
        this.styleIframe(iframeDoc);
      });
  }

  // The iframe has its own document, so the panel styles and scroll tracking are injected into it.
  private styleIframe(iframeDoc: Document): void {
    const style = iframeDoc.createElement('style');
    style.textContent = `
      html { overflow-y: scroll; background: #f3f4f6; }
      body { margin: 0; padding: 1.5rem 1.5rem 4rem; background: transparent; }
      ::-webkit-scrollbar { width: 10px; }
      ::-webkit-scrollbar-track { background: #e5e7eb; }
      ::-webkit-scrollbar-thumb { background: #9ca3af; border-radius: 5px; }
    `;
    iframeDoc.head.appendChild(style);

    const view = iframeDoc.defaultView;
    if (!view) {
      return;
    }
    // Use the viewport, not documentElement: the EULA has no doctype, so it renders in quirks mode.
    const update = () => {
      const el = iframeDoc.scrollingElement ?? iframeDoc.documentElement;
      this.scrolledToBottom.set(view.scrollY + view.innerHeight >= el.scrollHeight - 8);
    };
    view.addEventListener('scroll', update, {passive: true});
    update();
  }
}
