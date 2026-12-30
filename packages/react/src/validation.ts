import type { FormDefinition, FormField, FormValue, FormValues, I18n } from '@conexys/form-builder-core'

/** Errores de validación indexados por `name` del campo. */
export type FormErrorMap = Record<string, string>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isEmpty(value: FormValue | undefined): boolean {
  if (value === undefined || value === null) {
    return true
  }
  if (typeof value === 'string') {
    return value.trim().length === 0
  }
  if (Array.isArray(value)) {
    return value.length === 0
  }
  return false
}

function isNumericField(field: FormField): boolean {
  return field.type === 'number' || (field.type === 'text' && field.subtype === 'range')
}

/**
 * Valida un único campo con las restricciones del modelo (equivalente a las
 * restricciones HTML5 que el renderer expone como atributos).
 */
export function validateField(
  field: FormField,
  value: FormValue | undefined,
  i18n: I18n,
): string | undefined {
  if (
    field.type === 'header' ||
    field.type === 'paragraph' ||
    field.type === 'button' ||
    field.type === 'file' ||
    field.type === 'custom' ||
    field.type === 'hidden'
  ) {
    return undefined
  }

  if (field.required === true) {
    if (field.type === 'checkbox') {
      if (value !== true) {
        return i18n.t('validation.required')
      }
    } else if (isEmpty(value)) {
      return i18n.t('validation.required')
    }
  }

  if (isEmpty(value)) {
    return undefined
  }

  if (isNumericField(field)) {
    const numeric = typeof value === 'number' ? value : Number(value)
    if (Number.isNaN(numeric)) {
      return i18n.t('validation.number')
    }
    const comparable = field as { min?: number; max?: number }
    if (comparable.min !== undefined && numeric < comparable.min) {
      return i18n.t('validation.min', { min: comparable.min })
    }
    if (comparable.max !== undefined && numeric > comparable.max) {
      return i18n.t('validation.max', { max: comparable.max })
    }
    return undefined
  }

  if (field.type === 'text' || field.type === 'textarea') {
    const text = typeof value === 'string' ? value : String(value)
    if (field.minLength !== undefined && text.length < field.minLength) {
      return i18n.t('validation.minLength', { min: field.minLength })
    }
    if (field.maxLength !== undefined && text.length > field.maxLength) {
      return i18n.t('validation.maxLength', { max: field.maxLength })
    }
    if (field.type === 'text') {
      if (field.pattern !== undefined && field.pattern.length > 0) {
        try {
          if (!new RegExp(field.pattern).test(text)) {
            return i18n.t('validation.pattern')
          }
        } catch {
          // Un patrón inválido no debe bloquear el formulario.
        }
      }
      if (field.subtype === 'email' && !EMAIL_PATTERN.test(text)) {
        return i18n.t('validation.email')
      }
      if (field.subtype === 'url') {
        try {
          new URL(text)
        } catch {
          return i18n.t('validation.url')
        }
      }
    }
    return undefined
  }

  if (field.type === 'date') {
    const text = String(value)
    if (field.min !== undefined && text < field.min) {
      return i18n.t('validation.min', { min: field.min })
    }
    if (field.max !== undefined && text > field.max) {
      return i18n.t('validation.max', { max: field.max })
    }
    return undefined
  }

  if (field.type === 'autocomplete' && field.requireValidOption === true) {
    const text = String(value)
    if (!field.values.some((option) => option.value === text)) {
      return i18n.t('validation.option')
    }
  }

  return undefined
}

/** Valida todos los campos con datos de la definición. */
export function validateValues(definition: FormDefinition, values: FormValues, i18n: I18n): FormErrorMap {
  const errors: FormErrorMap = {}
  for (const field of definition.fields) {
    const error = validateField(field, values[field.name], i18n)
    if (error !== undefined) {
      errors[field.name] = error
    }
  }
  return errors
}
