# ADR-003 — `<FormRender />` controlado y valores derivados

- **Estado:** aceptada
- **Fecha:** 2026-12-30
- **Contexto:** F2 (`react`)

## Contexto

Necesitamos un renderer React con valores controlados/no controlados, validación accesible y sin duplicar estado ni usar efectos para derivar valores (la regla `react-hooks/set-state-in-effect` de eslint-plugin-react-hooks 7 lo prohíbe y provoca renders en cascada).

## Decisiones

1. **Componente controlado opcional**: si se pasa `values`, el estado vive en el consumidor; si no, el estado interno parte de `defaultValues` mezclados con `getFormData(definition)`.
2. **Valores derivados** en no controlado: `values = { ...getFormData(definition), ...cambiosInternosFiltradosPorCamposExistentes }`. Cambios de definición (campos nuevos/eliminados) se reflejan sin `useEffect` ni estado duplicado.
3. **Hook `useFormRender`**: concentra valores, validación, errores, envío y reset; `<FormRender />` es una capa de presentación y el hook se puede consumir para renderers propios.
4. **Validación propia**: `validateField`/`validateValues` implementan las restricciones del modelo (required, longitudes, patrón, email/url, min/max, fecha, opción válida y grupos) con mensajes i18n `validation.*`; el formulario usa `noValidate` por defecto para mostrar errores propios, con `nativeValidation` como opt-in.
5. **Errores**: internos (validación al enviar y al hacer blur; se limpian al escribir) + externos (`errors` del servidor); los externos bloquean el envío. `onInvalid` recibe el mapa combinado.
6. **Accesibilidad**: label/legend reales, `htmlFor`/`id`, `aria-required`, `aria-invalid`, `aria-describedby`, errores con `role="alert"`, foco visible y `prefers-reduced-motion`.
7. **Temas**: CSS con variables `--cfb-*` y clase `cfb-theme-<nombre>`; el CSS se distribuye como `@conexys/form-builder/styles.css`.
8. **Ficheros**: el input conserva los `File` reales; `values` guarda nombres de archivo (útil para required/UI) y el consumidor obtiene los archivos con `FormData(event.currentTarget)`.

## Consecuencias

- Un solo lugar (`useFormRender`) define la semántica de valores/validación para render y tests.
- Sin efectos de sincronización: menos renders y sin parpadeos.
- La validación es reproducible en tests y coincide con los atributos HTML expuestos.
