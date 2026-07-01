# Reglas de Arquitectura Empresarial para Angular (NgModules)

## 1. Reglas de Validación de Arquitectura
- **Modularidad**: La arquitectura debe permitir extender y evolucionar las funcionalidades sin romper las existentes.
- **Escalabilidad de la Arquitectura**: La arquitectura de la aplicación debe escalar a una cantidad arbitraria de funcionalidades y equipos sin degradar el rendimiento para el usuario final ni la velocidad de entrega en el desarrollo.
- **Arquitectura Fractal**: Los patrones de arquitectura deben ser repetibles en piezas de lógica cada vez más pequeñas. Las funcionalidades (features) pueden tener una cantidad arbitraria de sub-funcionalidades anidadas y niveles de anidamiento que sigan exactamente los mismos patrones.
- **Aislamiento (Isolation)**: Cada funcionalidad de carga perezosa (lazy feature) debe estar completamente aislada de las demás.
  - Está prohibido importar un servicio o componente de una lazy feature a otra, ya que causará errores en tiempo de ejecución o problemas en el empaquetado (bundle).
  - Esto garantiza un **impacto local**: los cambios realizados en la implementación de una funcionalidad específica no tendrán impacto en ninguna otra funcionalidad de la aplicación.

## 2. Herramientas para Calidad de Código y Experiencia del Desarrollador (DX)
- **Prettier**: Utilizado como un formateador de código estricto para asegurar un código perfecta y consistentemente formateado. Debe configurarse mediante un archivo `.prettierrc` y automatizarse usando scripts de npm (ej. `format:test` y `format:write`).
- **ESLint**: Integrado usando la colección `@angular-eslint/schematics`. El preset `@angular-eslint/recommended` sirve como punto de partida estándar para las reglas de linting.
- **Límites de Tamaño del Bundle (Bundle Size Limits)**: Configurados a través de presupuestos (budgets) de tamaño en el archivo `angular.json`. Estos actúan como pruebas unitarias para el proceso de compilación, previniendo aumentos accidentales en el tamaño del bundle al agregar nuevas dependencias.
- **Análisis del Bundle**: Usar `source-map-explorer` para analizar los tamaños de los bundles en detalle e identificar qué dependencias son responsables de los aumentos de tamaño.

## 3. Directrices para las Partes Eager (Carga Temprana) vs Lazy (Carga Perezosa)
- **Parte Eager (`AppModule` & `CoreModule`)**:
  - Contiene el `AppModule` raíz, `AppComponent` y `AppRoutingModule`.
  - **`CoreModule`**: Aloja el layout principal (header, footer, navegación), la infraestructura central (interceptores, guards, manejadores de errores) y el estado eager/compartido.
  - *Regla*: No usar el array `providers` del `CoreModule` para proveer servicios singleton a nivel de toda la aplicación.
- **Parte Lazy (Lazy Features)**:
  - Implementa la funcionalidad real de negocio/usuario.
  - Se carga dinámicamente vía `loadChildren` y sentencias nativas `import()`.
  - Cada lazy feature es un módulo separado con su propio módulo de enrutamiento, permitiendo sub-rutas anidadas y aislamiento completo.
- **`SharedModule`**:
  - Contiene componentes, directivas y pipes reutilizables (declarables) usados por las lazy features.
  - *Regla*: **Nunca** importar el `SharedModule` en el `CoreModule` o `AppModule`. Hacerlo incluiría todos los declarables compartidos en el bundle principal de carga temprana, degradando significativamente el rendimiento de inicio y el tiempo de compilación.

## 4. Reglas para Compartir Declarables e Inyectables

### Declarables (Componentes, Directivas, Pipes)
- **Estrategia del SharedModule**:
  - *Enfoque Recomendado*: Usar **Múltiples SharedModules enfocados** (ej. un `SharedModule` base, `SharedFormsModule`, `SharedChartsModule`). Esto minimiza los tamaños de los bundles de las lazy features mientras mantiene una experiencia de desarrollador (DX) razonable al evitar listas de importación masivas.
  - Los declarables pesados (como tablas de datos complejas o gráficos) usados por solo unas pocas funcionalidades deben ser importados directamente por esas lazy features específicas, no por el `SharedModule` base.
- **Compartir entre partes Eager y Lazy**:
  - Intentar siempre minimizar la cantidad de declarables únicos usados en la parte eager de la aplicación.
  - Si es necesario compartir, crear un `SharedEagerModule` importado por el `CoreModule` y re-exportado por el `SharedModule`, o implementarlos como SCAMs (Single Component Angular Modules) / Standalone Components para ser importados individualmente donde se necesiten.

### Inyectables (Servicios, Guards, Interceptores)
- **Singletons a nivel de Aplicación**: Registrar usando `@Injectable({ providedIn: 'root' })` en lugar del array `providers` del `CoreModule`. Almacenar estos archivos de servicio en la carpeta `core/<feature-name>/`.
- **Alcance de Lazy Feature (Scoped)**: Registrar en el array `providers: []` del módulo de carga perezosa específico.
- **Advertencia de Múltiples Instancias**: Proveer el mismo inyectable en múltiples inyectores de carga perezosa, o en ambas jerarquías (lazy y eager), resultará en múltiples instancias de ese inyectable.
- **Método de Inyección**: Preferir la función moderna `inject()` sobre la inyección de dependencias basada en constructores. Proporciona seguridad de tipos completa y mejor compatibilidad con los estándares modernos de JavaScript (evitando la necesidad de configurar `"useDefineForClassFields": false` en `tsconfig.json`).