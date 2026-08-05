import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

import {
  provideHttpClient,
  withFetch,
  withInterceptors
} from '@angular/common/http';

import { provideAnimations } from '@angular/platform-browser/animations';
import { jwtInterceptor } from './interceptors/jwt.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimations(),

    provideHttpClient(
      withFetch(),
      withInterceptors([jwtInterceptor])
    ),

    provideBrowserGlobalErrorListeners(),
    provideRouter(routes)
  ]
};
