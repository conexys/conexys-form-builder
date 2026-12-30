import { parseField, type FormDefinition, type FormField } from '@conexys/form-builder-schema'

import { FormStoreError } from './errors'

/** Localiza un campo por `id`. */
export function findField(
  definition: FormDefinition,
  id: string,
): { field: FormField; index: number } | undefined {
  const index = definition.fields.findIndex((field) => field.id === id)
  if (index === -1) {
    return undefined
  }
  return { field: definition.fields[index] as FormField, index }
}

function requireField(definition: FormDefinition, id: string): { field: FormField; index: number } {
  const found = findField(definition, id)
  if (!found) {
    throw new FormStoreError('FIELD_NOT_FOUND', `No existe ningún campo con id "${id}".`)
  }
  return found
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** Busca un id libre a partir de una base (`base`, `base-2`, `base-3`, …). */
export function generateUniqueId(definition: FormDefinition, base: string): string {
  const used = new Set(definition.fields.map((field) => field.id))
  if (!used.has(base)) {
    return base
  }
  let suffix = 2
  while (used.has(`${base}-${suffix}`)) {
    suffix += 1
  }
  return `${base}-${suffix}`
}

/** Busca un `name` libre a partir de una base (`base`, `base_2`, `base_3`, …). */
export function generateUniqueName(definition: FormDefinition, base: string): string {
  const used = new Set(definition.fields.map((field) => field.name))
  if (!used.has(base)) {
    return base
  }
  let suffix = 2
  while (used.has(`${base}_${suffix}`)) {
    suffix += 1
  }
  return `${base}_${suffix}`
}

/** Añade un campo (validado) en la posición indicada. */
export function addField(definition: FormDefinition, field: FormField, index?: number): FormDefinition {
  const parsed = parseField(field)
  if (definition.fields.some((existing) => existing.id === parsed.id)) {
    throw new FormStoreError('DUPLICATE_FIELD_ID', `Ya existe un campo con id "${parsed.id}".`)
  }
  const at = clamp(index ?? definition.fields.length, 0, definition.fields.length)
  const fields = [...definition.fields.slice(0, at), parsed, ...definition.fields.slice(at)]
  return { ...definition, fields }
}

/** Elimina un campo por `id`. */
export function removeField(definition: FormDefinition, id: string): FormDefinition {
  const { index } = requireField(definition, id)
  return { ...definition, fields: definition.fields.filter((_, position) => position !== index) }
}

/** Mueve un campo a una nueva posición (índice final, acotado a la lista). */
export function moveField(definition: FormDefinition, id: string, toIndex: number): FormDefinition {
  const { field, index } = requireField(definition, id)
  const target = clamp(toIndex, 0, definition.fields.length - 1)
  if (target === index) {
    return definition
  }
  const fields = definition.fields.filter((_, position) => position !== index)
  fields.splice(target, 0, field)
  return { ...definition, fields }
}

/** Aplica un parche a un campo, revalidando el resultado completo. */
export function updateField(
  definition: FormDefinition,
  id: string,
  patch: Partial<FormField>,
): FormDefinition {
  const { field, index } = requireField(definition, id)
  const merged = parseField({ ...field, ...patch, id: field.id })
  const fields = definition.fields.map((current, position) => (position === index ? merged : current))
  return { ...definition, fields }
}

/** Reordena los campos según la lista de ids. Los no listados se conservan al final. */
export function reorderFields(definition: FormDefinition, ids: readonly string[]): FormDefinition {
  const byId = new Map(definition.fields.map((field) => [field.id, field]))
  const ordered: FormField[] = []
  for (const id of ids) {
    const field = byId.get(id)
    if (!field) {
      throw new FormStoreError('INVALID_ORDER', `No existe ningún campo con id "${id}".`)
    }
    if (!ordered.includes(field)) {
      ordered.push(field)
    }
  }
  for (const field of definition.fields) {
    if (!ordered.includes(field)) {
      ordered.push(field)
    }
  }
  if (ordered.every((field, position) => field === definition.fields[position])) {
    return definition
  }
  return { ...definition, fields: ordered }
}

/** Vacía la lista de campos. */
export function clearFields(definition: FormDefinition): FormDefinition {
  if (definition.fields.length === 0) {
    return definition
  }
  return { ...definition, fields: [] }
}
