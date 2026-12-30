import {
  parseDefinition,
  toComponentForm,
  type FormDefinition,
  type FormField,
} from '@conexys/form-builder-schema'

import type { FormValue, FormValues } from './types'

/** Opciones de serialización. */
export interface SerializeOptions {
  /** Indenta el JSON con 2 espacios. */
  pretty?: boolean
}

/** Serializa una definición a JSON (validada y normalizada). */
export function serializeDefinition(definition: FormDefinition, options: SerializeOptions = {}): string {
  const parsed = parseDefinition(definition)
  return JSON.stringify(parsed, null, options.pretty ? 2 : undefined)
}

/**
 * Serializa una definición al formato de componentes de aplicación
 * (`component`, `items: [{ item, textitem }]`, metadatos de la app en el nivel superior).
 */
export function serializeComponentForm(definition: FormDefinition, options: SerializeOptions = {}): string {
  return JSON.stringify(toComponentForm(definition), null, options.pretty ? 2 : undefined)
}

function defaultValueForField(field: FormField): FormValue | undefined {
  switch (field.type) {
    case 'header':
    case 'paragraph':
    case 'button':
      return undefined
    case 'checkbox':
      return field.checked ?? false
    case 'checkbox-group':
      return field.values.filter((option) => option.selected).map((option) => option.value)
    case 'radio-group':
      return field.values.find((option) => option.selected)?.value ?? ''
    case 'select':
      if (field.multiple === true) {
        return field.values.filter((option) => option.selected).map((option) => option.value)
      }
      return field.values.find((option) => option.selected)?.value ?? ''
    case 'number':
      return field.value ?? ''
    case 'hidden':
    case 'autocomplete':
    case 'date':
    case 'text':
    case 'textarea':
      return field.value ?? ''
    case 'file':
      return null
    case 'custom':
      return typeof field.value === 'string' ||
        typeof field.value === 'number' ||
        typeof field.value === 'boolean'
        ? field.value
        : ''
    default:
      return undefined
  }
}

/**
 * Valores iniciales de un formulario a partir de una definición.
 * Incluye solo campos con datos (excluye header, paragraph y button).
 */
export function getFormData(definition: FormDefinition): FormValues {
  const data: FormValues = {}
  for (const field of definition.fields) {
    const value = defaultValueForField(field)
    if (value !== undefined) {
      data[field.name] = value
    }
  }
  return data
}
