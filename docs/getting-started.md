# Primeros pasos

`@conexys/form-builder` permite **construir formularios visualmente** y **renderizarlos** en cualquier aplicación React a partir de un JSON.

> **Estado actual (F0):** el paquete todavía no expone los componentes. Esta guía describe el uso previsto; se completará y verificará en F2 (render) y F3 (editor).

## Instalación prevista

```bash
pnpm add @conexys/form-builder react react-dom
```

## Uso previsto

```tsx
import { useState } from 'react'
import { FormBuilder, FormRender } from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'

import type { FormDefinition } from '@conexys/form-builder'

export function MiFormulario() {
  const [definition, setDefinition] = useState<FormDefinition>({
    version: 1,
    fields: [
      { id: 'nombre', type: 'text', name: 'nombre', label: 'Nombre', required: true },
      { id: 'email', type: 'text', subtype: 'email', name: 'email', label: 'Email', required: true },
    ],
  })

  return (
    <>
      <FormBuilder value={definition} onChange={setDefinition} />
      <FormRender definition={definition} onSubmit={(values) => console.log(values)} />
    </>
  )
}
```

## Qué guardar en el backend

La definición se serializa como un **JSON versionado**:

```json
{
  "version": 1,
  "fields": [
    {
      "id": "campo-1",
      "type": "text",
      "name": "nombre",
      "label": "Nombre",
      "required": true
    }
  ]
}
```

Ese objeto es exactamente lo que se envía y se recupera del backend. `parseDefinition` acepta también un array plano de campos por comodidad.

## Siguientes lecturas

- [Arquitectura y paquetes](./architecture.md)
- [API pública](./api.md)
- [ADR-001: decisiones de partida](./adr/001-arquitectura-y-api-publica.md)
