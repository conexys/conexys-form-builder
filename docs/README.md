# Documentación de `@conexys/form-builder`

Índice único. Cada fase del roadmap actualiza las secciones que le corresponden: no se deja documentación para el final.

## Guía de usuario

Para quien construye y mantiene formularios con el paquete.

- [Primeros pasos](./getting-started.md)
- [Migrar formularios existentes](./migrar-formularios-existentes.md)
- Controles y subtipos — _F2/F4_
- Personalización: atributos y eventos de campo — _F5_
- Plugins de control — _F5_
- Temas y accesibilidad — _F5_
- i18n — _F5_
- Recetas — _F6_

## Documentación técnica

Para quien integra el paquete en una aplicación o contribuye al código.

- [Arquitectura](./architecture.md)
- [API pública](./api.md)
- [ADR-001 — Arquitectura, paquetes y API pública](./adr/001-arquitectura-y-api-publica.md)

## Estado de la documentación

| Fase | Documento                                                    | Estado    |
| ---- | ------------------------------------------------------------ | --------- |
| F0   | Índice, arquitectura, API (diseño), ADR-001                  | ✅        |
| F1   | Modelo JSON, adaptador de componentes, store, comandos, i18n | ✅        |
| F2   | `<FormRender>`, controles base, temas                        | Pendiente |
| F3   | `<FormBuilder>`, atajos y edición                            | Pendiente |
| F4   | Controles y subtipos completos                               | Pendiente |
| F5   | Extensibilidad (attrs, eventos, plugins, i18n)               | Pendiente |
| F6   | Recetas y demo publicable                                    | Pendiente |
| F7   | Publicación y CI                                             | Pendiente |
