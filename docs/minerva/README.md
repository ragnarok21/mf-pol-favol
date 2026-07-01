# Guía de implementación Minerva en Angular 11 + single-spa

Esta guía resume el patrón observado en este repositorio para integrar el sistema de diseño Minerva en un microfront Angular 11 con `single-spa`.

## Ejemplo vivo en este arquetipo

Además de esta documentación, el proyecto deja un ejemplo funcional directo en la home:

- vista principal: `src/app/mf-pol-favol/pages/home/home.component.html`;
- lógica de interacción: `src/app/mf-pol-favol/pages/home/home.component.ts`;
- modal de demostración: `src/app/mf-pol-favol/pages/home/components/minerva-example-modal/*`.

Este ejemplo muestra una integración simple con:

- `bch-button`;
- `bch-loading`;
- `BchModalService`.

La intención es que los equipos reutilicen este punto de partida en el schematic y reemplacen solo el contenido de negocio.

## Qué se auditó en este repositorio

La implementación actual de Minerva en este proyecto se apoya en cuatro capas:

1. Dependencias de diseño en `package.json` con `@bch/ui-kit` y `@bch/assets`.
2. Configuración global en `angular.json` para exponer assets y estilos del kit en ambos targets: aplicación standalone y microfront single-spa.
3. Consumo Angular mediante `UiKitModule`, `CUSTOM_ELEMENTS_SCHEMA` y servicios como `BchModalService`.
4. Personalización visual acotada con SCSS bajo contenedores `.mat-bch` y `.mat-bec`, evitando overrides globales sin scope.

## Patrón recomendado

### 1. Instalar las dependencias base

El proyecto debe declarar al menos:

```json
{
  "dependencies": {
    "@bch/assets": "x.y.z",
    "@bch/ui-kit": "x.y.z"
  }
}
```

`@bch/assets` entrega estilos globales, utilidades y archivos estáticos.

`@bch/ui-kit` expone componentes, servicios y comportamientos Minerva.

### 2. Configurar `angular.json` en todos los targets

Eso es importante: en proyectos con `single-spa` no basta con configurar solo el build tradicional. El target del microfront también debe copiar assets y cargar estilos de Minerva.

La configuración mínima observada es:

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
    "node_modules/@bch/assets/styles/styles.scss"
  ],
  "stylePreprocessorOptions": {
    "includePaths": [
      "node_modules/@bch/assets/styles"
    ]
  }
}
```

### 3. Importar `UiKitModule` donde se usará Minerva

El patrón de este repo es importarlo en el módulo raíz y también en el módulo feature que renderiza la pantalla.

```ts
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { UiKitModule } from '@bch/ui-kit';

@NgModule({
  imports: [
    BrowserModule,
    UiKitModule
  ]
})
export class AppModule {}
```

En módulos feature que usan tags `<bch-*>`, el repo además declara `CUSTOM_ELEMENTS_SCHEMA`:

```ts
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { UiKitModule } from '@bch/ui-kit';

@NgModule({
  imports: [CommonModule, UiKitModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class EjemploFeatureModule {}
```

### 4. Envolver la aplicación con la clase de marca

El layout principal de este repo renderiza el contenido dentro de `.mat-bch`:

```html
<div class="mat-bch">
  <section class="container">
    <router-outlet></router-outlet>
  </section>
</div>
```

Ese wrapper es clave porque:

- activa el contexto visual de la marca;
- permite acotar overrides SCSS a BCH o BEC;
- reduce riesgo de romper otros microfronts alojados en el mismo host.

Si el microfront debe soportar más de una marca, la recomendación es resolver la clase desde configuración y mantener los estilos scopeados por marca.

### 5. Consumir componentes y servicios Minerva

En este proyecto se encontraron estos usos concretos:

- componentes: `bch-button`, `bch-file-upload`, `bch-loading`;
- servicio: `BchModalService`;
- contrato de configuración: `FileUploadConfig`.

Ejemplo mínimo:

```ts
import { Component } from '@angular/core';
import { BchModalService, FileUploadConfig } from '@bch/ui-kit';

@Component({
  selector: 'app-ejemplo-minerva',
  templateUrl: './ejemplo-minerva.component.html'
})
export class EjemploMinervaComponent {
  fileUploadConfig: FileUploadConfig = {
    fileFormat: '.pdf, .jpg, .png',
    fileSize: '20 MB en total',
    fileRegistration: '8'
  };

  constructor(private readonly modalService: BchModalService) {}

  abrirModal(): void {
    this.modalService.openCommonModal(EjemploModalComponent, {
      primaryBtn: { text: 'ACEPTAR' },
      disableClose: true,
      panelClass: ['modal-ejemplo-minerva']
    });
  }
}
```

```html
<bch-loading *ngIf="isLoading"></bch-loading>

<bch-file-upload
  [fileUpload]="fileUploadConfig"
  [maxFiles]="7"
  [allowedExtensions]="['pdf', 'jpg', 'png']"
  (filesUp)="getFiles($event)"
></bch-file-upload>

<bch-button
  text="Enviar"
  class="btn-primary"
  [disabled]="!files.length"
  (clicked)="abrirModal()"
></bch-button>
```

### 6. Personalizar solo lo necesario y siempre con scope

Este repo hace overrides del kit en `src/styles.scss`, pero los limita bajo `.mat-bch`, `.mat-bec` o clases específicas del modal:

```scss
.mat-bch,
.mat-bec {
  .container-boton-enviar {
    .bch-button .btn.boton-enviar {
      width: 100%;
    }
  }
}

.modal-confirmacion-envio-documentos {
  .bch-common-modal__footer {
    justify-content: center !important;
  }
}
```

### 7. Aprovechar utilidades visuales del kit antes de crear CSS propio

En las plantillas del proyecto aparece un uso intensivo de clases utilitarias provenientes de los estilos globales de Minerva, por ejemplo:

- `fw-l`, `fw-sb`
- `c-brand-light`, `c-gray`, `c-info`
- `d-flex`, `ta-c`, `mb-4`, `gap-4`

La recomendación es priorizar estas utilidades y recién después agregar SCSS local para layout o comportamientos realmente específicos del negocio.

## Checklist de implementación

- agregar `@bch/ui-kit` y `@bch/assets` al proyecto;
- configurar `assets`, `styles` e `includePaths` en todos los targets relevantes de `angular.json`;
- importar `UiKitModule` en el módulo raíz y en los módulos feature que consumen Minerva;
- agregar `CUSTOM_ELEMENTS_SCHEMA` si el feature usa custom elements del kit;
- envolver la pantalla con `.mat-bch` o `.mat-bec`;
- consumir primero componentes y utilidades del kit antes de construir UI propia;
- scopear cualquier override global por marca o por `panelClass` del modal;
- repetir la configuración en el target single-spa si el proyecto se expone como microfront.

## Antipatrones a evitar

- configurar Minerva solo en el target standalone y olvidar el target single-spa;
- aplicar overrides globales a `.bch-button`, `.bch-common-modal` u otros selectores sin scope de marca;
- duplicar estilos que ya existen como utilidades en `@bch/assets`;
- usar componentes Minerva sin importar `UiKitModule` en el módulo que los renderiza.

## Referencias adicionales

- [Ejemplo de integración y snippets reutilizables](./references/minerva-angular-single-spa.md)
