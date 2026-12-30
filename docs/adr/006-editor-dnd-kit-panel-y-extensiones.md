# ADR-006 — Editor: dnd-kit, panel de propiedades y extensiones

- **Estado:** aceptada
- **Fecha:** 2026-12-30
- **Contexto:** F3–F5 (`react`)

## Contexto

El editor visual debe funcionar sin jQuery, ser accesible, controlado por React y coherente con el store de `core`. Además debe permitir editar atributos de la aplicación (`permission`, etc.) y extenderse por tipo de campo.

## Decisiones

1. **Drag & drop con `@dnd-kit`** (`core`, `sortable`, `utilities`):
   - paleta: `useDraggable` por control (clic añade al final; arrastrar suelta en el lienzo o sobre un campo para insertar antes);
   - lienzo: `useDroppable` en el contenedor + `SortableContext` con `useSortable` por tarjeta;
   - sensores pointer (distancia 5 px) y keyboard (`sortableKeyboardCoordinates`);
   - detección de colisiones propia: `pointerWithin` prefiriendo campos sobre el contenedor y fallback `closestCenter`;
   - `resolveDrop` es una función pura testeada que traduce el fin del arrastre a `add`/`move` (incluido `controlType`).
2. **Estado**: el editor usa `createFormStore` + `useSyncExternalStore`. Modo controlado sincroniza `value` externo con `store.reset` bajo un flag de supresión para no reemitir `onChange`. Modo no controlado parte de `defaultValue`.
3. **Panel de propiedades**: inputs de texto/número con borrador local y commit en `blur`/Enter (evita estados inválidos intermedios y remonta con `key` para reflejar undo); `OptionsEditor` para `values`; flags y límites por tipo; `controlConfig` como JSON validado; `UserAttrsEditor` generado desde `typeUserAttrs`; `AttrsEditor` genérico ocultando las claves declaradas.
4. **`typeUserAttrs` / `typeUserEvents`**: atributos de usuario en `attrs` con defaults al añadir; eventos por `'*'`, tipo y `tipo.subtipo` (`onAdd`, `onClone`, `onRemove`, `onChange`), ejecutados con aislamiento de errores.
5. **Plantillas**: `FormTemplate[]` en la toolbar; cargan con `store.reset` (documento nuevo, historial limpio) y vuelven a la vista de edición.
6. **Vistas**: edición (3 zonas), vista previa con anchos Escritorio/Tablet(768)/Móvil(390) usando el mismo `<FormRender />`, y modo render sin chrome.
7. **Accesibilidad y RTL**: botón de selección por tarjeta con `aria-pressed` y nombre «Tipo: Etiqueta»; asa keyboard; foco visible; `dir` en ambos componentes; CSS con propiedades lógicas en los puntos direccionales.
8. **Atajos**: undo/redo, `Ctrl/Cmd+S` guardar, `Ctrl/Cmd+D` duplicar, `Escape` cerrar panel, `Delete` eliminar; ignorados al escribir en inputs/textarea/select y con `readOnly`.

## Consecuencias

- La lógica de arrastre/orden se prueba sin simular el DOM (función pura) y la UI en jsdom; el arrastre real se cubre con Playwright en F6.
- El panel no valida mientras se escribe (sin errores parpadeantes) y undo refleja siempre valores reales.
- El editor no conoce React de `core`; toda la interacción se traduce a comandos del store.
