# Primeros pasos

`@conexys/form-builder` permite **construir formularios visualmente** y **renderizarlos** en cualquier aplicación React a partir de un JSON.

> **Estado (F5):** `<FormRender />`, `useFormRender`, validación, el editor `<FormBuilder />`, los controles personalizados (`registerControl`/`controlPlugin`), `typeUserAttrs`/`typeUserEvents`, i18n y plantillas ya están disponibles.

## Instalación

```bash
pnpm add @conexys/form-builder react react-dom
```

## Renderizar un formulario

```tsx
import { useState } from 'react'
import { FormRender, parseDefinition, type FormDefinition } from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'

const initial: FormDefinition = {
  version: 1,
  fields: [
    { id: 'nombre', type: 'text', name: 'nombre', label: 'Nombre', required: true },
    {
      id: 'email',
      type: 'text',
      subtype: 'email',
      name: 'email',
      label: 'Email',
      required: true,
      autocomplete: 'email',
    },
    {
      id: 'acepto',
      type: 'checkbox',
      name: 'acepto',
      label: 'Acepto los términos',
      required: true,
    },
  ],
}

export function MiFormulario() {
  const [definition] = useState(() => parseDefinition(initial))
  const [enviado, setEnviado] = useState<unknown>(null)

  return (
    <>
      <FormRender
        definition={definition}
        theme="conexys"
        submitLabel="Enviar"
        onSubmit={(values) => setEnviado(values)}
      />
      {enviado ? <pre>{JSON.stringify(enviado, null, 2)}</pre> : null}
    </>
  )
}
```

- Al enviar con errores, se muestran mensajes accesibles y se bloquea el envío.
- `values` + `onChange` permiten el modo controlado; `defaultValues` es el modo no controlado.
- Para usar un título o control propio del formulario, añade campos `header`, `paragraph` o `button`.

## Editar un formulario visualmente

```tsx
import { useState } from 'react'
import { FormBuilder, parseDefinition, type FormDefinition } from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'

const initial: FormDefinition = parseDefinition([
  { type: 'text', name: 'nombre', label: 'Nombre', required: true },
])

export function MiEditor() {
  const [definition, setDefinition] = useState(initial)
  return (
    <FormBuilder
      value={definition}
      onChange={(next) => setDefinition(next)}
      theme="conexys"
      ariaLabel="Editor de mi formulario"
    />
  )
}
```

El editor incluye paleta, lienzo drag & drop, panel de propiedades completo (subtipos, opciones, `attrs` de la app como `permission`), toolbar con undo/redo y plantillas, vistas de preview/render y atajos de teclado. Detalles en [Editor visual](./editor.md), [Controles personalizados](./controles-personalizados.md) y [Plugins](./plugins.md).

## Qué guardar en el backend

La definición se serializa como un **JSON versionado**:

```json
{
  "version": 1,
  "fields": [
    {
      "id": "campo-1",
      "type": "text",
      "subtype": "email",
      "name": "email",
      "label": "Email",
      "required": true
    }
  ]
}
```

Ese objeto es exactamente lo que se envía y se recupera del backend. `parseDefinition` acepta también un array plano de campos por comodidad.

Si tu backend usa el formato de componentes (`component`, `items`, `permission`, …), consulta [Migrar formularios existentes](./migrar-formularios-existentes.md): hay adaptador de entrada y de salida.

## Siguientes lecturas

- [Editor visual](./editor.md)
- [Ejecutar la demo](./demo.md)
- [Controles](./controles.md)
- [Temas y estilos](./temas.md)
- [Migrar formularios existentes](./migrar-formularios-existentes.md)
- [API pública](./api.md)
- [Arquitectura](./architecture.md)
