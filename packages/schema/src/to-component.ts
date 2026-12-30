import { parseDefinition } from './parse'
import type { FormDefinition, FormField } from './schema'

/** Campo exportado en formato de componentes de aplicación. */
export type ComponentFormField = Record<string, unknown>

function inferComponent(field: FormField): string {
  switch (field.type) {
    case 'text':
      return field.subtype === 'password' ? 'inputpassword' : 'inputtext'
    case 'textarea':
      return typeof field.attrs?.component === 'string' ? field.attrs.component : 'textarea'
    case 'checkbox-group':
      return 'checkbox'
    case 'radio-group':
      return 'radio'
    case 'custom':
      return typeof field.controlConfig?.component === 'string' ? field.controlConfig.component : 'custom'
    default:
      return field.type
  }
}

function defaultLegacyType(field: FormField): string {
  if (field.type === 'text' && field.subtype === 'password') {
    return 'passwordnorm'
  }
  if (
    field.type === 'text' ||
    field.type === 'textarea' ||
    field.type === 'select' ||
    field.type === 'header' ||
    field.type === 'paragraph' ||
    field.type === 'button'
  ) {
    return 'text'
  }
  return field.type
}

function toComponentField(field: FormField): ComponentFormField {
  const attrs: Record<string, unknown> = { ...(field.attrs ?? {}) }
  const component = typeof attrs.component === 'string' ? attrs.component : inferComponent(field)
  const legacyType = typeof attrs.legacyType === 'string' ? attrs.legacyType : defaultLegacyType(field)
  delete attrs.component
  delete attrs.legacyType

  const out: ComponentFormField = { ...attrs }
  out.component = component
  out.name = field.name
  out.type = legacyType

  const label = field.labelKey ?? field.label
  if (label !== undefined) {
    out.label = label
  }
  if (field.required === true) {
    out.required = true
  }
  if (field.className !== undefined) {
    out.className = field.className
  }

  if (field.type === 'text' || field.type === 'textarea') {
    if (field.minLength !== undefined) {
      out.minlength = field.minLength
    }
    if (field.maxLength !== undefined) {
      out.maxlength = field.maxLength
    }
  }

  if (field.type === 'text') {
    if (field.autocomplete !== undefined) {
      out.autocomplete = field.autocomplete
    }
    if (field.subtype !== undefined && field.subtype !== 'text' && field.subtype !== 'password') {
      out.validatetype = field.subtype
    }
  }

  if (
    field.type === 'select' ||
    field.type === 'checkbox-group' ||
    field.type === 'radio-group' ||
    field.type === 'autocomplete' ||
    field.type === 'checkbox'
  ) {
    if (field.values !== undefined) {
      out.items = field.values.map((option) => ({ item: option.value, textitem: option.label }))
    }
  }

  if (field.type !== 'custom' && 'value' in field && field.value !== undefined && field.value !== '') {
    out.value = field.value
  }

  return out
}

/**
 * Exporta una definición canónica al formato de componentes de aplicación
 * (`component`, `name`, `label`, `items: [{ item, textitem }]`, metadatos de la
 * app en el nivel superior). Es el inverso aproximado de `fromComponentForm`.
 */
export function toComponentForm(definition: FormDefinition): ComponentFormField[] {
  const parsed = parseDefinition(definition)
  return parsed.fields.map(toComponentField)
}
