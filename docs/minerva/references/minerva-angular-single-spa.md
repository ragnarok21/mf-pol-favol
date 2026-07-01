# Referencia rápida: ejemplo de integración Minerva

Este archivo deja snippets compactos basados en el patrón real auditado en este microfront.

## 1. `angular.json`

Aplicar la misma configuración tanto al target standalone como al target `single-spa`:

```json
{
  "assets": [
    "src/favicon.ico",
    "src/assets",
    {
      "glob": "**/*",
      "input": "node_modules/@bch/assets/assets",
      "output": "assets"
    }
  ],
  "styles": [
    "src/styles.scss",
    "node_modules/@angular/material/prebuilt-themes/indigo-pink.css",
    "node_modules/@bch/assets/styles/styles.scss"
  ],
  "stylePreprocessorOptions": {
    "includePaths": [
      "node_modules/@bch/assets/styles"
    ]
  }
}
```

## 2. Módulo raíz

```ts
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { UiKitModule } from '@bch/ui-kit';

import { AppComponent } from './app.component';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    UiKitModule
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
```

## 3. Módulo feature

```ts
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { UiKitModule } from '@bch/ui-kit';

import { EjemploMinervaComponent } from './ejemplo-minerva.component';

@NgModule({
  declarations: [EjemploMinervaComponent],
  imports: [
    CommonModule,
    UiKitModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class EjemploMinervaModule {}
```

## 4. Wrapper visual de marca

```html
<div class="mat-bch">
  <section class="container">
    <router-outlet></router-outlet>
  </section>
</div>
```

## 5. Componente Angular con Minerva

```ts
import { Component } from '@angular/core';
import { BchModalService, FileUploadConfig } from '@bch/ui-kit';

import { EjemploModalComponent } from './ejemplo-modal.component';

@Component({
  selector: 'app-ejemplo-minerva',
  templateUrl: './ejemplo-minerva.component.html',
  styleUrls: ['./ejemplo-minerva.component.scss']
})
export class EjemploMinervaComponent {
  isLoading = false;
  files: File[] = [];

  fileUploadConfig: FileUploadConfig = {
    fileFormat: '.jpg, .png, .pdf',
    fileSize: '20 MB en total',
    fileRegistration: '8'
  };

  constructor(private readonly modalService: BchModalService) {}

  getFiles(files: File[]): void {
    this.files = files;
  }

  abrirModal(): void {
    this.modalService.openCommonModal(EjemploModalComponent, {
      primaryBtn: { text: 'ACEPTAR' },
      neutralBtn: { text: 'CANCELAR' },
      disableClose: true,
      panelClass: ['modal-ejemplo-minerva']
    });
  }
}
```

```html
<h1 class="fw-l c-brand-light mb-4">Carga de documentos</h1>

<bch-loading *ngIf="isLoading" class="my-7"></bch-loading>

<div *ngIf="!isLoading" class="d-flex fd-c gap-4">
  <bch-file-upload
    [fileUpload]="fileUploadConfig"
    [maxFiles]="7"
    [allowedExtensions]="['jpg', 'png', 'pdf']"
    (filesUp)="getFiles($event)"
  ></bch-file-upload>

  <div class="container-boton-enviar">
    <bch-button
      text="Enviar"
      class="btn-primary boton-enviar"
      [disabled]="files.length < 1"
      (clicked)="abrirModal()"
    ></bch-button>
  </div>
</div>
```

## 6. SCSS con scope seguro

```scss
.mat-bch,
.mat-bec {
  .container-boton-enviar {
    text-align: center;

    .bch-button .btn.boton-enviar {
      width: 100%;
      justify-content: center;
    }
  }
}

.modal-ejemplo-minerva {
  .bch-common-modal__footer {
    justify-content: center !important;
  }
}
```

## 7. Recomendaciones prácticas

- usar primero utilidades del kit (`d-flex`, `fw-l`, `c-gray`, `mb-4`, etc.);
- dejar los ajustes de responsive en SCSS local del feature;
- si personalizas modales, usar `panelClass` para evitar efectos colaterales;
- si el host maneja más de una marca, no hardcodear estilos fuera de `.mat-bch` o `.mat-bec`.
