# @conexys/form-builder

Editor visual de formularios con drag & drop y renderer para React. TypeScript estricto, sin jQuery.

> **Estado F5:** `<FormRender />` + `useFormRender` + validación (F2), `<FormBuilder />` con paleta, drag & drop, panel de propiedades completo, undo/redo, preview y modo render (F3–F4), controles personalizados y plugins (`registerControl`, `controlPlugin`), `typeUserAttrs`/`typeUserEvents`, plantillas, i18n global, RTL y atajos (F5).

## Instalación

```bash
pnpm add @conexys/form-builder react react-dom
```

## Renderizar un formulario

```tsx
import { FormRender, parseDefinition } from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'

const definition = parseDefinition([
  { type: 'text', name: 'email', subtype: 'email', label: 'Email', required: true },
  { type: 'checkbox', name: 'acepto', label: 'Acepto los términos', required: true },
])

<FormRender
  definition={definition}
  theme="conexys"
  submitLabel="Enviar"
  onSubmit={(values) => console.log(values)}
/>
```

## Editar un formulario

```tsx
import { useState } from 'react'
import { FormBuilder, parseDefinition, type FormDefinition } from '@conexys/form-builder'

export function MiEditor() {
  const [definition, setDefinition] = useState<FormDefinition>(parseDefinition([]))
  return <FormBuilder value={definition} onChange={setDefinition} theme="conexys" />
}
```

- `options`: `locale`, `messages`, `theme`, `readOnly`, `showToolbar`, `historyLimit`, `actionButtons`.
- `ref`: `getData`, `setData`, `clear`, `showData`, `toggleFieldEdit`, `closeAllFieldEdit`, `undo`, `redo`, `validate`.
- Atajos: `Ctrl/Cmd+Z` deshacer, `Ctrl/Cmd+Shift+Z` o `Ctrl+Y` rehacer.
- Controles personalizados: `registerControl({ type, label, icon, component, defaultField })`.
- Panel de propiedades: subtipos, opciones, flags, límites, `controlConfig` y `attrs` de la app.
- Plugins: `controlPlugin({ name, install, uninstall })` con `registerControl` y `addMessages`.
- Extensibilidad: `typeUserAttrs`, `typeUserEvents`, `templates`, `dir="rtl"`, `onFieldUpdate`, atajos `Ctrl/Cmd+S`, `Ctrl/Cmd+D`, `Escape`, `Delete`.

## Documentación

Ver [docs](../../docs/README.md): [API](../../docs/api.md), [editor](../../docs/editor.md), [controles](../../docs/controles.md), [temas](../../docs/temas.md) y [migración](../../docs/migrar-formularios-existentes.md).
