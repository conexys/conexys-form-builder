# ADR-004 — Compatibilidad con el formato `component` de aplicaciones existentes

- **Estado:** aceptada
- **Fecha:** 2026-12-30
- **Contexto:** F1 y petición de Braulio: su backend guarda formularios como array de componentes (`inputtext`, `inputpassword`, `inputckeditor`, `select` con `items[{ item, textitem }]`, `permission`, `check`, `style`, `url`, …) y quiere editarlos con este proyecto.

## Contexto

El JSON canónico del paquete es `{ version, fields }`, con un modelo tipado y validado. El backend de la aplicación usa otro formato, con componentes propios y metadatos que no pertenecen al modelo del form builder. Reescribir el backend o perder metadatos no es aceptable.

## Decisiones

1. **Envelope canónico** `{ version: 1, fields: FormField[], meta? }` como único JSON que valida el esquema.
2. **Detección automática al importar**: `parseDefinition` acepta un array de objetos con `component` y lo convierte; `fromComponentForm` hace la conversión explícita.
3. **Adaptador de entrada**:
   - `inputtext` → `text` (o `number` si `validatetype === 'number'`) con `subtype` tomado de `validatetype`.
   - `inputpassword` → `text` + `subtype: 'password'`.
   - `inputckeditor` → `textarea` + `attrs.editor = 'ckeditor'`.
   - `select` → `select` con `values` desde `items` (`item`→`value`, `textitem`→`label`).
   - Componentes desconocidos → `custom` con `controlConfig.component`.
   - `permission`, `check`, `style`, `url`, `itemKey`, `textitemKey`, `showPasswordToggle`, `component` y el `type` original (`legacyType`) se preservan en `attrs`.
4. **Labels con clave**: si el label parece una clave i18n (`login.email`), se guarda también `labelKey` y se puede traducir con `messages`.
5. **Adaptador de salida**: `toComponentForm` / `serializeComponentForm` reconstruyen el formato de componentes (`component`, `type`, `name`, `label`, `required`, `minlength`/`maxlength`, `validatetype`, `autocomplete`, `items: [{ item, textitem }]`) y reexpanden `attrs` en el nivel superior.
6. **Valores de la app fuera del modelo**: no se añaden como propiedades de primera clase; viven en `attrs`, que es editable en el panel (manual o con `typeUserAttrs`).
7. **Campos unknowns**: el componente desconocido se mantiene renderizable mediante `controlConfig.component` y el marcador si no hay plugin registrado.

## Consecuencias

- Los formularios actuales se importan, editan y exportan sin perder la información que su backend necesita.
- El adaptador es aproximado por diseño: si el backend añade componentes o atributos nuevos, solo hay que ampliar el mapeo en `schema`.
- La decisión sobre `user_type` (usar los `items` estáticos) queda reflejada en `examples/registro.json`; `url` se conserva en `attrs`.
