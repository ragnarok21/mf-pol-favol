import { enableProdMode, NgZone } from '@angular/core';

import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { Router, NavigationStart } from '@angular/router';
import { ɵAnimationEngine as AnimationEngine } from '@angular/animations/browser';
import 'zone.js/dist/zone';

import {
  singleSpaAngular,
  getSingleSpaExtraProviders
} from 'single-spa-angular';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';
import {
  singleSpaPropsSubject,
  CustomPropsSpa
} from './single-spa/single-spa-props';
import { logger, Marca } from '@fenix/shared';

if (environment.production) {
  enableProdMode();
}

const lifecycles = singleSpaAngular<CustomPropsSpa>({
  bootstrapFunction: (singleSpaProps) => {
    singleSpaPropsSubject.next(singleSpaProps);
    return platformBrowserDynamic([
      ...getSingleSpaExtraProviders(),
      { provide: CustomPropsSpa, useValue: singleSpaProps }
    ]).bootstrapModule(AppModule);
  },
  template: '<fenix-mf-pol-favol-root />',
  domElementGetter: () => {
    let mfRoot = document.getElementById('main');

    if (!mfRoot) {
      mfRoot = document.createElement('div');
      mfRoot.id = 'main';
      document.body.appendChild(mfRoot);
    }

    return mfRoot;
  },
  Router,
  NavigationStart,
  NgZone,
  AnimationEngine
});

logger.enable();

type SingleSpaWindowFlags = Window & {
  singleSpaNavigate?: unknown;
  __SINGLE_SPA__?: unknown;
};

const runtimeWindow = window as SingleSpaWindowFlags;

const isSingleSpaRuntime =
  Boolean(runtimeWindow.singleSpaNavigate) ||
  Boolean(runtimeWindow.__SINGLE_SPA__);

if (!isSingleSpaRuntime) {
  platformBrowserDynamic([
    { provide: CustomPropsSpa, useValue: { marca: Marca.BCH } }
  ])
    .bootstrapModule(AppModule)
    .catch((err) => console.error(err));
}

export const bootstrap = lifecycles.bootstrap;
export const mount = lifecycles.mount;
export const unmount = lifecycles.unmount;
