# Controles personalizados

`registerControl` añade un control propio a la paleta de `<FormBuilder />` y lo renderiza dentro de `<FormRender />`. Los campos de estos controles se guardan en el JSON como `type: "custom"` con `controlConfig.type` igual al `type` registrado, así que la definición sigue siendo válida y migrable.

## Registrar un control

```tsx
import { registerControl, type ControlComponentProps } from '@conexys/form-builder'

function RatingInput({ value, onChange, config, disabled, readOnly, id }: ControlComponentProps) {
  const max = typeof config.max === 'number' ? config.max : 5
  const current = typeof value === 'number' ? value : 0
  return (
    <div id={id}>
      {Array.from({ length: max }, (_, index) => {
        const score = index + 1
        return (
          <button
            key={score}
            type="button"
            aria-label={`${score} de ${max}`}
            disabled={disabled}
            onClick={() => {
              if (!readOnly) onChange(score)
            }}
          >
            {score <= current ? '★' : '☆'}
          </button>
        )
      })}
    </div>
  )
}

registerControl({
  type: 'rating',
  label: 'Valoración',
  icon: '★',
  component: RatingInput,
  defaultField: {
    description: 'Puntúa del 1 al 5',
    controlConfig: { max: 5 },
  },
})
```

Registra el control **antes** de montar el editor (módulo, `main.tsx` o un plugin). A partir de ahí:

- Aparece un botón **Valoración** en la paleta.
- Al añadirlo se crea `{ type: 'custom', label: 'Valoración', description: '…', controlConfig: { type: 'rating', max: 5 } }` con `id`/`name` únicos.
- En el panel de propiedades, `controlConfig` se edita como JSON validado.

## Props del componente (`ControlComponentProps`)

| Prop                   | Tipo                         | Descripción                         |
| ---------------------- | ---------------------------- | ----------------------------------- |
| `field`                | `CustomField`                | Campo completo del modelo           |
| `value`                | `FormValue`                  | Valor actual                        |
| `onChange`             | `(value: FormValue) => void` | Notifica el nuevo valor             |
| `onBlur`               | `() => void`                 | Dispara la validación del campo     |
| `id`, `name`           | `string`                     | Para `htmlFor`/`id`/`name`          |
| `disabled`, `readOnly` | `boolean`                    | Estado del formulario               |
| `error`                | `string \| undefined`        | Error de validación del campo       |
| `i18n`                 | `I18n`                       | Traducciones activas                |
| `config`               | `Record<string, unknown>`    | Configuración fusionada (ver abajo) |

## Configuración por tipo

La prop `config` que recibe el componente es la mezcla de:

```tsx
<FormRender
  definition={definition}
  controlConfig={{ rating: { max: 10 } }} // configuración global por tipo
/>
```

y el `field.controlConfig` del campo (que gana si hay colisión). En `<FormBuilder />` se pasa con `options.controlConfig`; la vista previa y el modo render la reciben igual.

## JSON resultante

```json
{
  "id": "rating",
  "type": "custom",
  "name": "rating",
  "label": "Valoración",
  "controlConfig": { "type": "rating", "max": 5 }
}
```

## Si el control no está registrado

`<FormRender />` y la vista previa muestran un marcador (`Personalizado: rating`) en lugar de romper. Es útil al abrir definiciones que usan plugins no cargados todavía.

## Funciones del registro

```ts
import { registerControl, unregisterControl, getControl, getRegisteredControls } from '@conexys/form-builder'

getControl('rating') // ControlDefinition | undefined
getRegisteredControls() // ControlDefinition[] en orden de registro
unregisterControl('rating') // elimina el control
```

- Volver a registrar el mismo `type` reemplaza la definición anterior.
- `ControlDefinition`: `{ type, label?, labelKey?, icon?, component, defaultField? }`.
- El `defaultField` se mezcla con el campo base al añadirlo desde la paleta (`id` y `name` siempre se generan únicos).
