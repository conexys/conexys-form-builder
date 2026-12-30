# Controles

> **Estado (F4):** todos los tipos, subtipos y atributos se añaden, editan y renderizan. Los controles personalizados se registran con `registerControl` — ver [Controles personalizados](./controles-personalizados.md).

Cada campo genera un control accesible con label real, `name`, `id`, `required`/`aria-required`, `aria-invalid` y `aria-describedby` cuando hay ayuda o error. Los atributos `disabled`, `readOnly`, `className` y `style` se aplican al control.

## Tipos y atributos

| `type`           | Subtipos                                                    | Atributos específicos                                                                          | Notas                                              |
| ---------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `text`           | `text`, `password`, `email`, `tel`, `url`, `color`, `range` | `value`, `minLength`, `maxLength`, `pattern`, `autocomplete`, `multiple`, `min`, `max`, `step` | `email` y `url` se validan                         |
| `textarea`       | —                                                           | `rows`, `value`, `minLength`, `maxLength`                                                      | `subtype` libre para plugins                       |
| `select`         | —                                                           | `values`, `multiple`, `placeholder`                                                            | Opción vacía si hay `placeholder` o es obligatorio |
| `checkbox-group` | —                                                           | `values`, `inline`, `toggle`                                                                   | Array de valores; `required` exige al menos uno    |
| `radio-group`    | —                                                           | `values`, `inline`                                                                             | Un único valor o `''`                              |
| `checkbox`       | —                                                           | `checked`, `toggle`                                                                            | Booleano (`true`/`false`)                          |
| `date`           | `date`, `time`, `datetime-local`                            | `value`, `min`, `max`, `step`                                                                  | Fechas/horas ISO                                   |
| `file`           | —                                                           | `multiple`, `accept`                                                                           | Ver nota de ficheros                               |
| `number`         | `number`, `range`                                           | `value`, `min`, `max`, `step`                                                                  | Valor numérico o `''`                              |
| `hidden`         | —                                                           | `value`                                                                                        | `<input type="hidden">` sin wrapper                |
| `header`         | `h1`–`h6`                                                   | `label` (texto)                                                                                | Título, no aporta datos                            |
| `paragraph`      | `p`                                                         | `label` (texto)                                                                                | Párrafo, no aporta datos                           |
| `button`         | `submit`, `button`, `reset`                                 | `label`, `buttonStyle`                                                                         | Botón de acción                                    |
| `autocomplete`   | —                                                           | `values`, `requireValidOption`, `value`                                                        | `<input list>` + `<datalist>`                      |
| `custom`         | —                                                           | `controlConfig`                                                                                | Componente registrado con `registerControl`        |

`values` es siempre una lista de `{ label, value, selected?, disabled? }`.

## Panel de propiedades del editor

Al seleccionar un campo en `<FormBuilder />` se puede editar:

- **Comunes**: `label`, `name`, `placeholder` (según tipo), `description` (ayuda), `className`, `style`, `required` (según tipo) y todos los `attrs` de la app (`permission`, `check`, `style`, …).
- **Subtipos** en `text`, `date`, `number`, `header` y `button`.
- **Opciones (`values`)** en `select`, `checkbox-group`, `radio-group` y `autocomplete`: etiqueta, valor, seleccionada por defecto, deshabilitada, añadir, quitar y reordenar (↑/↓).
- **Por tipo**:
  - `text`: `minLength`, `maxLength`, `pattern`, `autocomplete`
  - `textarea`: `rows`, `minLength`, `maxLength`
  - `select`: `multiple`
  - `checkbox-group` / `radio-group`: `inline`; `checkbox-group`: `toggle`
  - `checkbox`: `toggle`, `checked`
  - `file`: `multiple`, `accept`
  - `number`: `min`, `max`, `step`
  - `date`: `min`, `max`, `step`
  - `hidden`: `value`
  - `button`: `buttonStyle`
  - `custom`: `controlConfig` editado como JSON validado

Los campos numéricos se confirman al salir o con Enter; los valores fuera de rango se descartan.

## Labels e i18n

- `label` es el texto visible; si se define `labelKey`, se resuelve con los `messages` del idioma activo y `label` actúa de respaldo.
- `required: true` muestra un asterisco y añade `required` + `aria-required`.
- `description` se muestra como ayuda y se enlaza con `aria-describedby`.

## Ficheros

El input `type="file"` conserva los `File` reales en el DOM. En `values` se guardan los nombres de archivo para que la validación de requerido funcione; al enviar, usa `new FormData(event.currentTarget)` para subir los archivos.

## Accesibilidad

- Grupos (`checkbox-group`, `radio-group`): `<fieldset>` + `<legend>`, cada opción con su `<label htmlFor>`.
- Errores con `role="alert"` y `aria-invalid` en el control (o grupo).
- Navegación con teclado nativa, foco visible (`:focus-visible`) y `prefers-reduced-motion`.
- `header` usa la etiqueta semántica del subtipo (`h2` por defecto).

## Ejemplo

```ts
const definition = parseDefinition([
  { type: 'text', name: 'email', label: 'Email', subtype: 'email', required: true, autocomplete: 'email' },
  {
    type: 'select',
    name: 'status',
    label: 'Estado',
    required: true,
    values: [
      { label: 'Activo', value: 'active' },
      { label: 'Pendiente', value: 'pending' },
    ],
  },
  { type: 'checkbox', name: 'acepto', label: 'Acepto los términos', required: true },
])
```
