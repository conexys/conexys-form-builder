/**
 * @packageDocumentation
 * Punto de entrada público de `@conexys/form-builder`.
 *
 * Reexporta la API de `core` y `schema`, y expone:
 * - `<FormRender />`, `useFormRender` y validación (F2)
 * - `<FormBuilder />` y utilidades del editor (F3)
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
} from './builder/types'
export { createDefaultField, PALETTE_ICONS, PALETTE_TYPES } from './builder/defaults'

/** Identificador del paquete público. */
export const REACT_PACKAGE = '@conexys/form-builder'
