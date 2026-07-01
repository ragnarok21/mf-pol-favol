import { TestBed } from '@angular/core/testing';
import { WindowService } from './window.service';

describe('WindowService', () => {
  let service: WindowService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WindowService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('setLocationHref() debe cambiar la url del navegador', () => {
    const path = '#/portal/home';

    let currentLocation;
    (service as any).window = {
      location: {
        set href(value) {
          currentLocation = value;
        }
      }
    } as Window & typeof globalThis;
    service.setLocationHref(path);

    expect(currentLocation).toBe(path);
  });

  it('openTab() debe abrir una nueva pestaña', () => {
    spyOn((service as any).window, 'open');
    const url =
      'https://portales.bancochile.cl/personas/centro-de-ayuda#canales-atencion';

    service.openOnNewTab(url);
    expect(window.open).toHaveBeenCalledWith(url, '_blank', 'noopener');
  });

  it('dataLayerPush() debe llamar a window.dataLayer.push()', () => {
    let dataLayer = [];
    (service as any).window = {
      dataLayer: {
        push(value) {
          dataLayer.push(value);
        }
      }
    } as Window & typeof globalThis;
    service.dataLayerPush('este es un evento');

    expect(dataLayer.length).toBe(1);
    expect(dataLayer[0]).toBe(dataLayer[0]);
  });
});
