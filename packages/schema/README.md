# @conexys/form-builder-schema

Tipos, validación, normalización y migraciones del JSON de definición de `@conexys/form-builder`.

- Sin dependencias de DOM ni de React.
- Esquemas Zod y tipos TypeScript inferidos.
- Errores de validación legibles con ruta (`fields[2].values[0].label`).
- Adaptador para formularios en formato de componentes (`component: 'inputtext'`, `items`, …).

## Uso

```ts
import {
  parseDefinition,
  safeParseDefinition,
  fromComponentForm,
  toComponentForm,
  DefinitionError,
} from '@conexys/form-builder-schema'

const definition = parseDefinition(json) // envelope, array plano, JSON en texto o formato de componentes

const result = safeParseDefinition(json)
if (!result.success) {
  for (const issue of result.error.issues) console.error(issue.path, issue.message)
}

const migrated = fromComponentForm(legacyJson)
const legacyAgain = toComponentForm(definition)
```

## Documentación

Ver [docs](../../docs/api.md) y [ADR-001](../../docs/adr/001-arquitectura-y-api-publica.md).
