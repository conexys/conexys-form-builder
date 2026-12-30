# API pública

> **Estado:** F1–F5 implementados y con tests: `schema`/`core`, `<FormRender />`, `<FormBuilder />`, controles completos, `registerControl`/`controlPlugin`, `typeUserAttrs`/`typeUserEvents`, plantillas, i18n global, atajos, RTL y accesibilidad. Queda F6 (docs completas + e2e) y F7 (publicación).

## Paquetes

| Paquete                        | Estado   | Uso                                                                                                  |
| ------------------------------ | -------- | ---------------------------------------------------------------------------------------------------- |
| `@conexys/form-builder-schema` | ✅ F1    | Tipos, validación, normalización, migraciones y adaptadores de formato                               |
| `@conexys/form-builder-core`   | ✅ F1    | Store, comandos, historial, serialización, valores por defecto, i18n y eventos                       |
| `@conexys/form-builder`        | ✅ F2–F5 | `<FormRender />`, `<FormBuilder />`, controles completos, registro/plugins, extensibilidad y estilos |

## `@conexys/form-builder`

```ts
import {
  FormBuilder,
  createDefaultField,
  PALETTE_TYPES,
  FormRender,
  useFormRender,
  validateField,
  validateValues,
  parseDefinition,
  createFormStore,
  serializeDefinition,
  serializeComponentForm,
  getFormData,
  createI18n,
  toComponentForm,
  fromComponentForm,
} from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'
```

### `<FormRender />`

Renderer controlado de una definición. Incluye label real, `name`, `required`, `aria-*`, ayuda y errores accesibles.

```tsx
<FormRender
  definition={definition}
  values={values}
  onChange={(next, fieldName) => setValues(next)}
  onFieldChange={(name, value, field) => void}
  onSubmit={(values, event) => void}
  onInvalid={(errors) => void}
  errors={serverErrors}
  locale="es"
  theme="conexys"
  layout="vertical"
  submitLabel="Enviar"
  ref={formRef}
/>
```

| Prop               | Tipo                                     | Descripción                                                   |
| ------------------ | ---------------------------------------- | ------------------------------------------------------------- |
| `definition`       | `FormDefinition`                         | Definición a pintar (se valida/normaliza al renderizar)       |
| `values`           | `FormValues`                             | Valores controlados                                           |
| `defaultValues`    | `FormValues`                             | Valores iniciales si no se pasa `values`                      |
| `errors`           | `Record<string, string>`                 | Errores externos por campo (bloquean el envío)                |
| `onChange`         | `(values, fieldName) => void`            | Cambio en cualquier campo                                     |
| `onFieldChange`    | `(name, value, field) => void`           | Cambio de un campo concreto                                   |
| `onSubmit`         | `(values, event) => void`                | Envío con el formulario válido                                |
| `onInvalid`        | `(errors) => void`                       | Envío con errores de validación                               |
| `locale`           | `'es' \| 'en' \| string`                 | Idioma (`es` por defecto)                                     |
| `messages`         | `I18nOverrides`                          | Sobrescritura de mensajes por locale                          |
| `theme`            | `string`                                 | Añade `cfb-theme-<theme>` al contenedor                       |
| `layout`           | `'vertical' \| 'horizontal' \| 'inline'` | Disposición                                                   |
| `disabled`         | `boolean`                                | Deshabilita todos los controles                               |
| `readOnly`         | `boolean`                                | Solo lectura: no emite cambios desde la UI                    |
| `controlConfig`    | `ControlConfigMap`                       | Configuración por tipo para controles personalizados          |
| `dir`              | `'ltr' \| 'rtl'`                         | Dirección del texto (heredada a los controles)                |
| `submitLabel`      | `string`                                 | Si se indica, añade un botón de envío al final                |
| `nativeValidation` | `boolean`                                | Usa la validación nativa del navegador (`noValidate = false`) |
| `className`        | `string`                                 | Clase extra para el `<form>`                                  |
| `id`               | `string`                                 | Id del formulario; prefija los ids de los controles           |
| `ariaLabel`        | `string`                                 | `aria-label` del formulario                                   |

