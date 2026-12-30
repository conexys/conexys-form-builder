# Recetas

Fragmentos listos para copiar. Todos usan la API pública actual del paquete.

## 1. Guardar y cargar la definición en el backend

```tsx
import { useState } from 'react'
import {
  FormBuilder,
  FormRender,
  parseDefinition,
  serializeDefinition,
  type FormDefinition,
} from '@conexys/form-builder'

export function FormularioPersistente({
  inicial,
  onGuardar,
}: {
  inicial: unknown
  onGuardar: (json: string) => Promise<void>
}) {
  const [definition, setDefinition] = useState<FormDefinition>(() => parseDefinition(inicial))

  return (
    <>
      <FormBuilder
        value={definition}
        onChange={setDefinition}
        onSave={async (actual) => {
          await onGuardar(serializeDefinition(actual, { pretty: true }))
        }}
      />
      <FormRender definition={definition} submitLabel="Enviar" />
    </>
  )
}
```

- `parseDefinition` acepta el envelope, un array plano, JSON en texto o el formato `component` de una app.
- `serializeDefinition` valida y normaliza antes de serializar; guarda siempre `{ version: 1, fields }`.

## 2. Leer y escribir el formato `component` de tu app

```ts
import {
  fromComponentForm,
  parseDefinition,
  serializeComponentForm,
  toComponentForm,
} from '@conexys/form-builder'

// Entrada: array con `component`, `items[{ item, textitem }]`, `permission`…
const definicion = fromComponentForm(jsonDeMiApp, {
  messages: { 'login.email': 'Correo electrónico' },
})

// Salida: de vuelta al formato de tu backend (conserva attrs: permission, check, style…)
const arrayLegacy = toComponentForm(definicion)
const jsonLegacy = serializeComponentForm(definicion, { pretty: true })

// También puedes usar parseDefinition directamente: autodetecta el formato
const otra = parseDefinition(jsonDeMiApp)
```

Ver [Migrar formularios existentes](./migrar-formularios-existentes.md).

## 3. Construir o editar un formulario solo con API (sin React)

```ts
import { createFormStore, getFormData, parseDefinition, serializeDefinition } from '@conexys/form-builder'

const store = createFormStore([{ type: 'text', name: 'nombre', label: 'Nombre', required: true }])

store.addField({ type: 'text', id: 'email', name: 'email', subtype: 'email', label: 'Email', required: true })
store.moveField('email', 0)
store.updateField('nombre', { placeholder: 'Tu nombre' }, { mergeKey: 'nombre:placeholder' })
store.duplicateField('nombre')
store.undo()
store.redo()

const json = serializeDefinition(store.getState().definition, { pretty: true })
const valoresIniciales = getFormData(store.getState().definition)

// Reemplazar desde el backend (limpia historial y selección)
store.reset(parseDefinition(json))
```

## 4. Formulario controlado con validación y envío

```tsx
import { useState } from 'react'
import { FormRender, parseDefinition, type FormValues } from '@conexys/form-builder'

const definition = parseDefinition([
  { type: 'text', name: 'email', subtype: 'email', label: 'Email', required: true },
  { type: 'checkbox', name: 'acepto', label: 'Acepto los términos', required: true },
])

export function Alta() {
  const [values, setValues] = useState<FormValues>({})
  const [erroresServidor, setErroresServidor] = useState<Record<string, string>>({})

  return (
    <FormRender
      definition={definition}
      values={values}
      onChange={(next) => setValues(next)}
      errors={erroresServidor}
      submitLabel="Crear cuenta"
      onSubmit={async (valores) => {
        const resposta = await fetch('/api/registro', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(valores),
        })
        if (!resposta.ok) {
          setErroresServidor(await resposta.json())
        }
      }}
    />
  )
}
```

- Con `values` el componente es controlado; sin él usa `defaultValues` + `getFormData`.
- `onInvalid(errors)` se llama cuando la validación local falla.
- Para validar a mano: `ref.current?.validate()` o el hook `useFormRender().validate()`.

## 5. Control personalizado con plugin

```tsx
import { controlPlugin, unregisterControl, type ControlComponentProps } from '@conexys/form-builder'

function Estrellas({ value, onChange, config, disabled, readOnly }: ControlComponentProps) {
  const max = typeof config.max === 'number' ? config.max : 5
  const actual = typeof value === 'number' ? value : 0
  return (
    <div>
      {Array.from({ length: max }, (_, i) => {
        const nota = i + 1
        return (
          <button
            key={nota}
            type="button"
            disabled={disabled}
            aria-label={`${nota} de ${max}`}
            onClick={() => !readOnly && onChange(nota)}
          >
            {nota <= actual ? '★' : '☆'}
          </button>
        )
      })}
    </div>
  )
}

controlPlugin({
  name: 'estrellas',
  install: (api) => {
    api.addMessages('es', { 'estrellas.label': 'Valoración' })
    api.registerControl({
      type: 'estrellas',
      labelKey: 'estrellas.label',
      icon: '★',
      component: Estrellas,
      defaultField: { controlConfig: { max: 5 } },
    })
  },
  uninstall: () => unregisterControl('estrellas'),
})
```

El campo se guarda como `type: "custom"` + `controlConfig: { type: "estrellas", ... }`. Ver [Controles personalizados](./controles-personalizados.md) y [Plugins](./plugins.md).

## 6. Cargar plantillas (presets JSON)

```tsx
import { FormBuilder, parseDefinition, type FormTemplate } from '@conexys/form-builder'

const templates: FormTemplate[] = [
  {
    id: 'contacto',
    label: 'Contacto',
    definition: parseDefinition([
      { type: 'text', name: 'nombre', label: 'Nombre', required: true },
      { type: 'text', name: 'email', subtype: 'email', label: 'Email', required: true },
    ]),
  },
]

<FormBuilder value={definition} onChange={setDefinition} options={{ templates }} />
```

Al elegir una plantilla en la toolbar, su definición reemplaza la actual y se limpia el historial.

## 7. Atributos propios editables (`typeUserAttrs`)

```tsx
<FormBuilder
  value={definition}
  onChange={setDefinition}
  options={{
    typeUserAttrs: {
      text: {
        permission: { label: 'Permiso', type: 'number', value: 100 },
      },
    },
  }}
/>
```

Cada campo de tipo `text` nuevo recibe `attrs.permission = 100` y el panel muestra un input numérico **Permiso**. Ver [Personalización](./customization.md).

## 8. RTL

```tsx
<FormRender definition={definition} dir="rtl" locale="es" />
<FormBuilder value={definition} onChange={setDefinition} dir="rtl" options={{ locale: 'es' }} />
```

## 9. Migrar una definición de versión 0

```ts
import { migrateDefinition, parseDefinition } from '@conexys/form-builder'

const v1 = migrateDefinition({ version: 0, fields: [] }) // { version: 1, fields: [] }
const definicion = parseDefinition(v1)
```

Una versión futura o sin migración lanza `DefinitionError` con `issues`. Versiones actuales: 1.

## 10. Suscribirse a cambios del store

```ts
import { createFormStore } from '@conexys/form-builder'

const store = createFormStore()
const unsubscribe = store.subscribe((state, event) => {
  if (event?.type === 'form:change') {
    console.log('nueva definición', state.definition)
  }
})

store.addField({ type: 'text', id: 'a', name: 'a' })
unsubscribe()
```
