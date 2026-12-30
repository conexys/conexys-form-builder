/**
 * @packageDocumentation
 * Punto de entrada público de `@conexys/form-builder`.
 *
 * Reexporta la API de `core` y `schema`, y expone el renderer de formularios:
 * `<FormRender />`, `useFormRender` y utilidades de validación.
 */

export * from '@conexys/form-builder-core'

export { FormRender } from './FormRender'
export type { FormRenderLayout, FormRenderProps, FormRenderRef } from './FormRender'
export { useFormRender } from './hooks/useFormRender'
export type { UseFormRenderParams, UseFormRenderResult } from './hooks/useFormRender'
export { validateField, validateValues } from './validation'
export type { FormErrorMap } from './validation'

/** Identificador del paquete público. */
export const REACT_PACKAGE = '@conexys/form-builder'
