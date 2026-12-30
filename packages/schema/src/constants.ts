/** Versión actual del formato de definición serializado. */
export const DEFINITION_VERSION = 1 as const

/** Versión del formato de definición. */
export type DefinitionVersion = typeof DEFINITION_VERSION

/** Tipos de campo soportados por el modelo. */
export const FIELD_TYPES = [
  'text',
  'textarea',
  'select',
  'checkbox-group',
  'radio-group',
  'checkbox',
  'date',
  'file',
  'number',
  'hidden',
  'header',
  'paragraph',
  'button',
  'autocomplete',
  'custom',
] as const

/** Subtipos de `text`. */
export const TEXT_SUBTYPES = ['text', 'password', 'email', 'tel', 'url', 'color', 'range'] as const

/** Subtipos de `date`. */
export const DATE_SUBTYPES = ['date', 'time', 'datetime-local'] as const

/** Subtipos de `number`. */
export const NUMBER_SUBTYPES = ['number', 'range'] as const

/** Subtipos de `header`. */
export const HEADER_SUBTYPES = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const

/** Subtipos de `button`. */
export const BUTTON_SUBTYPES = ['submit', 'button', 'reset'] as const

/** Tipos que usan una lista de opciones (`values`). */
export const OPTION_FIELD_TYPES = ['select', 'checkbox-group', 'radio-group', 'autocomplete'] as const
