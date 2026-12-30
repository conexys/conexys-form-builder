# Documentación de `@conexys/form-builder`

Índice único. Cada fase del roadmap actualiza las secciones que le corresponden: no se deja documentación para el final.

## Guía de usuario

Para quien construye y mantiene formularios con el paquete.

- [Primeros pasos](./getting-started.md)
- [Ejecutar la demo](./demo.md)
- [Controles](./controles.md)
- [Controles personalizados](./controles-personalizados.md)
- [Plugins de control](./plugins.md)
- [i18n](./i18n.md)
- [Temas y estilos](./temas.md)
- [Editor visual](./editor.md)
- [Personalización: atributos y eventos](./customization.md)
- [Recetas](./recipes.md)
- [Migrar formularios existentes](./migrar-formularios-existentes.md)

## Documentación técnica

Para quien integra el paquete en una aplicación o contribuye al código.

- [Arquitectura](./architecture.md)
- [API pública](./api.md)
- [Publicación (npm)](./releasing.md)

### Decisiones de arquitectura (ADR)

- [ADR-001 — Arquitectura, paquetes y API pública](./adr/001-arquitectura-y-api-publica.md)
- [ADR-002 — Store inmutable, comandos puros e historial](./adr/002-store-inmutable-y-comandos.md)
- [ADR-003 — FormRender controlado y valores derivados](./adr/003-formrender-controlado-y-valores-derivados.md)
- [ADR-004 — Compatibilidad con el formato `component`](./adr/004-compatibilidad-formato-component.md)
- [ADR-005 — Registro abierto de controles y plugins](./adr/005-registro-de-controles-y-plugins.md)
- [ADR-006 — Editor: dnd-kit, panel de propiedades y extensiones](./adr/006-editor-dnd-kit-panel-y-extensiones.md)

## Estado de la documentación

| Fase | Documento                                                                    | Estado |
| ---- | ---------------------------------------------------------------------------- | ------ |
| F0   | Índice, arquitectura, API (diseño), ADR-001                                  | ✅     |
| F1   | Modelo JSON, adaptador de componentes, store, comandos, i18n                 | ✅     |
| F2   | `<FormRender>`, controles base, temas, validación                            | ✅     |
| F3   | `<FormBuilder>`, atajos y edición                                            | ✅     |
| F4   | Controles y subtipos completos, `registerControl`                            | ✅     |
| F5   | Extensibilidad: typeUserAttrs/Events, plugins, i18n, plantillas, atajos, RTL | ✅     |
| F6   | Docs completas (customización, recetas, ADRs, TSDoc), demo publicable y e2e  | ✅     |
| F7   | Publicación y CI                                                             | ⏳     |
