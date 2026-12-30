# ADR-005 — Registro abierto de controles y plugins

- **Estado:** aceptada
- **Fecha:** 2026-12-30
- **Contexto:** F4–F5 (`react`)

## Contexto

El paquete debe admitir controles propios sin modificar su código y sin romper la validación del JSON. La referencia permitía plugins de control registrados globalmente y configuración por tipo.

## Decisiones

1. **Controles personalizados = `type: "custom"` + `controlConfig.type`**: el registro (`registerControl`) asocia un nombre (`type` del plugin) a un `ControlDefinition` con componente React, icono, etiqueta y `defaultField`. Los campos siguen siendo válidos para el esquema cerrado y sobreviven si el plugin no está cargado.
2. **`registerControl(definition)`** reemplaza si el `type` ya existe; `unregisterControl`, `getControl`, `getRegisteredControls` completan la API. El componente recibe `ControlComponentProps` (`field`, `value`, `onChange`, `onBlur`, `id`, `name`, `disabled`, `readOnly`, `error`, `i18n`, `config`).
3. **Config por tipo**: `controlConfig` en `<FormRender />`/`<FormBuilder options>` se & con `field.controlConfig` (`config` en el componente; el campo gana).
4. **`controlPlugin({ name, install(api), uninstall? })`**: agrupa `registerControl`, `unregisterControl` y `addMessages` (i18n global); devuelve `dispose()`. Es la vía recomendada para distribuir controles.
5. **i18n global**: `registerMessages(locale, messages)` en `core`, mezclado por debajo de `messages` de instancia; permite que un plugin aporte sus traducciones.
6. **Fallback**: si un campo `custom` referencia un control no registrado, `FormRender` muestra un marcador (`Personalizado: <type>`) en lugar de fallar.
7. **Paleta**: `FormBuilder` lista los controles registrados como botones extra; al añadirlos aplica `defaultField` (sin poder sobrescribir `id`/`name`) y genera `controlConfig.type`.

## Consecuencias

- Los plugins son objetos planos testeables y con limpieza explícita.
- El JSON permanece versionado y validable; no se necesita un registro de esquemas dinámico.
- La configuración global y la del campo se combinan de forma predecible.