**Ref (`FormRenderRef`)**: `validate()` → errores; `getValues()` → valores actuales; `reset(values?)` → restablece valores y errores.

**Comportamiento**

- **Controlado o no controlado**: con `values` no guarda estado propio; sin `values` parte de `defaultValues` mezclados con `getFormData(definition)` y se adapta si cambia la definición.
- **Validación**: `required`, `minLength`, `maxLength`, `pattern`, `subtype: email/url`, `min`/`max` (number, range, date), `requireValidOption` y validez de grupos. Se valida al enviar; cada campo se valida también al perder el foco y el error se limpia al escribir. Los errores se muestran con `role="alert"` y `aria-describedby`.
- **Envío**: si hay errores (propios o externos) no se llama a `onSubmit`; se llama a `onInvalid`. Con `nativeValidation` desactivado (por defecto), el formulario usa `noValidate` para mostrar los mensajes propios.
- **Accesibilidad**: `label`/`legend` reales, `htmlFor`/`id`, `aria-required`, `aria-invalid`, `aria-describedby`, foco visible y `prefers-reduced-motion`.
- **Ficheros**: el input `type="file"` mantiene los `File` reales; `values` guarda los nombres. Para subir los archivos usa `new FormData(event.currentTarget)`.
- **`custom`**: usa el componente registrado con `registerControl`/`controlPlugin`; si no está registrado muestra un marcador.

### `useFormRender`

Hook con la lógica anterior, para renderers propios.

```ts
const form = useFormRender({
  definition,
  defaultValues,
  locale: 'es',
  messages,
  onChange,
  onFieldChange,
  onSubmit,
  onInvalid,
})

form.values
form.errors
form.setValue('email', 'ana@example.com')
form.validateField('email')
form.validate()
form.handleSubmit(event)
form.reset()
form.clearErrors()
```

### Validación

```ts
import { validateField, validateValues, type FormErrorMap } from '@conexys/form-builder'

validateField(field, value, i18n) // string | undefined
validateValues(definition, values, i18n) // FormErrorMap
```

Mensajes por defecto (claves i18n): `validation.required`, `validation.minLength`, `validation.maxLength`, `validation.pattern`, `validation.email`, `validation.url`, `validation.number`, `validation.option`, `validation.min`, `validation.max`.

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
  toComponentForm,
  serializeComponentForm,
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

### `safeParseDefinition(input)`

Igual que `parseDefinition`, pero devuelve `{ success: true, data }` o `{ success: false, error }`.

### `parseField(input, index?)`

Normaliza y valida un único campo. Útil para parches y altas incrementales.

### `migrateDefinition(raw)`

Aplica migraciones de versión hasta la actual. v0 → v1 (sella versión). Una versión futura o sin migración lanza `DefinitionError` (`unsupported_version` / `missing_migration`).

### Formatos de componentes

```ts
isComponentForm(input) // detecta el formato de app (array con component)
fromComponentForm(input, { messages? }) // formato de app → definición canónica
toComponentForm(definition) // definición canónica → formato de app
```

`fromComponentForm` preserva la información específica de la app en `attrs` (`permission`, `check`, `style`, `url`, `itemKey`, `textitemKey`, `showPasswordToggle`, `legacyType`, …) y mapea:

| Componente de origen                     | Modelo canónico                                  |
| ---------------------------------------- | ------------------------------------------------ |
| `inputtext` + `validatetype: 'email'`    | `type: 'text', subtype: 'email'`                 |
| `inputtext` + `validatetype: 'number'`   | `type: 'number'`                                 |
| `inputpassword`                          | `type: 'text', subtype: 'password'`              |
| `inputckeditor`                          | `type: 'textarea'` + `attrs.editor = 'ckeditor'` |
| `select` + `items: [{ item, textitem }]` | `type: 'select', values: [{ value, label }]`     |
| componente desconocido                   | `type: 'custom', controlConfig: { component }`   |

