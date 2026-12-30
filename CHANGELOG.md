# Changelog

Todos los cambios relevantes del proyecto se documentan aquí. El versionado sigue semver y los cambios se gestionan con changesets.

## 0.1.0 — 2026-12-30

Primera versión pública de los tres paquetes:

- `@conexys/form-builder-schema@0.1.0`
- `@conexys/form-builder-core@0.1.0`
- `@conexys/form-builder@0.1.0`

### Añadido

- **`@conexys/form-builder-schema`**: modelo JSON versionado (`{ version: 1, fields }`), esquemas Zod, normalización, errores legibles (`DefinitionError`), migraciones v0 → v1 y adaptadores `fromComponentForm` / `toComponentForm`. 24 tests.
- **`@conexys/form-builder-core`**: store inmutable, comandos puros, historial undo/redo con `mergeKey`, serialización (`serializeDefinition`, `serializeComponentForm`), `getFormData`, i18n es/en con `registerMessages`, bus de eventos y eventos tipados. 26 tests (cobertura ≥ 80%).
- **`@conexys/form-builder`**:
  - `<FormRender />` controlado/no controlado con validación accesible, errores externos, `useFormRender`, `validateField`/`validateValues`, temas `--cfb-*`, layouts y RTL.
  - `<FormBuilder />` con paleta, drag & drop (`dnd-kit`), panel de propiedades completo (subtipos, opciones, límites, `attrs`, `controlConfig`), undo/redo, atajos, vista previa responsive, modo render y plantillas.
  - Extensibilidad: `registerControl`, `controlPlugin`, `controlConfig`, `typeUserAttrs`, `typeUserEvents`, i18n global y `labelKey`.
  - 15 tipos de control, accesibilidad revisada y CSS con variables y propiedades lógicas.
  - 73 tests + demo con e2e Playwright (4/4).
- **Documentación**: guía de usuario, documentación técnica, recetas, migración desde el formato `component`, criterios de ejecución de la demo y ADRs 001–006.
- **Infraestructura**: monorepo pnpm, TypeScript strict, ESLint, Prettier, Vitest, tsup, changesets, CI con e2e y verificación de empaquetado/bundle.
