# @conexys/form-builder-core

Motor sin framework de `@conexys/form-builder`: store inmutable, comandos, historial undo/redo, serialización, i18n y eventos.

- Sin React y sin manipulación del DOM.
- Utilizable desde Node o desde cualquier framework.
- Base de `@conexys/form-builder`.

> F0: solo reexporta la versión del esquema. El store y los comandos llegan en F1.

## Uso

```ts
import { CORE_PACKAGE, DEFINITION_VERSION } from '@conexys/form-builder-core'
```

## Documentación

Ver [docs/](../../docs/README.md) y [ADR-001](../../docs/adr/001-arquitectura-y-api-publica.md).
