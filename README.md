# Arquetipo Microfrontend Angular (Single-SPA)

Proyecto arquetipo para microfronts Angular con despliegue independiente gracias a [single-spa](https://single-spa.js.org/)

Incluye un ejemplo base del sistema de diseño Minerva directamente en la pantalla de inicio para facilitar su reutilización en equipos de desarrollo y en el schematic derivado.

## Información del Equipo

| Rol | Nombre | Email / Contacto |
| --- | --- | --- |
| **Líder Técnico** | [Nombre Apellido] | [email@bancodechile.cl] |
| **Product Owner** | [Nombre Apellido] | [email@bancodechile.cl] |
| **Arquitecto Soluciones** | [Nombre Apellido] | [email@bancodechile.cl] |
| **Fábrica** | [Nombre Proveedor] | [contacto@proveedor.com] |

## Historial de Cambios
Por favor, mantenga un registro detallado de los cambios en el archivo [CHANGELOG.md](./CHANGELOG.md).

## Lineamientos Normativos de Arquitectura y Calidad

La planificación técnica, auditorías y decisiones de arquitectura de este microfrontend deben basarse en los siguientes documentos oficiales:

- [Reglas de Arquitectura Empresarial](./docs/architecture_rules/enterprise-architecture-rules.md)
- [Guía de Calidad de Código Angular 11](./docs/architecture_rules/angular11-code-quality-guide.md)

## Arquitectura de Referencia del Workspace

El workspace contiene dos modos de ejecución sobre la misma base funcional:

- Modo standalone (Angular CLI): entrada por `src/main.ts`
- Modo microfrontend (Single-SPA): entrada por `src/main.single-spa.ts`

```mermaid
flowchart LR
  subgraph Runtime[Runtime]
    A[Browser]
  end

  subgraph Entrypoints[Entrypoints]
    M1[src/main.ts\nStandalone]
    M2[src/main.single-spa.ts\nSingle-SPA Lifecycles]
  end

  subgraph AppCore[Aplicacion Angular]
    AM[src/app/app.module.ts]
    AR[src/app/app-routing.module.ts\nRouterModule.forRoot]
    C[src/app/core]
  end

  subgraph Features[Dominio Lazy]
    FBM[src/app/feature-base/feature-base.module.ts]
    FBR[src/app/feature-base/feature-base-routing.module.ts\nRouterModule.forChild]
    HOME[src/app/feature-base/pages/home]
  end

  subgraph Shared[Reuso]
    SH[src/app/shared]
    AST[src/assets]
  end

  subgraph Output[Build y Hosting]
    DIST[dist/mf-arquetipo-base]
    SSPA[npm run serve:single-spa\nserve -p 7446]
  end

  A --> M1
  A --> M2
  M1 --> AM
  M2 --> AM
  AM --> AR
  AM --> C
  AR --> FBM
  FBM --> FBR
  FBR --> HOME
  FBM --> SH
  AM --> SH
  AM --> AST
  M2 --> DIST
  DIST --> SSPA
```

### Vista Infra (Integración y Despliegue)

```mermaid
flowchart TB
  U[Usuario Browser]

  subgraph HOST[Root Config / Host App]
    RC[mf-root-portal-persona\nSingle-SPA Root Config]
    SLOT[Contenedor DOM #main]
  end

  subgraph MF[Microfrontend Angular 11]
    BUNDLE[main.js UMD\ndist/mf-arquetipo-base]
    LIFECYCLES[bootstrap / mount / unmount\nsrc/main.single-spa.ts]
    APP[AppModule + Router Hash]
  end

  subgraph STATIC[Static Hosting]
    LOCAL[serve -p 7446\nAmbiente local]
    ASSETS[src/assets + @bch/assets]
  end

  U --> RC
  RC --> SLOT
  RC -->|importa| BUNDLE
  BUNDLE --> LIFECYCLES
  LIFECYCLES -->|mount en| SLOT
  LIFECYCLES --> APP
  APP --> ASSETS
  LOCAL --> BUNDLE
```

## Guía de Templating (Renombrado)
1. Reemplaza el identificador base `mf-arquetipo-base` por el nuevo nombre del microfront en:
  - package.json (name, scripts)

  - angular.json (projects, defaultProject, outputPath)
  - src/index.html (title y root selector)
  - src/app/app.component.ts (selector)
  - src/main.single-spa.ts (template)
  - nginx.conf (server_name)
2. Ajusta el `deploy-url` y `base-href` en package.json para el nuevo nombre.
3. Verifica que el selector del componente raíz y el template de single-spa coincidan.


## Requisitos
- node >= 10.13
- typescript >= 4

## Despliegue local como aplicación única
- ejecutar `npm start`
- abrir navegador web en url `http://localhost:4200/#/`

Cuando se despliega como aplicación única (o *standalone*) se ejecuta el archivo `main.ts`. En este modo no hay dependencias con single-spa.

El script `npm start` soporta la recarga de los cambios en tiempo de desarrollo (*live-reload*).

Este proyecto utiliza @angular/router para definir sus rutas en el archivo `app-routing.module.ts`. Por compatibilidad con las rutas de los distintos microfronts se utiliza la estrategia de urls con `#` (HashLocationStrategy)
## Despliegue local como microfront
- ejecutar `npm run serve:single-spa`
- al final de la ejecución estará el bundle generado en `http://localhost:7446/main.js`
- configurar la aplicación en [mf-root-portal-persona](https://github.com/bch-canales/mf-root-portal-persona) y seguir sus instrucciones de despliegue

Notas prácticas del modo microfront local:

- `serve:single-spa` genera el bundle y luego lo expone de forma estática en puerto `7446`.
- Este script no es un servidor de desarrollo con hot reload.
- Para desarrollo iterativo de UI/rutas, usar preferentemente `npm start`.

Cuando se despliega como microfront se ejecuta el archivo `main.single-spa.ts`. En este archivo se especifica la configuración necesaria para que single-spa pueda montar, inicializar y desmontar la aplicación. Algunos puntos importantes de esta configuración son:

- bootstrapFunction: Función que realiza el *bootstrap* del `AppModule` (módulo principal de la aplicación angular). Debe proveer la configuracion de *customProps* con la marca banco configurada (BCH, BEC, CCH)
- template: String que contiene el html que single-spa va a renderizar cuando la aplicación esté activa (solo debería ser el componente principal)
- domElementGetter: Función que se encarga de obtener el nodo html en el cual se va a renderizar el contenido. Típicamente el `<div id="main">` que debería estar definido en la aplicación [mf-root-portal-persona](https://github.com/bch-canales/mf-root-portal-persona)
- NgZone: referencia a NgZone de @angular/core. Para que single-spa interopere con angular
- Router: referencia a Router de @angular/router. Solo se debería agregar si la aplicación utiliza router de angular
- NavigationStart: referencia a NavigationStart de @angular/router. Solo se debería agregar si la aplicación utiliza router de angular
- AnimationEngine: referencia a ɵAnimationEngine de @angular/animations/browser. Necesario para operar correctamente con aplicaciones que utilicen BrowserAnimationsModule

Además, en ejecución local directa del bundle (`localhost:7446`) existe fallback de bootstrap standalone para facilitar validación sin root-config de single-spa.

## Comandos disponibles
- `npm start`
- `npm run serve:single-spa`
- `npm run build`
- `npm run test`
- `npm run test:coverage`
- `npm run lint`
- `npm run lint:check`
- `npm run lint:styles`
- `npm run format:test`
- `npm run format:write`
- `npm run format`
- `npm run check:circular`
- `npm run analyze`
- `npm run validate`
- `npm run validate:full`

## Pruebas unitarias y lint

Están definidos scripts para validación y para autofix, ambos se ejecutan sobre el proyecto definido en `package.json`.

Validación (sin modificar archivos):
- `npm run lint:check`
- `npm run format:test`
- `npm run check:circular`
- `npm run validate`

Validación completa (incluye deuda histórica de estilos):
- `npm run validate:full`
- `npm run lint:styles`

Autofix local:
- `npm run lint -- --fix`
- `npm run format:write`

### Reglas validadas por lint

El script `npm run lint:check` ejecuta ESLint con reglas de Angular, TypeScript y arquitectura por capas definidas en `.eslintrc.json`.

Validaciones principales:
- Tipado estricto: `@typescript-eslint/no-explicit-any` (prohíbe `any` explícito).
- Dependencias cíclicas: `import/no-cycle`.
- Complejidad de funciones: `complexity` máximo 15.
- Tamaño de función: `max-lines-per-function` máximo 120 líneas.
- Restricción de imports relativos profundos: `no-restricted-imports`.
- Convención de selectores Angular:
  - Componentes: prefijo `fenix`, estilo `kebab-case`.
  - Directivas: prefijo `fenix`, estilo `camelCase`.
- Reglas de arquitectura (`eslint-plugin-boundaries`) para `src/app/**`:
  - `core` solo puede depender de `core` y `shared`.
  - `shared` solo puede depender de `shared`.
  - `feature` puede depender de `feature`, `shared` y `core`.
  - `app` puede depender de `app`, `core` y `shared`.
  - Se prohíben elementos desconocidos con `boundaries/no-unknown`.

Notas:
- Los archivos `*.spec.ts` están excluidos de estas validaciones arquitectónicas.
- El lint no modifica código si se ejecuta con `lint:check`.

### Diagrama visual de boundaries (ESLint)

```mermaid
flowchart LR
  CORE[core\nsrc/app/core/**]
  SHARED[shared\nsrc/app/shared/**]
  FEATURE[feature\nsrc/app/feature-base/**]
  APP[app\nsrc/app/*.ts]
  UNKNOWN[unknown / no declarado]

  CORE --> CORE
  CORE --> SHARED

  SHARED --> SHARED

  FEATURE --> FEATURE
  FEATURE --> SHARED
  FEATURE --> CORE

  APP --> APP
  APP --> CORE
  APP --> SHARED

  CORE -. bloqueado .-> FEATURE
  SHARED -. bloqueado .-> CORE
  SHARED -. bloqueado .-> FEATURE
  APP -. bloqueado .-> FEATURE

  CORE -. no-unknown .-> UNKNOWN
  SHARED -. no-unknown .-> UNKNOWN
  FEATURE -. no-unknown .-> UNKNOWN
  APP -. no-unknown .-> UNKNOWN
```

Referencia:
- Regla base: `default: disallow` en `boundaries/element-types`.
- Validación extra: `boundaries/no-unknown` evita imports fuera de elementos declarados.

#### ¿Qué significa "bloqueado" vs "no-unknown"?

- Bloqueado:
  - El origen y el destino sí están declarados como elementos (`app`, `core`, `shared`, `feature`), pero esa combinación no está permitida por la matriz de reglas.
  - Ejemplo: un archivo en `src/app/shared/**` importando desde `src/app/core/**` queda bloqueado, porque `shared` solo puede depender de `shared`.

- no-unknown:
  - El import apunta a algo que no calza con ningún elemento definido en `boundaries/elements`.
  - Ejemplo: un archivo en `src/app/feature-base/**` importando desde `src/utils/helpers.ts` dispara `no-unknown`, porque `src/utils/**` no está mapeado como `app`, `core`, `shared` ni `feature`.

Ejemplos rápidos:
- Permitido: `feature` -> `core`.
- Permitido: `app` -> `shared`.
- Bloqueado: `app` -> `feature`.
- Bloqueado: `core` -> `feature`.
- no-unknown: cualquier capa (`app/core/shared/feature`) -> ruta fuera de los patrones declarados.

La configuración de cobertura de tests está dada por el archivo `karma.conf.js`:

    coverageReporter: {
      dir: require('path').join(__dirname, './reports'),
      reporters: [
        { type: 'html', subdir: 'coverage' },
        { type: 'lcov', subdir: 'coverage' }
      ],
      fixWebpackSourcePaths: true,
      thresholds: {
        statements: 80,
        lines: 80,
        branches: 80,
        functions: 80
      }
    },

Y por el flag `codeCoverage` en angular.json:

    "test": {
      "builder": "@angular-devkit/build-angular:karma",
      "options": {
        ...
        "codeCoverage": true
      }
    },

## Sonar

El script `sonar.js` tiene la configuración necesaria para subir los reportes a sonarqube. Y en el archivo `karma.conf.js` está la configuración para generar el reporte de tests unitarios:

    sonarQubeUnitReporter: {
      sonarQubeVersion: 'LATEST',
      outputFile: './reports/ut_report.xml',
      overrideTestDescription: true,
      testPaths: ['./'],
      testFilePattern: '.spec.ts',
      useBrowserName: false
    },
## Integración con Jenkins

Jenkins ejecuta las siguientes tareas para construir la aplicación de forma previa al despliegue:
- npm install
- npm run test
- npm run validate
- npm run sonar
- npm run build

Estos scripts (y sus versiones post) no deberían ser modificados para no entrar en conflicto con los jobs del pipeline. En particular, lint debe validar sin modificar el código fuente.

Además, el repositorio incorpora hook de `pre-push` para ejecutar `npm run validate` y `npm run test:coverage` antes de subir cambios.

## Presupuestos y análisis de bundle

Los budgets de producción se configuraron para controlar el tamaño en microfrontends:
- `initial`: warning 500kb, error 1mb
- `anyComponentStyle`: warning 2kb, error 4kb

Cuando sea necesario investigar crecimiento de bundle, ejecutar:
- `npm run analyze`
