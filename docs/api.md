# API pública

> **Estado:** diseño aprobado en F0; implementación en F1–F5. Cada apartado se marcará como implementado cuando sus tests estén en verde.

## Componentes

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

## Hooks

- `useFormBuilder(options)` → `{ definition, actions, canUndo, canRedo, selectedId }`.
- `useFormRender(definition, initialValues)` → `{ values, errors, setValue, validate, handleSubmit }`.

## Lógica del editor (core)

- `onAddField(field, index)`, `onAddFieldAfter(field, afterId)`, `onRemoveField(field)`, `onChange(definition, event)`, `onSave(definition, data)`, `onClear()`.
- `onOpenFieldEdit(id)`, `onCloseFieldEdit(id)`.

## API de `core`

```ts
createFormStore(definition?, options?) // { getState, subscribe, dispatch, undo, redo, canUndo, canRedo }
parseDefinition(input)                  // FormDefinition (acepta envelope o array plano)
serializeDefinition(definition)         // string JSON
getFormData(definition)                 // valores por defecto
createI18n(locale, overrides?)
registerControl(definition)             // registro abierto de controles
```

Comandos: `addField`, `insertField`, `moveField`, `duplicateField`, `removeField`, `updateField`, `updateOrder`, `clearFields`, `setFields`.

## Eventos del store

`field:add`, `field:remove`, `field:move`, `field:update`, `field:select`, `form:change`, `form:save`, `form:clear`, `edit:open`, `edit:close`.

## Tipos de definición

```ts
type FormField =
  | TextField
  | TextareaField
  | SelectField
  | CheckboxGroupField
  | RadioGroupField
  | CheckboxField
  | DateField
  | FileField
  | NumberField
  | HiddenField
  | HeaderField
  | ParagraphField
  | ButtonField
  | AutocompleteField
  | CustomField

interface Option {
  label: string
  value: string
  selected?: boolean
  disabled?: boolean
}
```

La forma exacta de cada campo, con sus atributos y valores por defecto, vive en `@conexys/form-builder-schema` y se publica en la fase F1.
