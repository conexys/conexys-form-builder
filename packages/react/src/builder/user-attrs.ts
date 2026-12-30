import type { FormField } from '@conexys/form-builder-core'

/** Tipos de input disponibles para un atributo de usuario. */
export type UserAttrType = 'text' | 'textarea' | 'number' | 'checkbox' | 'select'

/** Opción de un `typeUserAttrs` de tipo select. */
export interface UserAttrOption {
  label: string
  value: string
}

/** Definición de un atributo de usuario (`typeUserAttrs`). */
export interface UserAttrDefinition {
  /** Etiqueta visible en el panel de propiedades. */
  label: string
  /** Tipo de input (por defecto `text`). */
  type?: UserAttrType
  /** Valor por defecto al añadir un campo del tipo. */
  value?: unknown
  placeholder?: string
  description?: string
  /** Opciones para `type: 'select'` (lista o mapa `valor → etiqueta`). */
  options?: UserAttrOption[] | Record<string, string>
  /** Permite selección múltiple en `select`. */
  multiple?: boolean
  min?: number
  max?: number
  step?: number
}

/** Atributos personalizados por tipo de campo. */
export type UserAttrsMap = Record<string, UserAttrDefinition>

/** Mapa `tipo → atributos`; la clave `'*'` aplica a todos los tipos. */
export type TypeUserAttrs = Record<string, UserAttrsMap>

/** Devuelve las definiciones aplicables a un tipo (global `'*'` + tipo concreto). */
export function getUserAttrDefinitions(type: string, typeUserAttrs?: TypeUserAttrs): UserAttrsMap {
  if (!typeUserAttrs) {
    return {}
  }
  return { ...(typeUserAttrs['*'] ?? {}), ...(typeUserAttrs[type] ?? {}) }
}

/** Normaliza las opciones de un `select` a una lista `{ label, value }`. */
export function normalizeUserAttrOptions(options: UserAttrDefinition['options']): UserAttrOption[] {
  if (!options) {
    return []
  }
  if (Array.isArray(options)) {
    return [...options]
  }
  return Object.entries(options).map(([value, label]) => ({ label, value }))
}

/** Aplica los valores por defecto de `typeUserAttrs` a los `attrs` de un campo nuevo. */
export function applyUserAttrDefaults<T extends FormField>(
  field: T,
  type: string,
  typeUserAttrs?: TypeUserAttrs,
): T {
  const definitions = getUserAttrDefinitions(type, typeUserAttrs)
  const entries = Object.entries(definitions).filter(([, definition]) => definition.value !== undefined)
  if (entries.length === 0) {
    return field
  }
  const attrs: Record<string, unknown> = { ...(field.attrs ?? {}) }
  let changed = false
  for (const [key, definition] of entries) {
    if (!(key in attrs)) {
      attrs[key] = definition.value
      changed = true
    }
  }
  return changed ? ({ ...field, attrs } as T) : field
}
