import { generateUniqueId, generateUniqueName, parseField } from '@conexys/form-builder-core'
import type { FieldType, FormDefinition, FormField, I18n } from '@conexys/form-builder-core'

/** Tipos que aparecen en la paleta del editor, en orden. */
export const PALETTE_TYPES: readonly FieldType[] = [
  'text',
  'textarea',
  'select',
  'checkbox-group',
  'radio-group',
  'checkbox',
  'date',
  'file',
  'number',
  'autocomplete',
  'hidden',
  'header',
  'paragraph',
  'button',
  'custom',
]

/** Icono textual de cada tipo para la paleta y el overlay de arrastre. */
export const PALETTE_ICONS: Readonly<Record<FieldType, string>> = {
  text: 'T',
  textarea: '≣',
  select: '▾',
  'checkbox-group': '☑',
  'radio-group': '◉',
  checkbox: '☐',
  date: '◷',
  file: '📎',
  number: '#',
  autocomplete: '⌕',
  hidden: '👁',
  header: 'H',
  paragraph: '¶',
  button: '▭',
  custom: '⚙',
}

/**
 * Crea un campo nuevo con valores por defecto razonables, listo para insertar
 * en la definición. El `id` y el `name` son únicos dentro de la definición.
 */
export function createDefaultField(type: FieldType, definition: FormDefinition, i18n: I18n): FormField {
  const id = generateUniqueId(definition, type)
  const name = generateUniqueName(definition, type.replace(/-/g, '_'))
  const field: Record<string, unknown> = {
    id,
    type,
    name,
    label: i18n.t(type),
  }

  switch (type) {
    case 'text':
      field.subtype = 'text'
      break
    case 'date':
      field.subtype = 'date'
      break
    case 'number':
      field.subtype = 'number'
      break
    case 'header':
      field.subtype = 'h2'
      break
    case 'paragraph':
      field.subtype = 'p'
      break
    case 'button':
      field.subtype = 'button'
      break
    case 'checkbox':
      field.checked = false
      break
    case 'select':
    case 'radio-group':
    case 'checkbox-group':
    case 'autocomplete':
      field.values = [
        { label: i18n.t('option', { n: 1 }), value: `${name}-option-1` },
        { label: i18n.t('option', { n: 2 }), value: `${name}-option-2` },
      ]
      break
    case 'custom':
      field.controlConfig = {}
      break
    default:
      break
  }

  return parseField(field)
}
