import * as Sentry from '@sentry/angular';
import {enableProdMode, provideZoneChangeDetection} from '@angular/core';
import {platformBrowserDynamic} from '@angular/platform-browser-dynamic';
import {environment} from 'src/environments/environment';
import {DoubtfireAngularModule} from './app/doubtfire-angular.module';

Object.assign(window, {pdfWorkerSrc: '/assets/pdfjs-module/pdf.worker.min.mjs'});

if (environment.sentryDsn) {
  Sentry.init({
    dsn: environment.sentryDsn,
    tunnel: '/api/client-reports',
    transportOptions: {headers: {'ngsw-bypass': 'true'}},
    release: environment.sentryRelease || undefined,
    dist: environment.sentryDist || undefined,
    integrations: [Sentry.browserTracingIntegration(), Sentry.replayIntegration()],
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0.01,
    replaysOnErrorSampleRate: 1,
    // Static assets that never got a response (offline, cancelled navigation, blocked).
    ignoreErrors: [/Http failure response for \/?assets\/\S+: 0 /],
    // The HTTP interceptor reports failures, then rethrows the message string to callers.
    beforeSend: (event, hint) => (typeof hint.originalException === 'string' ? null : event),
    dataCollection: {
      userInfo: false,
      cookies: {deny: ['forwarded', '-ip', 'remote-', 'via', '-user']},
      httpHeaders: {
        request: {deny: ['forwarded', '-ip', 'remote-', 'via', '-user']},
        response: {deny: ['forwarded', '-ip', 'remote-', 'via', '-user']},
      },
      httpBodies: [],
      urlQueryParams: {deny: ['forwarded', '-ip', 'remote-', 'via', '-user']},
      genAI: {inputs: false, outputs: false},
      databaseQueryData: false,
      frameContextLines: 7,
    },
  });
}

if (environment.production) {
  enableProdMode();
}

platformBrowserDynamic().bootstrapModule(DoubtfireAngularModule, {
  applicationProviders: [provideZoneChangeDetection()],
});
