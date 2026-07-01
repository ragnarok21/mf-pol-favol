import {
  HashLocationStrategy,
  LocationStrategy,
  registerLocaleData
} from '@angular/common';
import { APP_INITIALIZER, LOCALE_ID, NgModule } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BrowserModule } from '@angular/platform-browser';
import {
  Marca,
  Portal,
  SharedConstantsModule,
  CacheInterceptor,
  logger,
  SharedServicesModule,
  SharedPipesModule
} from '@fenix/shared';
import { SelectorProductosModule } from '@fenix/selector-productos';
import { AppComponent } from './app.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import esCL from '@angular/common/locales/es-CL';
import { CustomPropsSpa } from '../single-spa/single-spa-props';
import { AppRoutingModule } from './app-routing.module';
import { CoreModule } from './core/core.module';

registerLocaleData(esCL);

const config = {
  portal: Portal.PERSONA,
  marca: Marca.BCH
};

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    CoreModule,
    AppRoutingModule,
    SharedConstantsModule.forRoot(config),
    SharedServicesModule.forRoot(),
    SharedPipesModule.forRoot(),
    SelectorProductosModule.forRoot()
  ],
  providers: [
    { provide: LOCALE_ID, useValue: 'es-CL' },
    { provide: HTTP_INTERCEPTORS, useClass: CacheInterceptor, multi: true },
    { provide: LocationStrategy, useClass: HashLocationStrategy },
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp,
      deps: [CustomPropsSpa],
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}

function initializeApp(props: CustomPropsSpa) {
  return () => {
    logger.log('starting from default config', config);
    logger.log('initializing app module with custom props', props);
    config.marca = props.marca;
  };
}
