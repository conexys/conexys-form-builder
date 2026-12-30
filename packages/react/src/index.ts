/**
 * @packageDocumentation
 * Punto de entrada público de `@conexys/form-builder`.
 *
 * Reexporta la API de `core` y `schema`, y expone:
 * - `<FormRender />`, `useFormRender` y validación (F2)
 * - `<FormBuilder />` y utilidades del editor (F3–F5)
 * - Registro y plugins de controles personalizados (`registerControl`, `controlPlugin`) (F4–F5)
 */

export * from '@conexys/form-builder-core'

export { FormRender } from './FormRender'
export type { FormRenderLayout, FormRenderProps, FormRenderRef } from './FormRender'
export { useFormRender } from './hooks/useFormRender'
export type { UseFormRenderParams, UseFormRenderResult } from './hooks/useFormRender'
export { validateField, validateValues } from './validation'
export type { FormErrorMap } from './validation'

export { FormBuilder } from './builder/FormBuilder'
export type {
  BuilderDevice,
  BuilderView,
  FormBuilderActionButton,
  FormBuilderOptions,
  FormBuilderProps,
  FormBuilderRef,
  FormTemplate,
} from './builder/types'
export { createDefaultField, PALETTE_ICONS, PALETTE_TYPES } from './builder/defaults'
export type {
  TypeUserAttrs,
  UserAttrDefinition,
  UserAttrOption,
  UserAttrType,
  UserAttrsMap,
} from './builder/user-attrs'
export type {
  TypeUserEvents,
  UserEventContext,
  UserEventHandlers,
  UserEventName,
} from './builder/user-events'

export { getControl, getRegisteredControls, registerControl, unregisterControl } from './controls/registry'
export type { ControlComponentProps, ControlConfigMap, ControlDefinition } from './controls/registry'
export { controlPlugin } from './controls/plugin'
export type { ControlPlugin, ControlPluginApi } from './controls/plugin'

/** Identificador del paquete público. */
export const REACT_PACKAGE = '@conexys/form-builder'
