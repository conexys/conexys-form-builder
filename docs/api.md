# API pública

> **Estado:** `schema` y `core` implementados en F1 (con tests). Los componentes React (`<FormBuilder>`, `<FormRender>`) se implementan en F2–F3; su diseño está aprobado en el ADR-001 y se marca como _previsto_.

## Paquetes

| Paquete                        | Estado   | Uso                                                                                 |
| ------------------------------ | -------- | ----------------------------------------------------------------------------------- |
| `@conexys/form-builder-schema` | ✅ F1    | Tipos, validación, normalización, migraciones y adaptador de formato de componentes |
| `@conexys/form-builder-core`   | ✅ F1    | Store, comandos, historial, serialización, valores por defecto, i18n y eventos      |
| `@conexys/form-builder`        | ⏳ F2–F5 | Componentes React, hooks y estilos                                                  |

## `@conexys/form-builder-schema`

```ts
import {
  parseDefinition,
  parseField,
  safeParseDefinition,
  DefinitionError,
  migrateDefinition,
  isComponentForm,
  fromComponentForm,
  DEFINITION_VERSION,
} from '@conexys/form-builder-schema'
```

### `parseDefinition(input)`

Acepta:

- envelope canónico `{ version: 1, fields: [...] }`
- array plano de campos `[{ type: 'text', name: 'email' }]`
- JSON en texto
- array en formato de componentes de app (`component: 'inputtext'`, `items: [...]`) — ver [migración](./migrar-formularios-existentes.md)

Normaliza y valida. Devuelve una `FormDefinition` con:

- `version: 1`
- `fields`: campos con `id` y `name` garantizados (si faltan se derivan del otro o de la posición; los ids repetidos se desduplican con sufijo `-2`, `-3`…)
- defaults por tipo: `text.subtype = 'text'`, `date.subtype = 'date'`, `number.subtype = 'number'`, `header.subtype = 'h2'`, `paragraph.subtype = 'p'`, `button.subtype = 'button'`, `values = []` en tipos con opciones, `checkbox.checked = false`
- opciones normalizadas: `'A'` → `{ label: 'A', value: 'A' }`; números convertidos a texto; `label`/`value` se completan entre sí

Lanza `DefinitionError` con `issues: { path, message, code }[]` y rutas legibles (`fields[2].values[0].label`).

```ts
try {
  parseDefinition(json)
} catch (error) {
  if (error instanceof DefinitionError) {
    for (const issue of error.issues) console.error(issue.path, issue.message)
  }
}
```

### `safeParseDefinition(input)`

Igual que `parseDefinition`, pero devuelve `{ success: true, data }` o `{ success: false, error }`.

### `parseField(input, index?)`

Normaliza y valida un único campo. Útil para parches y altas incrementales.

### `migrateDefinition(raw)`

Aplica migraciones de versión hasta la actual. v0 → v1 (sella versión). Una versión futura o sin migración lanza `DefinitionError` (`unsupported_version` / `missing_migration`).

### Formatos de componentes

```ts
isComponentForm(input) // detecta el formato de app (array con component)
fromComponentForm(input, { messages? }) // convierte y valida
```

El adaptador preserva la información específica de la app en `attrs` (`permission`, `check`, `style`, `url`, `itemKey`, `textitemKey`, `showPasswordToggle`, …) y mapea:

| Componente de origen                     | Modelo canónico                                  |
| ---------------------------------------- | ------------------------------------------------ |
| `inputtext` + `validatetype: 'email'`    | `type: 'text', subtype: 'email'`                 |
| `inputtext` + `validatetype: 'number'`   | `type: 'number'`                                 |
| `inputpassword`                          | `type: 'text', subtype: 'password'`              |
| `inputckeditor`                          | `type: 'textarea'` + `attrs.editor = 'ckeditor'` |
| `select` + `items: [{ item, textitem }]` | `type: 'select', values: [{ value, label }]`     |
| componente desconocido                   | `type: 'custom', controlConfig: { component }`   |

Si un `label` es una clave (`login.email`) se guarda también como `labelKey`; con `messages` se traduce el `label`.

### Tipos

