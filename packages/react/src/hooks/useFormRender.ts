import { useCallback, useMemo, useState } from 'react'
import type { FormEvent } from 'react'

import { createI18n, getFormData, parseDefinition } from '@conexys/form-builder-core'
import type {
  FormDefinition,
  FormField,
  FormValue,
  FormValues,
  I18n,
  I18nOverrides,
} from '@conexys/form-builder-core'

import { validateField as validateFieldValue, validateValues, type FormErrorMap } from '../validation'

/** Parámetros de `useFormRender`. */
export interface UseFormRenderParams {
  definition: FormDefinition
  /** Valores controlados. Si se pasan, el hook no mantiene estado propio. */
  values?: FormValues
  /** Valores iniciales en modo no controlado (se mezclan con `getFormData`). */
  defaultValues?: FormValues
  /** Errores externos por campo (p. ej. del servidor). */
  errors?: FormErrorMap
  locale?: string
  messages?: I18nOverrides
  onChange?: (values: FormValues, fieldName: string) => void
  onFieldChange?: (name: string, value: FormValue, field: FormField) => void
  onSubmit?: (values: FormValues, event?: FormEvent<HTMLFormElement>) => void
  onInvalid?: (errors: FormErrorMap) => void
}

/** Resultado de `useFormRender`. */
export interface UseFormRenderResult {
  definition: FormDefinition
  i18n: I18n
  values: FormValues
  errors: FormErrorMap
  setValue(name: string, value: FormValue): void
  validateField(name: string): string | undefined
  validate(): FormErrorMap
  clearErrors(): void
  handleSubmit(event?: FormEvent<HTMLFormElement>): boolean
  reset(nextValues?: FormValues): void
}

function withoutKey(map: FormErrorMap, key: string): FormErrorMap {
  if (!(key in map)) {
    return map
  }
  const next = { ...map }
  delete next[key]
  return next
}

/**
 * Estado, validación y envío de un formulario a partir de una definición.
 * Se usa internamente en `<FormRender />` y puede consumirse directo para
 * construir renderers propios.
 */
export function useFormRender(params: UseFormRenderParams): UseFormRenderResult {
  const {
    definition: definitionInput,
    values: controlledValues,
    defaultValues,
    errors: externalErrors,
    locale = 'es',
    messages,
    onChange,
    onFieldChange,
    onSubmit,
    onInvalid,
  } = params

  const definition = useMemo(() => parseDefinition(definitionInput), [definitionInput])
  const i18n = useMemo(() => createI18n(locale, messages), [locale, messages])

  const [internalValues, setInternalValues] = useState<FormValues>(() => ({ ...(defaultValues ?? {}) }))
  const [internalErrors, setInternalErrors] = useState<FormErrorMap>({})

  const isControlled = controlledValues !== undefined

  // Los valores vigentes se derivan: defaults de la definición + cambios del usuario
  // (solo de campos que siguen existiendo). Así los cambios de definición se reflejan
  // sin efectos ni estado duplicado.
  const currentValues = useMemo<FormValues>(() => {
    if (controlledValues !== undefined) {
      return controlledValues
    }
    const defaults = getFormData(definition)
    const names = new Set(definition.fields.map((field) => field.name))
    const next: FormValues = { ...defaults }
    for (const [name, value] of Object.entries(internalValues)) {
      if (names.has(name)) {
        next[name] = value
      }
    }
    return next
  }, [controlledValues, definition, internalValues])

  const setValue = useCallback(
    (name: string, value: FormValue) => {
      const next = { ...currentValues, [name]: value }
      if (!isControlled) {
        setInternalValues(next)
      }
      setInternalErrors((previous) => withoutKey(previous, name))
      const field = definition.fields.find((candidate) => candidate.name === name)
      onChange?.(next, name)
      if (field) {
        onFieldChange?.(name, value, field)
      }
    },
    [currentValues, definition, isControlled, onChange, onFieldChange],
  )

  const validateSingle = useCallback(
    (name: string): string | undefined => {
      const field = definition.fields.find((candidate) => candidate.name === name)
      if (!field) {
        return undefined
      }
      const error = validateFieldValue(field, currentValues[name], i18n)
      setInternalErrors((previous) => {
        if (error === undefined) {
          return withoutKey(previous, name)
        }
        if (previous[name] === error) {
          return previous
        }
        return { ...previous, [name]: error }
      })
      return error
    },
    [currentValues, definition, i18n],
  )

  const validate = useCallback((): FormErrorMap => {
    const result = validateValues(definition, currentValues, i18n)
    setInternalErrors(result)
    return result
  }, [currentValues, definition, i18n])

  const clearErrors = useCallback(() => {
    setInternalErrors({})
  }, [])

  const handleSubmit = useCallback(
    (event?: FormEvent<HTMLFormElement>): boolean => {
      event?.preventDefault()
      const validationErrors = validateValues(definition, currentValues, i18n)
      setInternalErrors(validationErrors)
      const allErrors: FormErrorMap = { ...validationErrors, ...(externalErrors ?? {}) }
      if (Object.keys(allErrors).length > 0) {
        onInvalid?.(allErrors)
        return false
      }
      onSubmit?.(currentValues, event)
      return true
    },
    [currentValues, definition, externalErrors, i18n, onSubmit, onInvalid],
  )

  const reset = useCallback(
    (nextValues?: FormValues) => {
      setInternalValues(nextValues ? { ...nextValues } : { ...(defaultValues ?? {}) })
      setInternalErrors({})
    },
    [defaultValues],
  )

  const errors = useMemo(
    () => ({ ...internalErrors, ...(externalErrors ?? {}) }),
    [internalErrors, externalErrors],
  )

  return {
    definition,
    i18n,
    values: currentValues,
    errors,
    setValue,
    validateField: validateSingle,
    validate,
    clearErrors,
    handleSubmit,
    reset,
  }
}
