import { DEFINITION_VERSION } from './constants'
import { DefinitionError, issuesFromZod, type DefinitionIssue } from './errors'
import { isComponentForm, mapComponentFields, type ComponentFormOptions } from './legacy'
import { migrateDefinition } from './migrations'
import {
  definitionMetaSchema,
  definitionSchema,
  fieldSchema,
  type FormDefinition,
  type FormDefinitionMeta,
  type FormField,
} from './schema'

/** Resultado de un parseo seguro. */
export type SafeParseResult<T> = { success: true; data: T } | { success: false; error: DefinitionError }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function uniqueId(base: string, used: Set<string>): string {
  if (!used.has(base)) {
    used.add(base)
    return base
  }
  let suffix = 2
  while (used.has(`${base}-${suffix}`)) {
    suffix += 1
  }
  const id = `${base}-${suffix}`
  used.add(id)
  return id
}

function normalizeOption(raw: unknown): unknown {
  if (typeof raw === 'string') {
    return { label: raw, value: raw }
  }
  if (!isRecord(raw)) {
    return raw
  }
  const value = raw.value ?? raw.label
  const label = raw.label ?? raw.value
  return {
    ...raw,
    ...(value !== undefined ? { value: String(value) } : {}),
    ...(label !== undefined ? { label: String(label) } : {}),
  }
}

function normalizeValues(values: unknown): unknown {
  if (!Array.isArray(values)) {
    return []
  }
  return values.map(normalizeOption)
}

function defaultSubtype(type: unknown): string | undefined {
  switch (type) {
    case 'text':
      return 'text'
    case 'date':
      return 'date'
    case 'number':
      return 'number'
    case 'header':
      return 'h2'
    case 'paragraph':
      return 'p'
    case 'button':
      return 'button'
    default:
      return undefined
  }
}

function normalizeField(raw: unknown, index: number, usedIds: Set<string>): unknown {
  if (!isRecord(raw)) {
    return raw
  }
  const field: Record<string, unknown> = { ...raw }

  const rawName =
    typeof field.name === 'string' && field.name.trim().length > 0 ? field.name.trim() : undefined
  const rawId = typeof field.id === 'string' && field.id.trim().length > 0 ? field.id.trim() : undefined
  const id = uniqueId(rawId ?? rawName ?? `field-${index + 1}`, usedIds)
  field.id = id
  field.name = rawName ?? rawId ?? id

  const subtype = defaultSubtype(field.type)
  if (subtype !== undefined && (field.subtype === undefined || field.subtype === '')) {
    field.subtype = subtype
  }

  if (
    field.type === 'select' ||
    field.type === 'checkbox-group' ||
    field.type === 'radio-group' ||
    field.type === 'autocomplete'
  ) {
    field.values = normalizeValues(field.values)
  } else if (field.type === 'checkbox') {
    if (field.checked === undefined) {
      field.checked = false
    }
    if (field.values !== undefined) {
      field.values = normalizeValues(field.values)
    }
  }

  return field
}

interface Prepared {
  definition: FormDefinition
}

function prepare(input: unknown): Prepared {
  let value = input

  if (typeof value === 'string') {
    try {
      value = JSON.parse(value) as unknown
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'texto no válido'
      throw new DefinitionError([
        { path: '', message: `El texto no es un JSON válido: ${reason}`, code: 'invalid_json' },
      ])
    }
  }

  if (value === undefined || value === null) {
    value = []
  }

  let envelope: Record<string, unknown>

  if (Array.isArray(value)) {
    if (isComponentForm(value)) {
      envelope = { version: DEFINITION_VERSION, fields: mapComponentFields(value) }
    } else {
      envelope = { version: DEFINITION_VERSION, fields: value }
    }
  } else if (isRecord(value)) {
    if (!('fields' in value)) {
      throw new DefinitionError([
        {
          path: '',
          message: 'Se esperaba un objeto { version, fields } o un array de campos.',
          code: 'invalid_definition',
        },
      ])
    }
    envelope = migrateDefinition(value)
  } else {
    throw new DefinitionError([
      {
        path: '',
        message: 'Se esperaba un objeto { version, fields } o un array de campos.',
        code: 'invalid_definition',
      },
    ])
  }

  const rawFields = envelope.fields
  if (!Array.isArray(rawFields)) {
    throw new DefinitionError([
      { path: 'fields', message: '`fields` debe ser un array de campos.', code: 'invalid_type' },
    ])
  }

  const usedIds = new Set<string>()
  const issues: DefinitionIssue[] = []
  const fields: FormField[] = []

  rawFields.forEach((rawField, index) => {
    const normalized = normalizeField(rawField, index, usedIds)
    const parsed = fieldSchema.safeParse(normalized)
    if (parsed.success) {
      fields.push(parsed.data)
    } else {
      issues.push(...issuesFromZod(parsed.error, `fields[${index}]`))
    }
  })

  if (issues.length > 0) {
    throw new DefinitionError(issues)
  }

  let meta: FormDefinitionMeta | undefined
  if (envelope.meta !== undefined) {
    const metaResult = definitionMetaSchema.safeParse(envelope.meta)
    if (!metaResult.success) {
      throw new DefinitionError(issuesFromZod(metaResult.error, 'meta'))
    }
    meta = metaResult.data
  }

  const candidate: Record<string, unknown> = { version: DEFINITION_VERSION, fields }
  if (meta !== undefined) {
    candidate.meta = meta
  }

  const final = definitionSchema.safeParse(candidate)
  if (!final.success) {
    throw new DefinitionError(issuesFromZod(final.error))
  }

  return { definition: final.data }
}

/** Parsea y valida una definición. Lanza `DefinitionError` si no es válida. */
export function parseDefinition(input: unknown): FormDefinition {
  return prepare(input).definition
}

/** Parsea sin lanzar: devuelve `{ success, data }` o `{ success: false, error }`. */
export function safeParseDefinition(input: unknown): SafeParseResult<FormDefinition> {
  try {
    return { success: true, data: parseDefinition(input) }
  } catch (error) {
    if (error instanceof DefinitionError) {
      return { success: false, error }
    }
    throw error
  }
}

/** Normaliza y valida un único campo. */
export function parseField(input: unknown, index = 0): FormField {
  const normalized = normalizeField(input, index, new Set())
  const result = fieldSchema.safeParse(normalized)
  if (!result.success) {
    throw new DefinitionError(issuesFromZod(result.error, 'field'))
  }
  return result.data
}

/**
 * Convierte un formulario en formato de componentes (array con `component`) a la
 * definición canónica. Azúcar sobre `parseDefinition` que fuerza la detección.
 */
export function fromComponentForm(
  input: readonly Record<string, unknown>[],
  options: ComponentFormOptions = {},
): FormDefinition {
  return parseDefinition({ version: DEFINITION_VERSION, fields: mapComponentFields(input, options) })
}