`FormDefinition`, `FormField` (unión discriminada por `type`), `FieldType`, `FieldOption`, `TextField`, `TextareaField`, `SelectField`, `CheckboxGroupField`, `RadioGroupField`, `CheckboxField`, `DateField`, `FileField`, `NumberField`, `HiddenField`, `HeaderField`, `ParagraphField`, `ButtonField`, `AutocompleteField`, `CustomField`.

Campos comunes: `id`, `name`, `label?`, `labelKey?`, `description?`, `placeholder?`, `required?`, `disabled?`, `readOnly?`, `className?`, `style?`, `attrs?`.

## `@conexys/form-builder-core`

### Store

```ts
import { createFormStore } from '@conexys/form-builder-core'

const store = createFormStore(initialDefinition, { historyLimit: 100 })
const unsubscribe = store.subscribe((state, event) => {
  console.log(state.definition, event?.type)
})
```

Estado (`FormBuilderState`): `{ definition, selectedId, canUndo, canRedo }`.

| Método                                  | Descripción                                                                                     |
| --------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `getState()`                            | Snapshot actual                                                                                 |
| `subscribe(listener)`                   | Suscripción a cambios; devuelve `unsubscribe`                                                   |
| `addField(field, index?)`               | Añade un campo validado; devuelve el campo añadido                                              |
| `removeField(id)`                       | Elimina y devuelve el campo                                                                     |
| `moveField(id, toIndex)`                | Mueve el campo a la posición final indicada (se acota)                                          |
| `duplicateField(id, newId?)`            | Duplica justo después con id/name únicos                                                        |
| `updateField(id, patch, { mergeKey? })` | Aplica parche validado; `mergeKey` agrupa cambios consecutivos en una sola entrada de historial |
| `reorderFields(ids)`                    | Reordena según ids; los no listados se añaden al final                                          |
| `setFields(fields)`                     | Reemplaza la lista de campos                                                                    |
| `clearFields()`                         | Vacía el formulario                                                                             |
| `selectField(id \| null)`               | Cambia la selección (no afecta al historial)                                                    |
| `undo()` / `redo()`                     | Deshace / rehace; devuelven `boolean`                                                           |
| `canUndo()` / `canRedo()`               | Disponibilidad de historial                                                                     |
| `destroy()`                             | Elimina listeners                                                                               |

Errores: `FormStoreError` con `code` (`FIELD_NOT_FOUND`, `DUPLICATE_FIELD_ID`, `INVALID_ORDER`); los campos inválidos lanzan `DefinitionError`.

### Comandos puros

```ts
import {
  addField,
  removeField,
  moveField,
  updateField,
  reorderFields,
  clearFields,
  findField,
  generateUniqueId,
  generateUniqueName,
} from '@conexys/form-builder-core'
```

Mismas operaciones sin estado ni historial: reciben y devuelven `FormDefinition`.

### Serialización y valores por defecto

```ts
import { serializeDefinition, getFormData } from '@conexys/form-builder-core'

const json = serializeDefinition(definition, { pretty: true })
const data = getFormData(definition)
```

`serializeDefinition` valida y normaliza antes de serializar. `getFormData` devuelve un objeto indexado por `name`:

- texto, textarea, date, hidden, autocomplete: `value ?? ''`
- number: `value ?? ''`
- select: `value` de la opción seleccionada (`''` si ninguna); con `multiple: true`, array de valores seleccionados
- checkbox-group: array de valores seleccionados
- radio-group: valor seleccionado o `''`
- checkbox: `checked ?? false`
- file: `null`
- custom: `value` si es primitivo; si no, `''`
- header, paragraph, button: se omiten

### i18n

```ts
import { createI18n } from '@conexys/form-builder-core'

const i18n = createI18n('es', { es: { save: 'Guardar cambios' } })
i18n.t('text') // 'Texto'
i18n.t('subtype.email') // 'Correo electrónico'
i18n.t('saludo', { nombre: 'Braulio' })
i18n.setLocale('en')
```

Diccionarios base `es`/`en` con las mismas claves (`messagesEs`, `messagesEn`, `defaultMessages`). `t(key, params?, fallback?)` interpola `{param}` y cae al `fallback`, al propio key.

### Eventos

`FormBuilderEvent`:

- `field:add` `{ field, index }`
- `field:remove` `{ field }`
- `field:move` `{ field, from, to }`
- `field:update` `{ field, previous, patch }`
- `field:select` `{ id }`
- `form:change` `{ definition }`
- `form:clear`

