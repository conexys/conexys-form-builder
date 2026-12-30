# @conexys/form-builder

Editor visual de formularios con drag & drop y renderer para React. TypeScript estricto, sin jQuery, con definición JSON validada, eventos, plugins, i18n y temas.

> **Estado:** F2 completada — `schema` y `core` (F1) más `<FormRender />`, `useFormRender`, validación, temas y estilos CSS con variables. El editor `<FormBuilder />` llega en F3. Ver [estado por fases](./docs/README.md#estado-de-la-documentación) y [documentación](./docs/README.md).

## Paquetes

| Paquete                                             | Descripción                                                                    |
| --------------------------------------------------- | ------------------------------------------------------------------------------ |
| [`@conexys/form-builder`](./packages/react)         | Paquete público: `<FormBuilder>`, `<FormRender>`, hooks y estilos              |
| [`@conexys/form-builder-core`](./packages/core)     | Motor sin framework: store, comandos, historial, serialización, i18n y eventos |
| [`@conexys/form-builder-schema`](./packages/schema) | Tipos, esquemas de validación, valores por defecto y migraciones del JSON      |

## Uso rápido

```tsx
import { FormRender, parseDefinition } from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'

const definition = parseDefinition([
  { type: 'text', name: 'email', subtype: 'email', label: 'Email', required: true },
])

<FormRender
  definition={definition}
  theme="conexys"
  submitLabel="Enviar"
  onSubmit={(values) => console.log(values)}
/>
```

Más en la [guía de primeros pasos](./docs/getting-started.md).

## Desarrollo

Requisitos: Node ≥ 20 y pnpm ≥ 10.

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm dev        # playground en apps/demo
```

## Estructura del repositorio

```
packages/schema   @conexys/form-builder-schema
packages/core     @conexys/form-builder-core
packages/react    @conexys/form-builder
apps/demo         playground Vite
docs/             guía de usuario, documentación técnica y ADRs
```

## Documentación

- [Guía de usuario](./docs/README.md#guía-de-usuario)
- [Documentación técnica](./docs/README.md#documentación-técnica)
- [Decisiones de arquitectura (ADR)](./docs/adr/001-arquitectura-y-api-publica.md)

## Licencia

MIT
