# Guía de Calidad de Código para Angular 11 (NgModules)

## 1. Configuración de ESLint

En Angular 11, la transición a ESLint se realiza mediante la colección oficial `@angular-eslint`.

### Instalación
Para agregar ESLint a un proyecto Angular 11 existente:
```bash
ng add @angular-eslint/schematics
```
*(Si el proyecto aún tiene TSLint, este comando te guiará para migrar la configuración).*

### Configuración Base Recomendada (`.eslintrc.json`)
El libro recomienda usar el preset `@angular-eslint/recommended`. Para un entorno empresarial, es ideal combinarlo con reglas estrictas de TypeScript y la integración con Prettier:

```json
{
  "root": true,
  "ignorePatterns": ["projects/**/*"],
  "overrides": [
    {
      "files": ["*.ts"],
      "parserOptions": {
        "project": ["tsconfig.json"],
        "createDefaultProgram": true
      },
      "extends": [
        "plugin:@angular-eslint/recommended",
        "plugin:@angular-eslint/template/process-inline-templates",
        "plugin:prettier/recommended"
      ],
      "rules": {
        // Reglas de Arquitectura y Estilo Angular
        "@angular-eslint/directive-selector": [
          "error",
          { "type": "attribute", "prefix": "app", "style": "camelCase" }
        ],
        "@angular-eslint/component-selector": [
          "error",
          { "type": "element", "prefix": "app", "style": "kebab-case" }
        ],
        "@angular-eslint/no-empty-lifecycle-method": "error",
        "@angular-eslint/no-conflicting-lifecycle": "error",
        "@angular-eslint/no-output-native": "error",
        
        // Reglas estrictas de TypeScript para Enterprise
        "@typescript-eslint/no-explicit-any": "warn",
        "@typescript-eslint/explicit-function-return-type": "error",
        "@typescript-eslint/no-unused-vars": "error",
        "@typescript-eslint/explicit-member-accessibility": [
          "error",
          { "accessibility": "no-public" }
        ]
      }
    },
    {
      "files": ["*.html"],
      "extends": [
        "plugin:@angular-eslint/template/recommended"
      ],
      "rules": {}
    }
  ]
}
```

## 2. Configuración de Prettier

Prettier es fundamental para evitar debates sobre el formato del código en los Pull Requests.

### Instalación
```bash
npm install -D prettier eslint-config-prettier eslint-plugin-prettier
```

### Archivo de Configuración (`.prettierrc`)
El libro hace una mención especial a la propiedad `htmlWhitespaceSensitivity` para evitar que los templates de Angular se formateen de manera ilegible.

```json
{
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "bracketSpacing": true,
  "arrowParens": "always",
  "trailingComma": "es5",
  "htmlWhitespaceSensitivity": "ignore"
}
```

### Scripts de NPM para Automatización
Agrega estos scripts a tu `package.json` para facilitar la validación en integración continua (CI) y el formateo local:

```json
"scripts": {
  "lint": "ng lint",
  "format:test": "prettier \"src/**/*.{ts,html,md,scss,json}\" --list-different",
  "format:write": "prettier \"src/**/*.{ts,html,md,scss,json}\" --write"
}
```

## 3. Control de Tamaño del Bundle (Budgets)

Una regla estricta de arquitectura empresarial es no degradar el rendimiento al agregar nuevas dependencias. Angular CLI permite configurar "Budgets" (presupuestos) en el archivo `angular.json`.

En la sección `architect.build.configurations.production.budgets`:

```json
"budgets": [
  {
    "type": "initial",
    "maximumWarning": "500kb",
    "maximumError": "1mb"
  },
  {
    "type": "anyComponentStyle",
    "maximumWarning": "2kb",
    "maximumError": "4kb"
  }
]
```

### Análisis de Dependencias
Si el bundle excede el límite, el libro recomienda usar `source-map-explorer` para visualizar qué está ocupando espacio.

1. Instalar la herramienta:
   ```bash
   npm install -D source-map-explorer
   ```
2. Agregar el script al `package.json`:
   ```json
   "analyze": "ng build --prod --source-map && source-map-explorer dist/**/*.js"
   ```

## 4. Integración con NgRx (Opcional)
Si tu proyecto Angular 11 utiliza NgRx para el manejo de estado, el libro recomienda agregar las reglas específicas de NgRx a ESLint para asegurar buenas prácticas en reducers y effects:

```bash
npm install -D @ngrx/eslint-plugin
```
Y agregarlo al array `extends` en tu `.eslintrc.json`:
```json
"extends": [
  "plugin:@ngrx/recommended"
]
```