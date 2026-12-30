# Primeros pasos

`@conexys/form-builder` permite **construir formularios visualmente** y **renderizarlos** en cualquier aplicación React a partir de un JSON.

> **Estado (F2):** `<FormRender />`, `useFormRender` y la validación ya están disponibles. El editor `<FormBuilder />` llega en F3.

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

- [Controles](./controles.md)
- [Temas y estilos](./temas.md)
- [Migrar formularios existentes](./migrar-formularios-existentes.md)
- [API pública](./api.md)
- [Arquitectura](./architecture.md)
