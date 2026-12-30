# Plugins de control

Un **plugin de control** empaqueta el registro de uno o varios controles personalizados junto con sus traducciones y una limpieza ordenada. Es la forma recomendada de distribuir controles propios (por ejemplo, en un paquete o en la demo).

## `controlPlugin`

```ts
import {
  controlPlugin,
  unregisterControl,
  type ControlComponentProps,
} from '@conexys/form-builder'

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

const dispose = controlPlugin({
  name: 'rating',
  install: (api) => {
    api.addMessages('es', { 'rating.label': 'Valoración' })
    api.addMessages('en', { 'rating.label': 'Rating' })
    api.registerControl({
      type: 'rating',
      labelKey: 'rating.label',
      icon: '★',
      component: RatingInput,
      defaultField: {
        description: 'Puntúa del 1 al 5',
        controlConfig: { max: 5 },
      },
    })
  },
  uninstall: () => {
    unregisterControl('rating')
  },
})
```

`controlPlugin` instala el plugin inmediatamente y devuelve `dispose()`, que ejecuta `uninstall` si existe.

## API que recibe `install`

| Método                          | Descripción                                                                         |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| `registerControl(definition)`   | Registra un control (ver [Controles personalizados](./controles-personalizados.md)) |
| `unregisterControl(type)`       | Lo elimina                                                                          |
| `addMessages(locale, messages)` | Registra mensajes i18n globales para un locale                                      |

Los mensajes añadidos con `addMessages` (o directamente con `registerMessages` de `@conexys/form-builder`) se mezclan con los diccionarios `es`/`en` del paquete y pueden sobrescribirse por instancia con la prop `messages`. Ver [i18n](./i18n.md).

## Instalación y limpieza

- Instala los plugins una vez antes de montar `<FormBuilder />` / `<FormRender />` (por ejemplo en `main.tsx`).
- `dispose()` permite desmontar el plugin en tests, HMR o cambios de configuración.
- `registerControl` reemplaza el control si ya existía con el mismo `type`.
- Si una definición usa un control de un plugin no cargado, `<FormRender />` muestra el marcador `Personalizado: <type>` en lugar de fallar.

## Ejemplo en la demo

`apps/demo/src/rating-control.tsx` es exactamente este plugin (control **Valoración**): aparece en la paleta del editor y se renderiza en la vista previa y en la pestaña **Render**.

## Configuración por tipo

El plugin puede leer configuración global del formulario y del campo:

```tsx
<FormRender definition={definition} controlConfig={{ rating: { max: 10 } }} />
```

En el editor se pasa con `FormBuilder options.controlConfig`. El componente recibe la mezcla en `props.config` (`controlConfig[type]` + `field.controlConfig`, gana el campo).

## Del plugin a la definición

Los campos de un control registrado se guardan como:

```json
{
  "id": "rating",
  "type": "custom",
  "name": "rating",
  "label": "Valoración",
  "controlConfig": { "type": "rating", "max": 5 }
}
```

Así la definición sigue siendo válida para `parseDefinition` aunque el plugin no esté cargado en ese momento.
