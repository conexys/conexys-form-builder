# @conexys/form-builder

[![npm version](https://img.shields.io/npm/v/@conexys%2Fform-builder.svg)](https://www.npmjs.com/package/@conexys/form-builder)
[![CI](https://github.com/conexys/conexys-form-builder/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/conexys/conexys-form-builder/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

Editor visual de formularios con drag & drop y renderer para React. TypeScript estricto, sin jQuery, con definición JSON validada, eventos, plugins, i18n y temas.

> **Estado:** F6 completada — paquete funcional con editor, renderer, extensibilidad, documentación completa, demo por secciones y e2e con Playwright. Queda F7 (CI de publicación y publicar `0.1.0` en npm con OK explícito).

## Características

- **Editor visual** `<FormBuilder />`: paleta de 15 tipos, drag & drop (dnd-kit), panel de propiedades completo (subtipos, opciones, límites, `attrs`, `controlConfig`), duplicar/eliminar, undo/redo, vista previa responsive, modo render, plantillas, atajos y RTL.
- **Renderer** `<FormRender />`: controlado o no controlado, validación accesible, errores externos, temas con variables `--cfb-*`, layouts y `dir`.
- **Modelo JSON versionado** `{ version: 1, fields }` con Zod, normalización, errores legibles y migraciones (`@conexys/form-builder-schema`).
- **Motor sin framework** `@conexys/form-builder-core`: store inmutable, comandos, historial undo/redo, serialización, `getFormData`, i18n es/en y eventos.
- **Extensibilidad**: `registerControl`, `controlPlugin`, `controlConfig` por tipo, `typeUserAttrs`, `typeUserEvents` y adaptador ida y vuelta con el formato `component` de aplicaciones existentes.
- **Accesibilidad**: labels reales, `aria-*`, foco visible, teclado y `prefers-reduced-motion`.

## Paquetes

| Paquete                                             | Descripción                                                                    |
| --------------------------------------------------- | ------------------------------------------------------------------------------ |
| [`@conexys/form-builder`](./packages/react)         | Paquete público: `<FormBuilder>`, `<FormRender>`, hooks y estilos              |
| [`@conexys/form-builder-core`](./packages/core)     | Motor sin framework: store, comandos, historial, serialización, i18n y eventos |
| [`@conexys/form-builder-schema`](./packages/schema) | Tipos, esquemas de validación, valores por defecto, migraciones y adaptadores  |

## Instalación

```bash
npm i @conexys/form-builder react react-dom
# o
pnpm add @conexys/form-builder react react-dom
```

Requiere React ≥ 18.

## Ejemplo mínimo

```tsx
import { FormRender, parseDefinition } from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'

const definition = parseDefinition([
  { type: 'text', name: 'email', subtype: 'email', label: 'Email', required: true },
  { type: 'checkbox', name: 'acepto', label: 'Acepto los términos', required: true },
])

export function Contacto() {
  return (
    <FormRender
      definition={definition}
      theme="conexys"
      submitLabel="Enviar"
      onSubmit={(values) => console.log(values)}
    />
  )
}
```

## Editor visual

```tsx
import { useState } from 'react'
import { FormBuilder, parseDefinition, type FormDefinition } from '@conexys/form-builder'

export function MiEditor() {
  const [definition, setDefinition] = useState<FormDefinition>(() => parseDefinition([]))
  return <FormBuilder value={definition} onChange={setDefinition} theme="conexys" />
}
```

## Desarrollo

Requisitos: Node ≥ 20 y pnpm ≥ 10.

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm e2e        # build + Playwright sobre apps/demo
pnpm dev        # playground en apps/demo
```

## Estructura del repositorio

```
packages/schema   @conexys/form-builder-schema
packages/core     @conexys/form-builder-core
packages/react    @conexys/form-builder
apps/demo         demo Vite con secciones (básico, editor, render, plugins, plantillas) + e2e Playwright
docs/             guía de usuario, documentación técnica, recetas y ADRs
examples/         definiciones JSON de ejemplo
```

## Documentación

- [Guía de usuario](./docs/README.md#guía-de-usuario): primeros pasos, controles, controles personalizados, plugins, i18n, temas, editor, personalización, recetas y migración.
- [Documentación técnica](./docs/README.md#documentación-técnica): arquitectura, API pública y ADRs (001–006).
- [Primeros pasos](./docs/getting-started.md) · [API](./docs/api.md) · [Editor](./docs/editor.md) · [Plugins](./docs/plugins.md) · [Recetas](./docs/recipes.md).
- [Ejecutar la demo](./docs/demo.md) (local y desde otro ordenador de la red).

## Licencia

MIT