`toComponentForm` hace el camino inverso: devuelve `component`, `name`, `label`, `items: [{ item, textitem }]` y reexpande `attrs` en el nivel superior. En `core` existe además `serializeComponentForm(definition, { pretty? })` para obtener el JSON en texto.

### Tipos

`FormDefinition`, `FormField` (unión discriminada por `type`), `FieldType`, `FieldOption`, `TextField`, `TextareaField`, `SelectField`, `CheckboxGroupField`, `RadioGroupField`, `CheckboxField`, `DateField`, `FileField`, `NumberField`, `HiddenField`, `HeaderField`, `ParagraphField`, `ButtonField`, `AutocompleteField`, `CustomField`.

Campos comunes: `id`, `name`, `label?`, `labelKey?`, `description?`, `placeholder?`, `required?`, `disabled?`, `readOnly?`, `className?`, `style?`, `attrs?`.

## `@conexys/form-builder-core`

### Store

```ts
import { createFormStore } from '@conexys/form-builder'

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
import { serializeDefinition, serializeComponentForm, getFormData } from '@conexys/form-builder-core'

const json = serializeDefinition(definition, { pretty: true })
const legacyJson = serializeComponentForm(definition, { pretty: true })
const data = getFormData(definition)
```

`serializeDefinition` valida y normaliza antes de serializar. `serializeComponentForm` emite el formato de componentes de app. `getFormData` devuelve un objeto indexado por `name`:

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

## `<FormBuilder />` ✅ F3

Editor visual de formularios. Controlado si se pasa `value`; no controlado si solo se pasa `defaultValue`. Guía de uso en [Editor visual](./editor.md).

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

| Prop                                   | Tipo                           | Descripción                                                                         |
| -------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------- |
| `value`                                | `FormDefinition`               | Definición controlada (si cambia desde fuera, se sincroniza sin emitir `onChange`)  |
| `defaultValue`                         | `FormDefinition`               | Definición inicial en modo no controlado                                            |
| `onChange`                             | `(definition, event) => void`  | Cada cambio estructural o de propiedades; `event` es el `FormBuilderEvent` asociado |
| `onSave`                               | `(definition, data) => void`   | Acción de guardar desde la toolbar; `data` es `getFormData(definition)`             |
| `onAddField`                           | `(field, index) => void`       | Campo añadido                                                                       |
| `onRemoveField`                        | `(field) => void`              | Campo eliminado                                                                     |
| `onMoveField`                          | `(field, from, to) => void`    | Campo reordenado                                                                    |
| `onFieldUpdate`                        | `(field, previous) => void`    | Campo actualizado (cada parche)                                                     |
| `onFieldSelect`                        | `(id: string \| null) => void` | Selección de campo                                                                  |
| `onOpenFieldEdit` / `onCloseFieldEdit` | `(id) => void`                 | Apertura/cierre del panel de propiedades                                            |
| `onClear`                              | `() => void`                   | Se vació el formulario                                                              |
| `options`                              | `FormBuilderOptions`           | Opciones del editor (ver abajo)                                                     |
| `theme`                                | `string`                       | Clase de tema (`cfb-theme-<nombre>`)                                                |
| `className`, `id`, `ariaLabel`         | `string`                       | Clase extra, id de raíz y etiqueta accesible de la región                           |
| `dir`                                  | `'ltr' \| 'rtl'`               | Dirección del texto                                                                 |
| `ref`                                  | `FormBuilderRef`               | API imperativa                                                                      |

`FormBuilderRef`: `getData()`, `setData(definition)`, `clear()`, `showData()` (JSON legible), `toggleFieldEdit(id)`, `closeAllFieldEdit()`, `undo()`, `redo()`, `validate()`.

`FormBuilderOptions` (F3–F5): `locale`, `messages`, `theme`, `readOnly`, `showToolbar`, `historyLimit`, `actionButtons`, `controlConfig`, `typeUserAttrs`, `typeUserEvents`, `templates`.

**Interacción**: paleta con clic y drag & drop (`dnd-kit`), reordenación con asa (puntero y teclado), duplicar/eliminar, panel de propiedades completo, editor de `attrs`, vista previa con anchos Escritorio/Tablet/Móvil y modo render.

