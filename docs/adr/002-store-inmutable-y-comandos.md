# ADR-002 — Store inmutable, comandos puros e historial

- **Estado:** aceptada
- **Fecha:** 2026-12-30
- **Contexto:** F1 (`core`) y su uso desde el editor (F3)

## Contexto

El editor necesita un modelo de estado predecible, undo/redo, validación constante y la posibilidad de usarse sin React (`core` desde Node). La referencia mezclaba estado con el DOM y no tenía historial.

## Decisiones

1. **Estado inmutable**: cada comando produce una nueva `FormDefinition`; `FormDefinition` es la única fuente de verdad del formulario. `FormBuilderState` añade `selectedId`, `canUndo`, `canRedo`.
2. **Comandos puros** (`addField`, `removeField`, `moveField`, `updateField`, `reorderFields`, `clearFields`) exportados aparte del store, para poder transformar definiciones sin estado.
3. **Store con suscripción**: `createFormStore(initial?, { historyLimit? })` expone métodos y `subscribe((state, event) => …)`. Cada mutación emite su evento y termina con `form:change`.
4. **Historial**: snapshots de `definition` (no de selección) con límite configurable (por defecto 100). `historyLimit: 0` desactiva undo/redo.
5. **Agrupación de cambios**: `updateField(id, patch, { mergeKey })` agrupa cambios consecutivos con la misma clave (p. ej. teclear en un input) en una sola entrada de historial sin depender del tiempo.
6. **Validación en el borde**: cada alta/edición se valida con `parseField` de `schema`; un parche inválido lanza `DefinitionError` y no modifica el estado. Los ids duplicados lanzan `FormStoreError`.
7. **`reset(definition)`**: reemplaza la definición, limpia historial y selección y emite `form:change`. Lo usa el modo controlado de `<FormBuilder />` para sincronizar `value` externo sin reemitir `onChange`.

## Consecuencias

- Los tests del motor son deterministas y sin DOM.
- Undo/redo es exacto y barato para formularios de tamaño normal.
- La agrupación por `mergeKey` es explícita (no hay heurística temporal).
- `reset` sacrifica el historial anterior por diseño; las plantillas y la sincronización externa se comportan como una carga de documento nuevo.
