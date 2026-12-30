import type { CSSProperties } from 'react'

import type { FormField, FormValue, I18n } from '@conexys/form-builder-core'

/** Une clases CSS ignorando valores falsy. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

/** Id DOM estable para el control de un campo. */
export function fieldInputId(formId: string, field: FormField): string {
  return `${formId}-${field.id}`.replace(/[^a-zA-Z0-9_-]/g, '-')
}

/** Texto visible de la etiqueta, resolviendo `labelKey` con i18n. */
export function labelText(field: FormField, i18n: I18n): string {
  if (field.labelKey) {
    return i18n.t(field.labelKey, undefined, field.label ?? field.labelKey) || field.name
  }
  return field.label ?? field.name
}

/** Texto de contenido para header/paragraph (sin caer al `name`). */
export function displayText(field: FormField, i18n: I18n): string {
  if (field.labelKey) {
    return i18n.t(field.labelKey, undefined, field.label ?? field.labelKey)
  }
  return field.label ?? field.description ?? ''
}

/** Convierte un valor de formulario en cadena para inputs controlados. */
export function valueAsString(value: FormValue | undefined): string {
  if (value === undefined || value === null) {
    return ''
  }
  if (Array.isArray(value)) {
    return value.join(', ')
  }
  return String(value)
}

/** Convierte un valor de formulario en array de cadenas. */
export function valueAsArray(value: FormValue | undefined): string[] {
  if (Array.isArray(value)) {
    return value
  }
  if (typeof value === 'string' && value.length > 0) {
    return [value]
  }
  return []
}

/**
 * Convierte una declaración CSS en texto (`color: red; margin-top: 4px`) en el
 * objeto `style` de React. Los nombres de propiedad se pasan a camelCase.
 */
export function styleFromString(style?: string): CSSProperties | undefined {
  if (!style) {
    return undefined
  }
  const result: Record<string, string> = {}
  for (const declaration of style.split(';')) {
    const separator = declaration.indexOf(':')
    if (separator === -1) {
      continue
    }
    const rawProperty = declaration.slice(0, separator).trim()
    const value = declaration.slice(separator + 1).trim()
    if (!rawProperty || !value) {
      continue
    }
    const property = rawProperty.startsWith('--')
      ? rawProperty
      : rawProperty.toLowerCase().replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
    result[property] = value
  }
  return Object.keys(result).length > 0 ? (result as CSSProperties) : undefined
}