**Atajos**: `Ctrl/Cmd+Z` deshacer, `Ctrl/Cmd+Shift+Z` / `Ctrl+Y` rehacer, `Ctrl/Cmd+S` guardar (`onSave`), `Ctrl/Cmd+D` duplicar seleccionado, `Escape` cerrar panel, `Delete` eliminar seleccionado (ignorados al escribir en inputs y con `readOnly`).

### Utilidades del editor

- `createDefaultField(type, definition, i18n)` → campo válido con defaults razonables e `id`/`name` únicos.
- `PALETTE_TYPES` y `PALETTE_ICONS` → tipos e iconos de la paleta.

### Panel de propiedades (F4)

Además de `label`, `name`, `required`, `placeholder`, `description`, `className`, `style` y `attrs`, el panel edita por tipo:

- `subtype` en `text`, `date`, `number`, `header` y `button`.
- `values` (opciones) en `select`, `checkbox-group`, `radio-group` y `autocomplete`: etiqueta, valor, seleccionada, deshabilitada, añadir, quitar y reordenar.
- `multiple` en `select` y `file`; `accept` en `file`; `inline` en grupos; `toggle` en `checkbox-group`/`checkbox`; `checked` en `checkbox`.
- `minLength`/`maxLength`/`pattern`/`autocomplete` en `text`; `rows`/longitudes en `textarea`; `min`/`max`/`step` en `number` y `date`.
- `value` en `hidden`; `buttonStyle` en `button`; `controlConfig` (JSON validado) en `custom`.

### Controles personalizados (`registerControl`)

```ts
import {
  registerControl,
  unregisterControl,
  getControl,
  getRegisteredControls,
  type ControlComponentProps,
  type ControlDefinition,
} from '@conexys/form-builder'

registerControl({
  type: 'rating',
  label: 'Valoración',
  icon: '★',
  component: RatingInput, // ComponentType<ControlComponentProps>
  defaultField: { description: 'Puntúa del 1 al 5', controlConfig: { max: 5 } },
})
```

- El campo se guarda en JSON como `type: 'custom'` con `controlConfig.type: 'rating'`.
- `ControlComponentProps`: `field`, `value`, `onChange(value)`, `onBlur`, `id`, `name`, `disabled`, `readOnly`, `error?`, `i18n`, `config`.
- `config` = `controlConfig[type]` de las props/opciones del formulario + `field.controlConfig`.
- Si el control no está registrado, `custom` muestra el marcador `Personalizado: <type>`.
- Guía: [Controles personalizados](./controles-personalizados.md).

### Extensibilidad (F5)

- **`typeUserAttrs`**: atributos propios por tipo (`'*'` global) con inputs `text`, `textarea`, `number`, `checkbox` y `select` (lista u objeto de opciones, `multiple`). Valores por defecto vía `value`; se guardan en `attrs` y se editan en la sección **Atributos personalizados**. Tipos: `TypeUserAttrs`, `UserAttrDefinition`, `UserAttrOption`. Ver [Editor visual](./editor.md#extensibilidad-f5).
- **`typeUserEvents`**: handlers `onAdd`, `onClone`, `onRemove` y `onChange` por clave `'*'`, `tipo` o `tipo.subtipo`, con contexto `{ field, definition, event, previous?, source? }`. Tipos: `TypeUserEvents`, `UserEventHandlers`, `UserEventContext`.
- **`templates`**: `FormTemplate[]` (`{ id, label, description?, definition }`) seleccionables desde la toolbar (reemplaza la definición y limpia historial).
- **`controlPlugin(plugin)`**: instala `{ name, install(api), uninstall? }` con `api = { registerControl, unregisterControl, addMessages }` y devuelve `dispose()`. Ver [Plugins de control](./plugins.md).
- **i18n global**: `registerMessages(locale, messages)` en `core`/`react` (mezclado bajo los `messages` de instancia). Ver [i18n](./i18n.md).
- **RTL**: prop `dir="rtl"` en ambos componentes; estilos con propiedades lógicas.
