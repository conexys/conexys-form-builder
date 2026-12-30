import { createContext, useContext } from 'react'

import type { FormField, FormValue, FormValues, I18n } from '@conexys/form-builder-core'

import type { ControlConfigMap } from './controls/registry'
import type { FormErrorMap } from './validation'

/** Contexto interno que comparten los campos de `<FormRender />`. */
export interface FormRenderContextValue {
  formId: string
  i18n: I18n
  values: FormValues
  errors: FormErrorMap
  disabled: boolean
  readOnly: boolean
  /** Configuración por tipo para controles personalizados. */
  controlConfig?: ControlConfigMap
  setValue(field: FormField, value: FormValue): void
  blurField(field: FormField): void
}

export const FormRenderContext = createContext<FormRenderContextValue | null>(null)

export function useFormRenderContext(): FormRenderContextValue {
  const value = useContext(FormRenderContext)
  if (!value) {
    throw new Error('useFormRenderContext debe usarse dentro de <FormRender />')
  }
  return value
}
