# Personalización: atributos y eventos

Esta guía cubre cómo adaptar el editor, los campos y el renderer sin tocar el código del paquete: atributos propios (`attrs` y `typeUserAttrs`), eventos de campo (`typeUserEvents` y callbacks) y configuración por tipo (`controlConfig`).

## `attrs` en un campo

Cada campo tiene un saco `attrs: Record<string, unknown>` para metadatos de tu aplicación:

```json
{
  "id": "email",
  "type": "text",
  "subtype": "email",
  "name": "email",
  "label": "Email",
  "attrs": { "permission": 100, "check": "email", "style": "login" }
}
```

- En el panel de propiedades aparece la sección **Atributos de la app** para editar, añadir y quitar entradas.
- Los números, booleanos y JSON se interpretan solos al editar; el resto queda como texto.
- Sobreviven a `parseDefinition`, `serializeDefinition` y al adaptador de formato `component`.

## `typeUserAttrs`: inputs tipados por tipo

Declara atributos con su propio input en el panel de propiedades. Se guardan en `attrs` del campo y se aplican valores por defecto al añadir desde la paleta:

```tsx
<FormBuilder
  value={definition}
  onChange={setDefinition}
  options={{
    typeUserAttrs: {
      text: {
        permission: { label: 'Permiso', type: 'number', value: 100, min: 0, max: 999 },
        level: { label: 'Nivel', type: 'select', options: { a: 'Alto', b: 'Bajo' }, value: 'a' },
        active: { label: 'Activo', type: 'checkbox', value: true },
        note: { label: 'Nota', type: 'textarea' },
        tags: {
          label: 'Etiquetas',
          type: 'select',
          multiple: true,
          options: [
            { label: 'VIP', value: 'vip' },
            { label: 'Beta', value: 'beta' },
          ],
        },
      },
      '*': { shared: { label: 'Compartido', value: 'global' } },
    },
  }}
/>
```

| Propiedad     | Tipo                                                         | Descripción                                   |
| ------------- | ------------------------------------------------------------ | --------------------------------------------- |
| `label`       | `string`                                                     | Etiqueta visible (obligatoria)                |
| `type`        | `'text' \| 'textarea' \| 'number' \| 'checkbox' \| 'select'` | Input a renderizar (por defecto `text`)       |
| `value`       | `unknown`                                                    | Valor por defecto al añadir un campo del tipo |
| `placeholder` | `string`                                                     | Placeholder del input                         |
| `options`     | `{ label, value }[] \| Record<value, label>`                 | Opciones para `select`                        |
| `multiple`    | `boolean`                                                    | Selección múltiple en `select`                |
| `min` / `max` | `number`                                                     | Límites para `number`                         |

- La clave `'*'` aplica a todos los tipos; la del tipo concreto se mezcla encima.
- Los atributos declarados se muestran en **Atributos personalizados** y se ocultan del editor genérico `attrs` para no duplicarlos.
- Si un campo ya trae un valor en `attrs`, se respeta sobre el valor por defecto.

## `typeUserEvents`: reaccionar a cambios

```tsx
<FormBuilder
  value={definition}
  onChange={setDefinition}
  options={{
    typeUserEvents: {
      '*': {
        onAdd: ({ field }) => console.log('añadido', field.id),
        onRemove: ({ field }) => console.log('eliminado', field.id),
      },
      text: {
        onChange: ({ field, previous }) => console.log('cambio', previous.label, '→', field.label),
      },
      'text.email': {
        onAdd: ({ field }) => console.log('email listo', field.id),
      },
      select: {
        onClone: ({ field, source }) => console.log(field.id, 'clonado de', source?.id),
      },
    },
  }}
/>
```

| Handler    | Cuándo se dispara                          | Extra en el contexto        |
| ---------- | ------------------------------------------ | --------------------------- |
| `onAdd`    | Se añade un campo (paleta, plantilla, API) | —                           |
| `onClone`  | Se duplica un campo                        | `source` (campo original)   |
| `onRemove` | Se elimina un campo                        | —                           |
| `onChange` | Se actualiza un campo                      | `previous` (campo anterior) |

- Claves: `'*'` (todos), `tipo` y `tipo.subtipo`.
- Contexto: `{ field, definition, event, previous?, source? }`.
- Si un handler lanza un error, se aísla y se registra en consola sin romper el editor.

## Callbacks públicos del editor

| Callback                               | Firma                         | Cuándo                                                      |
| -------------------------------------- | ----------------------------- | ----------------------------------------------------------- |
| `onChange`                             | `(definition, event) => void` | Cualquier cambio (incluye eventos de campo + `form:change`) |
| `onSave`                               | `(definition, data) => void`  | Botón Guardar o `Ctrl/Cmd+S`                                |
| `onAddField`                           | `(field, index) => void`      | Campo añadido                                               |
| `onRemoveField`                        | `(field) => void`             | Campo eliminado                                             |
| `onMoveField`                          | `(field, from, to) => void`   | Campo reordenado                                            |
| `onFieldUpdate`                        | `(field, previous) => void`   | Campo actualizado                                           |
| `onFieldSelect`                        | `(id \| null) => void`        | Cambio de selección                                         |
| `onOpenFieldEdit` / `onCloseFieldEdit` | `(id) => void`                | Abrir/cerrar panel de propiedades                           |
| `onClear`                              | `() => void`                  | Formulario vaciado                                          |

## Eventos del store (`@conexys/form-builder-core`)

Si usas `createFormStore` directamente o te suscribes con `store.subscribe((state, event) => …)`, los eventos son:

`field:add` · `field:remove` · `field:move` · `field:update` · `field:select` · `form:change` · `form:clear`

Cada mutación emite su evento específico y termina con `form:change`; `undo`/`redo` emiten `form:change`.

## `controlConfig`: configuración para controles personalizados

```tsx
<FormRender definition={definition} controlConfig={{ rating: { max: 10 } }} />
<FormBuilder options={{ controlConfig: { rating: { max: 10 } } }} />
```

El componente registrado recibe `config = controlConfig[type]` mezclado con `field.controlConfig` (gana el campo). Ver [Controles personalizados](./controles-personalizados.md) y [Plugins](./plugins.md).

## Textos (`label`, `labelKey`) e i18n

- `label` es el texto visible; `labelKey` es una clave i18n que se resuelve con `messages`/`locale`.
- La interfaz del editor, validaciones y textos base se traducen con `locale`/`messages` o `registerMessages`. Ver [i18n](./i18n.md).
