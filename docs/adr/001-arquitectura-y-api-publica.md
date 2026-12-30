# ADR-001 — Arquitectura, paquetes y API pública

- **Estado:** aceptada
- **Fecha:** 2026-12-30
- **Contexto:** inicio del proyecto `@conexys/form-builder`

## Contexto

Queremos un paquete TypeScript + React para construir formularios con drag & drop y renderizarlos desde JSON, sin jQuery, publicable en npm y reutilizable desde Conexys. La referencia funcional es un editor JS/jQuery con una API muy acoplada al DOM. Buscamos el mismo comportamiento observable con una arquitectura propia, tipada y comprobable.

## Decisiones

### 1. Tres paquetes bajo el scope `@conexys`

| Paquete                        | Responsabilidad                                                                  | Depende de                       |
| ------------------------------ | -------------------------------------------------------------------------------- | -------------------------------- |
| `@conexys/form-builder-schema` | Tipos, esquemas Zod, defaults, migraciones y errores del JSON                    | —                                |
| `@conexys/form-builder-core`   | Store, comandos, historial, serialización, i18n, eventos y registro de controles | `schema`                         |
| `@conexys/form-builder`        | Componentes React, hooks y estilos; reexporta la API de los otros                | `core`, `schema`, `react` (peer) |

`react` es siempre el paquete público de entrada. `core` y `schema` no conocen React ni manipulan el DOM y pueden usarse desde Node.

### 2. Definición JSON versionada

El formato canónico es un envelope con versión:

```json
{
  "version": 1,
  "fields": [{ "id": "campo-1", "type": "text", "name": "nombre", "label": "Nombre" }]
}
```

- Es **lo único que se guarda y se recupera del backend** (JSON).
- `parseDefinition` acepta también un **array plano de campos** y lo envuelve como `{ version: 1, fields }`; así se importan definiciones existentes sin fricción.
- `serializeDefinition` **siempre** emite el envelope.
- Cada campo tiene `id` estable y único (se preserva si es válido), `type`, `name`, `label` y atributos opcionales. Los tipos concretos forman una unión discriminada por `type`.
- Opciones de select/radio/checkbox-group/autocomplete: `{ label, value, selected?, disabled? }`.
- `checkbox` es un campo booleano simple; `checkbox-group` es el grupo con `values`.
- Solo JSON. No se implementa XML.
- v1 no incluye grid Bootstrap ni lógica condicional.

### 3. React controlado y estado en `core`

- `core` tiene un store inmutable con `subscribe`/`dispatch`; el historial undo/redo vive ahí.
- `<FormBuilder>` y `<FormRender>` son controlados (`value`/`onChange`, `values`/`onChange`) con modo no controlado opcional (`defaultValue`/`defaultValues`).
- React nunca usa estado como fuente de verdad del modelo: recibe el estado del store y despacha comandos.
- No se lee el DOM para extraer valores; los valores del render viven en estado tipado.
- Atajos e interacción se traducen a comandos, no a cambios directos de DOM.

### 4. API pública y eventos

- `<FormBuilder options ref>` y `<FormRender definition values ...>`; detalle en [docs/api.md](../api.md).
- Callbacks por prop para los eventos más comunes y bus tipado interno para el resto. Tipos: `field:add`, `field:remove`, `field:move`, `field:update`, `field:select`, `form:change`, `form:save`, `form:clear`, `edit:open`, `edit:close`.
- API imperativa por `ref` para acciones (`getData`, `setData`, `clear`, `showData`, `toggleFieldEdit`, `closeAllFieldEdit`, `undo`, `redo`, `validate`).
- i18n: diccionarios `es`/`en` base y override mediante `messages`/`locale`.
- Temas: variables CSS `--cfb-*` y clase `cfb-theme-<nombre>`.
- Extensibilidad: registro abierto de controles (`registerControl`), `typeUserAttrs`, `typeUserEvents`, `templates`, `inputSets`, `actionButtons`.

### 5. Drag & drop sin jQuery

Se usará `dnd-kit` en F3. La paleta, el orden del lienzo y la reordenación de opciones se modelan como operaciones sobre el store. El renderer no modifica clases ni atributos del DOM fuera de su propio render.

### 6. Alcance

- **v0.1 (F0–F3):** schema v1, core con store/comandos/historial, `<FormRender>` con controles base, `<FormBuilder>` básico, JSON, docs mínimas y demo.
- **v1.0 (F4–F7):** controles y subtipos completos, `autocomplete`/`custom`, `typeUserAttrs`/`typeUserEvents`, plugins, plantillas, i18n, RTL, accesibilidad revisada, docs completas, e2e, CI y publicación.
- **Fuera de alcance:** grid Bootstrap, editores enriquecidos empaquetados (irán como plugins), XML, lógica condicional, paginación.

### 7. Calidad y flujo de trabajo

- TypeScript strict + `noUncheckedIndexedAccess`; ESM-only; `exports` y `.d.ts`.
- `pnpm typecheck && pnpm lint && pnpm test && pnpm build` en verde antes de cerrar una fase.
- Cobertura ≥ 80% en `core`; test por control y por comando; e2e con Playwright en la demo (F6).
- Build con `tsup`; versionado con changesets; CI en GitHub Actions.
- Commits convencionales, uno por cambio lógico. Git local al principio; remoto en GitHub cuando Braulio lo indique.
- Documentación en español, con dos audiencias separadas: guía de usuario y documentación técnica.

### 8. Documentación sin referencias externas

README, `docs/`, TSDoc y changelog hablan solo de `@conexys/form-builder`. El material de referencia interna no se menciona ni se enlaza.

## Consecuencias

- **Positivas:** el motor se prueba sin DOM; frontend desacoplado; paquete React ligero; JSON versionado y migrable; API explícita y tipada.
- **Costes:** tres paquetes que versionar y publicar; más disciplina para no filtrar React a `core`; el historial y la edición controlada añaden complejidad frente a un editor basado en DOM.
- **Riesgos:** migración de definiciones planas al envelope (se resuelve en `parseDefinition`), utilidades de drag & drop con accesibilidad (se valida en F3) y control del alcance (v1.0 cerrado en esta ADR).
