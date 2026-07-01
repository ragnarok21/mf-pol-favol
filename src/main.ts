import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';
import 'zone.js/dist/zone';
import { logger, Marca } from '@fenix/shared';
import { CustomPropsSpa } from './single-spa/single-spa-props';

if (environment.production) {
  enableProdMode();
}

logger.enable();

platformBrowserDynamic([
  { provide: CustomPropsSpa, useValue: { marca: Marca.BCH } }
])
  .bootstrapModule(AppModule)
  .catch((err) => console.error(err));
