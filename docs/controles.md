# Controles

> **Estado:** F2 implementa el render de todos los tipos base. `autocomplete` y `custom` funcionan de forma básica; sus casos avanzados (plugins, `controlConfig`, opciones remotas) llegan en F4–F5.

Cada campo de la definición genera un control accesible con label real, `name`, `id`, `required`/`aria-required`, `aria-invalid` y `aria-describedby` cuando hay ayuda o error. Los atributos `disabled`, `readOnly`, `className` y `style` se aplican al control.

## Tipos

| `type`           | Subtipos                                                    | Atributos específicos                                                                          | Comportamiento                                                |
| ---------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `text`           | `text`, `password`, `email`, `tel`, `url`, `color`, `range` | `value`, `minLength`, `maxLength`, `pattern`, `autocomplete`, `multiple`, `min`, `max`, `step` | `<input type=subtype>`; `email` y `url` se validan            |
| `textarea`       | —                                                           | `rows`, `value`, `minLength`, `maxLength`                                                      | `<textarea>` redimensionable                                  |
| `select`         | —                                                           | `values`, `multiple`, `placeholder`                                                            | Opción vacía si hay `placeholder` o es obligatorio            |
| `checkbox-group` | —                                                           | `values`, `inline`, `toggle`, `other`                                                          | Array de valores seleccionados; `required` exige al menos uno |
| `radio-group`    | —                                                           | `values`, `inline`, `other`                                                                    | Un único valor o `''`                                         |
| `checkbox`       | —                                                           | `checked`, `toggle`                                                                            | Booleano (`true`/`false`)                                     |
| `date`           | `date`, `time`, `datetime-local`                            | `value`, `min`, `max`, `step`                                                                  | Fechas/horas ISO                                              |
| `number`         | `number`, `range`                                           | `value`, `min`, `max`, `step`                                                                  | Valor numérico o `''`                                         |
| `file`           | —                                                           | `multiple`, `accept`                                                                           | Ver nota de ficheros                                          |
| `hidden`         | —                                                           | `value`                                                                                        | `<input type="hidden">` sin wrapper                           |
| `header`         | `h1`–`h6`                                                   | `label` (texto)                                                                                | Título, no aporta datos                                       |
| `paragraph`      | `p`                                                         | `label` (texto)                                                                                | Párrafo, no aporta datos                                      |
| `button`         | `submit`, `button`, `reset`                                 | `label`, `buttonStyle`                                                                         | Botón de acción                                               |
| `autocomplete`   | —                                                           | `values`, `requireValidOption`, `value`                                                        | `<input list>` + `<datalist>`                                 |
| `custom`         | —                                                           | `controlConfig`                                                                                | Marcador en F2; render completo en F4                         |

`values` es siempre una lista de `{ label, value, selected?, disabled? }`.

## Labels e i18n

- `label` es el texto visible; si se define `labelKey`, se resuelve con los `messages` del idioma activo y `label` actúa de respaldo.
- Los campos con `required: true` muestran un asterisco y el control lleva `required` + `aria-required`.
- `description` se muestra como ayuda y se enlaza con `aria-describedby`.

## Ficheros

El input `type="file"` conserva los `File` reales en el DOM. En `values` se guardan los nombres de archivo para que la validación de requerido funcione; al enviar, usa `new FormData(event.currentTarget)` para subir los archivos.

## Accesibilidad

- Grupos (`checkbox-group`, `radio-group`): `<fieldset>` + `<legend>`, cada opción con su `<label htmlFor>`.
- Errores con `role="alert"` y `aria-invalid` en el control (o grupo).
- Navegación con teclado nativa; foco visible (`:focus-visible`) y estilos que respetan `prefers-reduced-motion`.
- Los `header` usan la etiqueta semántica del subtipo (`h2` por defecto) y no un `div` con clase.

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
