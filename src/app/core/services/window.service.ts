import { Injectable } from '@angular/core';

declare global {
  interface Window {
    dataLayer: unknown[];
  }
}

@Injectable({
  providedIn: 'root'
})
export class WindowService {
  private readonly window: Window = window;

  constructor() {
    window.dataLayer = window.dataLayer || [];
  }

  setLocationHref(path: string) {
    this.window.location.href = path;
  }

  openOnNewTab(url: string) {
    this.window.open(url, '_blank', 'noopener');
  }

  reload() {
    this.window.location.reload();
  }

  dataLayerPush(data: unknown) {
    this.window.dataLayer.push(data);
  }
}
