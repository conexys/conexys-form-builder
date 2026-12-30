# Arquitectura

## Visión general

```
apps/demo ──────────────► @conexys/form-builder (React)
                                │
                                ├──► @conexys/form-builder-core (sin framework)
                                │          │
                                │          └──► @conexys/form-builder-schema
                                │
                                └──► @conexys/form-builder-schema
```

Tres paquetes con una dirección de dependencias estricta: `react → core → schema`. Ningún paquete inferior importa React.

## Paquetes

### `@conexys/form-builder-schema`

- Tipos TypeScript de la definición (`FormDefinition`, `FormField`, unión discriminada por `type`).
- Esquema Zod como fuente de verdad de la validación y de los tipos (inferencia).
- Valores por defecto y normalización.
- Migraciones de versión: `migrateDefinition(definition)` y `parseDefinition(input)`.
- Errores legibles con ruta y código (`DefinitionError`).

Reglas: sin dependencias de DOM, sin React, sin estado.

### `@conexys/form-builder-core`

- **Store** inmutable con `subscribe`, `getState`, `dispatch`. Emite eventos tipados.
- **Comandos**: `addField`, `insertField`, `moveField`, `duplicateField`, `removeField`, `updateField`, `updateOrder`, `clearFields`, `setFields`.
- **Historial** undo/redo con límite configurable y agrupación de cambios (focus/blur de edición).
- **Serialización**: `serializeDefinition`, `parseDefinition`, `getFormData` (valores iniciales).
- **i18n**: diccionarios `es`/`en`, resolución de mensajes y override del consumidor.
- **Registro de controles**: metadatos por tipo (label, icono, atributos, subtipos) y render de modelo a descripción de campo. En F2 el renderer DOM/React vive en `react`; en `core` se definen los metadatos y la lógica pura.
- **Eventos**: bus interno tipado (`field:add`, `field:move`, `form:change`, …).

Reglas: sin React y sin manipulación del DOM. `core` debe poder usarse para construir o transformar definiciones desde Node.

### `@conexys/form-builder`

- Entrada pública del paquete npm.
- `<FormRender />`: renderiza una definición, gestiona valores, validación y envío.
- `<FormBuilder />`: editor visual con paleta, lienzo, panel de propiedades, toolbar y preview.
- Hooks (`useFormBuilder`, `useFormRender`) y contexto interno.
- Drag & drop con `dnd-kit` (F3).
- Estilos con variables CSS `--cfb-*` y clase de tema.

Reglas: componentes controlados por defecto, accesibles, sin manipulación directa del DOM fuera del render y sin estado duplicado fuera del store.

## Modelo de datos

```ts
interface FormDefinition {
  version: 1
  fields: FormField[]
  meta?: { name?: string; title?: string }
}
```

Ver [ADR-001](./adr/001-arquitectura-y-api-publica.md) para el detalle de tipos, atributos y compatibilidad de importación.

## Flujo de una edición

1. El usuario suelta un control en el lienzo.
2. `<FormBuilder>` traduce la interacción a un comando de `core`.
3. El store aplica el comando, registra el historial y emite `field:add` + `form:change`.
4. React se suscribe y re-renderiza el lienzo y la preview.
5. `onChange` recibe la nueva definición serializable.

## Flujo de render

1. El consumidor pasa una definición (JSON) y, opcionalmente, valores.
2. `parseDefinition` valida/normaliza.
3. `<FormRender>` genera los campos con labels reales, `name`, `required`, ARIA y errores.
4. Cambios de valor se notifican por `onChange`; el envío por `onSubmit`.

## Estrategia de pruebas

- **Unitarias** con Vitest en `schema`, `core` y `react`; cobertura ≥ 80% en `core`.
- **e2e** con Playwright en `apps/demo` (añadir, mover, editar, guardar JSON, re-render, validar).
- **Calidad**: `typecheck`, `lint`, `test` y `build` en verde antes de cerrar cualquier fase.

## Convenciones de repositorio

- ESM-only, TypeScript strict (`strict`, `noUncheckedIndexedAccess`).
- `exports` map y `.d.ts` por paquete; `sideEffects: false` (salvo CSS).
- Commits convencionales (`feat:`, `fix:`, `docs:`, `test:`, `chore:`) y rama por fase.
- Versionado con changesets; publicación solo con OK explícito.
- Documentación en español en `docs/`, separando guía de usuario y documentación técnica.