Cada mutación emite su evento específico y termina con `form:change`. `undo`/`redo` emiten `form:change`. Bus independiente: `createEventBus<Event>()` con `on/emit/clear/size`.

## `@conexys/form-builder` (previsto, F2–F5)

### `<FormBuilder />`

Editor visual. Controlado si se pasa `value`; no controlado si solo se pasa `defaultValue`.

```tsx
<FormBuilder
  value={definition}
  defaultValue={definition}
  onChange={(next, event) => void}
  onSave={(definition, data) => void}
  options={builderOptions}
  theme="conexys"
  ref={builderRef}
/>
```

| Prop                                   | Tipo                           | Descripción                                           |
| -------------------------------------- | ------------------------------ | ----------------------------------------------------- |
| `value`                                | `FormDefinition`               | Definición controlada                                 |
| `defaultValue`                         | `FormDefinition`               | Definición inicial en modo no controlado              |
| `onChange`                             | `(definition, event) => void`  | Se dispara con cada cambio estructural o de atributos |
| `onSave`                               | `(definition, data) => void`   | Acción de guardar desde la toolbar                    |
| `onAddField`                           | `(field, index) => void`       | Campo añadido                                         |
| `onRemoveField`                        | `(field) => void`              | Campo eliminado                                       |
| `onMoveField`                          | `(field, from, to) => void`    | Campo reordenado                                      |
| `onFieldSelect`                        | `(id: string \| null) => void` | Selección de campo                                    |
| `onOpenFieldEdit` / `onCloseFieldEdit` | `(id) => void`                 | Apertura/cierre del panel de propiedades              |
| `onClear`                              | `() => void`                   | Se vació el formulario                                |
| `options`                              | `FormBuilderOptions`           | Opciones del editor (ver abajo)                       |
| `theme`                                | `string`                       | Clase de tema (`cfb-theme-<nombre>`)                  |
| `ref`                                  | `FormBuilderRef`               | API imperativa                                        |

`FormBuilderRef`: `getData()`, `setData(definition)`, `clear()`, `showData()`, `toggleFieldEdit(id)`, `closeAllFieldEdit()`, `undo()`, `redo()`, `validate()`.

`FormBuilderOptions` (v0.1): `locale`, `messages`, `controls`, `controlOrder`, `disabledControls`, `typeUserAttrs`, `typeUserEvents`, `templates`, `inputSets`, `actionButtons`, `showToolbar`, `readOnly`, `preview`, `historyLimit`, `scrollToFieldOnAdd`.

### `<FormRender />`

Renderer controlado de una definición.

```tsx
<FormRender
  definition={definition}
  values={values}
  onChange={(values, fieldName) => void}
  onSubmit={(values, event) => void}
  errors={errors}
  locale="es"
  theme="conexys"
  layout="vertical"
  disabled
/>
```

| Prop            | Tipo                           | Descripción                              |
| --------------- | ------------------------------ | ---------------------------------------- |
| `definition`    | `FormDefinition`               | Definición a pintar                      |
| `values`        | `FormValues`                   | Valores controlados                      |
| `defaultValues` | `FormValues`                   | Valores iniciales si no se pasa `values` |
| `onChange`      | `(values, fieldName) => void`  | Cambio en cualquier campo                |
| `onFieldChange` | `(name, value, field) => void` | Cambio de un campo concreto              |
| `onSubmit`      | `(values, event) => void`      | Envío válido                             |
| `errors`        | `Record<string, string>`       | Errores externos por campo               |
| `locale`        | `'es'                          | 'en'                                     | string`   | Idioma                       |
| `theme`         | `string`                       | Clase de tema                            |
| `layout`        | `'vertical'                    | 'horizontal'                             | 'inline'` | Disposición de label/control |
| `disabled`      | `boolean`                      | Deshabilita todo el formulario           |
| `readOnly`      | `boolean`                      | Solo lectura                             |

### Hooks (previsto)

- `useFormBuilder(options)` → `{ definition, actions, canUndo, canRedo, selectedId }`.
- `useFormRender(definition, initialValues)` → `{ values, errors, setValue, validate, handleSubmit }`.
