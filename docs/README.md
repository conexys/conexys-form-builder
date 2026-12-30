# Documentación de `@conexys/form-builder`

Índice único. Cada fase del roadmap actualiza las secciones que le corresponden: no se deja documentación para el final.

## Guía de usuario

Para quien construye y mantiene formularios con el paquete.

- [Primeros pasos](./getting-started.md)
- [Controles](./controles.md)
- [Controles personalizados](./controles-personalizados.md)
- [Plugins de control](./plugins.md)
- [i18n](./i18n.md)
- [Temas y estilos](./temas.md)
- [Editor visual](./editor.md)
- [Migrar formularios existentes](./migrar-formularios-existentes.md)
- Personalización: atributos y eventos de campo — _F5_
- Plugins de control — _F5_
- i18n — _F5_
- Recetas — _F6_

## Documentación técnica

Para quien integra el paquete en una aplicación o contribuye al código.

- [Arquitectura](./architecture.md)
- [API pública](./api.md)
- [ADR-001 — Arquitectura, paquetes y API pública](./adr/001-arquitectura-y-api-publica.md)

## Estado de la documentación

| Fase | Documento                                                                    | Estado |
| ---- | ---------------------------------------------------------------------------- | ------ |
| F0   | Índice, arquitectura, API (diseño), ADR-001                                  | ✅     |
| F1   | Modelo JSON, adaptador de componentes, store, comandos, i18n                 | ✅     |
| F2   | `<FormRender>`, controles base, temas, validación                            | ✅     |
| F3   | `<FormBuilder>`, atajos y edición                                            | ✅     |
| F4   | Controles y subtipos completos, `registerControl`                            | ✅     |
| F5   | Extensibilidad: typeUserAttrs/Events, plugins, i18n, plantillas, atajos, RTL | ✅     |
| F6   | Recetas y demo publicable                                                    | ⏳     |
| F7   | Publicación y CI                                                             | ⏳     |
