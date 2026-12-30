import { TEXT_SUBTYPES } from './constants'

/**
 * Formato de componentes de aplicaciones existentes: array de objetos con
 * `component` (`inputtext`, `inputpassword`, `select`, …), `items` con
 * `{ item, textitem }` y metadatos propios de la app (`permission`, `check`,
 * `style`, `url`, …).
 */
export interface ComponentFormOptions {
  /** Traducciones para labels que son claves i18n (p. ej. `login.email`). */
  messages?: Record<string, string>
}

const TEXT_SUBTYPE_SET: ReadonlySet<string> = new Set(TEXT_SUBTYPES)

const CONSUMED_KEYS = new Set([
  'id',
  'name',
  'label',
  'type',
  'required',
  'className',
  'minlength',
  'maxlength',
  'items',
  'validatetype',
])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** ¿Es un array en el formato de componentes de una app existente? */
export function isComponentForm(input: unknown): input is Record<string, unknown>[] {
  return (
    Array.isArray(input) &&
    input.length > 0 &&
    input.every((item) => isRecord(item) && typeof item.component === 'string')
  )
}

function looksLikeMessageKey(value: string): boolean {
  return /^[A-Za-z][\w-]*(?:\.[\w-]+)+$/.test(value)
}

function toText(value: unknown): string {
  return typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value)
}

function mapItems(items: unknown): Record<string, unknown>[] {
  if (!Array.isArray(items)) {
    return []
  }
  const mapped: Record<string, unknown>[] = []
  for (const item of items) {
    if (typeof item === 'string') {
      mapped.push({ label: item, value: item })
      continue
    }
    if (!isRecord(item)) {
      continue
    }
    if ('item' in item || 'textitem' in item) {
      const value = toText(item.item ?? item.value ?? item.textitem)
      const label = toText(item.textitem ?? item.label ?? item.item ?? item.value)
      mapped.push({ label, value })
      continue
    }
    const value = toText(item.value ?? item.label)
    const label = toText(item.label ?? item.value)
    mapped.push({ label, value })
  }
  return mapped
}

/**
 * Convierte un array en formato de componentes al formato canónico **sin validar**.
 * El resultado se pasa por `parseDefinition` para normalizar y validar.
 */
export function mapComponentFields(
  input: readonly Record<string, unknown>[],
  options: ComponentFormOptions = {},
): Record<string, unknown>[] {
  return input.map((raw, index) => mapComponentField(raw, index, options))
}

function mapComponentField(
  raw: Record<string, unknown>,
  index: number,
  options: ComponentFormOptions,
): Record<string, unknown> {
  const component = toText(raw.component)
  const validatetype = toText(raw.validatetype)
  const field: Record<string, unknown> = {}

  if (typeof raw.name === 'string' && raw.name.length > 0) {
    field.name = raw.name
  }
  if (typeof raw.label === 'string') {
    field.label = raw.label
    if (looksLikeMessageKey(raw.label)) {
      field.labelKey = raw.label
      const translated = options.messages?.[raw.label]
      if (translated) {
        field.label = translated
      }
    }
  }
  if (typeof raw.required === 'boolean') {
    field.required = raw.required
  }
  if (typeof raw.className === 'string' && raw.className.length > 0) {
    field.className = raw.className
  }
  if (typeof raw.minlength === 'number') {
    field.minLength = raw.minlength
  }
  if (typeof raw.maxlength === 'number') {
    field.maxLength = raw.maxlength
  }

  switch (component) {
    case 'inputtext': {
      if (validatetype === 'number') {
        field.type = 'number'
      } else {
        field.type = 'text'
        field.subtype = TEXT_SUBTYPE_SET.has(validatetype) ? validatetype : 'text'
      }
      if (typeof raw.autocomplete === 'string') {
        field.autocomplete = raw.autocomplete
      }
      break
    }
    case 'inputpassword': {
      field.type = 'text'
      field.subtype = 'password'
      if (typeof raw.autocomplete === 'string') {
        field.autocomplete = raw.autocomplete
      }
      break
    }
    case 'inputckeditor':
    case 'inputtextarea':
    case 'textarea': {
      field.type = 'textarea'
      break
    }
    case 'select':
    case 'dropdown': {
      field.type = 'select'
      field.values = mapItems(raw.items)
      break
    }
    case 'checkbox': {
      field.type = 'checkbox'
      break
    }
    case 'radio': {
      field.type = 'radio-group'
      field.values = mapItems(raw.items)
      break
    }
    case 'file': {
      field.type = 'file'
      break
    }
    case 'date': {
      field.type = 'date'
      break
    }
    case 'number': {
      field.type = 'number'
      break
    }
    case 'hidden': {
      field.type = 'hidden'
      break
    }
    case 'header': {
      field.type = 'header'
      break
    }
    case 'paragraph': {
      field.type = 'paragraph'
      break
    }
    case 'button': {
      field.type = 'button'
      break
    }
    default: {
      field.type = 'custom'
      field.controlConfig = { component }
      break
    }
  }

  const attrs: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(raw)) {
    if (CONSUMED_KEYS.has(key)) {
      continue
    }
    if (key === 'autocomplete' && field.type === 'text') {
      continue
    }
    if (key === 'id' && typeof value === 'string') {
      field.id = value
      continue
    }
    attrs[key] = value
  }
  if (typeof raw.type === 'string' && attrs.legacyType === undefined) {
    attrs.legacyType = raw.type
  }
  if (component === 'inputckeditor' && attrs.editor === undefined) {
    attrs.editor = 'ckeditor'
  }
  if (Object.keys(attrs).length > 0) {
    field.attrs = attrs
  }

  if (field.id === undefined) {
    const base = typeof field.name === 'string' && field.name.length > 0 ? field.name : `field-${index + 1}`
    field.id = base
  }

  return field
}
