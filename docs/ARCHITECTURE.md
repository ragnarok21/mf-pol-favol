# Arquitectura del Arquetipo

## Fuentes Normativas

Este documento se complementa con lineamientos obligatorios para decisiones de diseño y control de calidad:

- [Reglas de Arquitectura Empresarial](./architecture_rules/enterprise-architecture-rules.md)
- [Guía de Calidad de Código Angular 11](./architecture_rules/angular11-code-quality-guide.md)

## Mapa del Proyecto
- **Single-SPA**: El punto de entrada para el microfrontend es [src/main.single-spa.ts](../src/main.single-spa.ts). Aquí se configuran `bootstrap`, `mount` y `unmount` junto con el `template` que single-spa monta.
- **Standalone**: El modo standalone usa [src/main.ts](../src/main.ts). No depende de single-spa.
- **Módulo raíz**: [src/app/app.module.ts](../src/app/app.module.ts) provee configuración base, interceptores y la estrategia `HashLocationStrategy`.
- **Routing**: [src/app/app-routing.module.ts](../src/app/app-routing.module.ts) carga el módulo base en lazy loading.
- **Core**: [src/app/core](../src/app/core) centraliza servicios singleton y configuración global.
- **Shared**: [src/app/shared](../src/app/shared) divide responsabilidades en módulos enfocados:
	- `SharedBaseModule`: `CommonModule`, `FormsModule`, `ReactiveFormsModule`.
	- `SharedComponentsModule`: declarables reutilizables del arquetipo.
	- `SharedVendorModule`: integración de dependencias UI reutilizables para features.
- **Feature Base**: [src/app/feature-base](../src/app/feature-base) es la semilla mínima para nuevos módulos de negocio con estructura `components/`, `pages/`, `models/`, `services/`.

## Guía de Calidad
- **ESLint**: Reglas de calidad y estilo en [.eslintrc.json](../.eslintrc.json). Incluye `no-explicit-any`, complejidad ciclomática y tamaño máximo de funciones.
- **Prettier**: Formateo consistente en [.prettierrc](../.prettierrc) con `npm run format`.
- **Stylelint**: Lint de estilos SCSS con `.stylelintrc.json` y `npm run lint:styles`.
- **Madge**: Detección de dependencias circulares con `npm run check:circular`.
- **Husky + lint-staged**: Validaciones automáticas en `pre-commit`.

## Restricciones de Arquitectura (ESLint boundaries)
Se agregaron reglas de límites de arquitectura para asegurar que las capas no se acoplen de forma indebida:

**Capas definidas**
- **core**: `src/app/core/**`
- **shared**: `src/app/shared/**`
- **feature**: `src/app/feature-base/**`
- **app**: `src/app/*.ts`

**Dependencias permitidas**
- `core` → `core`, `shared`
- `shared` → `shared`
- `feature` → `feature`, `shared`, `core`
- `app` → `app`, `core`, `shared`

**Objetivo**
Evitar que `shared` o `core` dependan de features, y mantener un flujo de dependencias estable para microfrontends. La capa `app` no debe importar features directamente; el acceso a negocio debe ser exclusivamente por rutas lazy (`loadChildren`).

## Buenas prácticas adicionales
- Mantener `core` libre de dependencias de UI (colocar componentes reutilizables en `shared`).
- Evitar imports relativos profundos; preferir rutas cortas dentro de la misma capa.
- Usar módulos lazy para nuevas features (mantener `feature-base` como plantilla base).

## Manejo de Errores
- **Dependencias circulares**: Ejecuta `npm run check:circular`. Corrige los ciclos extrayendo utilidades a módulos compartidos o simplificando imports.
- **Performance budgets**: Si el build falla por budgets en [angular.json](../angular.json), reduce dependencias o divide módulos lazy. Ajusta los límites solo si hay justificación técnica.
- **Linting**: Ante errores de ESLint/Stylelint, ejecuta `npm run lint` / `npm run lint:styles` o utiliza `npm run format`.

## Advertencias de Build (documentadas)
Estas advertencias pueden aparecer en `npm run build` y **no** bloquean el build, pero requieren seguimiento:

- **Budget excedido (initial)**:
	- Síntoma: `initial exceeded maximum budget`.
	- Causa: tamaño del bundle inicial supera el límite.
	- Corrección:
		- Revisar `budgets` en [angular.json](../angular.json).
		- Reducir dependencias o mover módulos a lazy loading.
		- Solo si está justificado, ajustar `maximumWarning`/`maximumError`.

- **Deep imports (`@bch/ui-kit`, `angular-highcharts`)**:
	- Síntoma: warning por deep imports en módulos de terceros.
	- Causa: las librerías exponen rutas internas.
	- Corrección:
		- Verificar si existe versión actualizada del paquete.
		- Evitar importar internals directamente desde el código propio.

- **CommonJS warnings (`single-spa-angular/internals`)**:
	- Síntoma: `CommonJS or AMD dependencies can cause optimization bailouts`.
	- Corrección:
		- Agregar dependencia a `allowedCommonJsDependencies` en [angular.json](../angular.json) si aplica.
		- Evaluar versión más nueva del paquete con ESM.

- **Autoprefixer (flex-end/flex-start)**:
	- Síntoma: warning de compatibilidad con `flex-end`/`flex-start`.
	- Corrección:
		- Ajustar estilos en los scss propios si corresponde.
		- Si proviene de terceros, documentar como warning conocido.
