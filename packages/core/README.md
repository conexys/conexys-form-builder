# @conexys/form-builder-core

Motor sin framework de `@conexys/form-builder`: store inmutable, comandos, historial undo/redo, serialización, valores por defecto, i18n y eventos.

- Sin React y sin manipulación del DOM.
- Utilizable desde Node o desde cualquier framework.
- Base de `@conexys/form-builder`.

## Uso

```ts
import { createFormStore, serializeDefinition, getFormData } from '@conexys/form-builder-core'

const store = createFormStore([{ type: 'text', name: 'email', subtype: 'email' }])

store.subscribe((state, event) => {
  console.log(event?.type, state.definition.fields.length)
})

store.updateField('email', { required: true }, { mergeKey: 'email:required' })
store.moveField('email', 0)
store.undo()

const json = serializeDefinition(store.getState().definition, { pretty: true })
const values = getFormData(store.getState().definition)
```

## API principal

- `createFormStore(initial?, { historyLimit? })` → `getState`, `subscribe`, `addField`, `removeField`, `moveField`, `duplicateField`, `updateField`, `reorderFields`, `setFields`, `clearFields`, `selectField`, `undo`, `redo`, `canUndo`, `canRedo`, `destroy`.
- Comandos puros: `addField`, `removeField`, `moveField`, `updateField`, `reorderFields`, `clearFields`.
- `serializeDefinition`, `serializeComponentForm`, `getFormData`.
- `createI18n` (diccionarios `es`/`en`).
- `createEventBus`.

## Documentación

Ver [docs](../../docs/api.md) y [ADR-001](../../docs/adr/001-arquitectura-y-api-publica.md).
