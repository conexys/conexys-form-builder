# @conexys/form-builder

Editor visual de formularios con drag & drop y renderer para React. TypeScript estricto, sin jQuery.

> **Estado F2:** `<FormRender />`, `useFormRender`, validación, temas y estilos disponibles. `<FormBuilder />` (editor visual) llega en F3.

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

## API

- `<FormRender definition values defaultValues onChange onFieldChange onSubmit onInvalid errors locale messages theme layout disabled readOnly submitLabel ref />`
- `useFormRender({ definition, ... })` para renderers propios.
- Reexporta toda la API de `@conexys/form-builder-core` y `@conexys/form-builder-schema`.
- Estilos: `import '@conexys/form-builder/styles.css'` (variables `--cfb-*`).

## Documentación

Ver [docs](../../docs/README.md), [API](../../docs/api.md), [controles](../../docs/controles.md) y [temas](../../docs/temas.md).
