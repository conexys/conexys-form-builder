import { describe, expect, it } from 'vitest'

import { createI18n, parseDefinition } from '@conexys/form-builder-core'

import { PALETTE_TYPES, createDefaultField } from './defaults'

const i18n = createI18n('es')
const empty = parseDefinition([])

describe('createDefaultField', () => {
  it('crea un campo válido para cada tipo de la paleta', () => {
    for (const type of PALETTE_TYPES) {
      const field = createDefaultField(type, empty, i18n)
      expect(field.type).toBe(type)
      expect(field.id).toBe(type)
      expect(field.name).toBe(type.replace(/-/g, '_'))
      expect(field.label).toBe(i18n.t(type))
      expect(() => parseDefinition([field])).not.toThrow()
    }
  })

  it('genera opciones por defecto en los tipos con valores', () => {
    for (const type of ['select', 'radio-group', 'checkbox-group', 'autocomplete'] as const) {
      const field = createDefaultField(type, empty, i18n)
      expect(field).toMatchObject({
        values: [
          { label: 'Opción 1', value: `${type.replace(/-/g, '_')}-option-1` },
          { label: 'Opción 2', value: `${type.replace(/-/g, '_')}-option-2` },
        ],
      })
    }
  })

  it('asigna ids y names únicos cuando ya existen', () => {
    const first = createDefaultField('text', empty, i18n)
    const one = parseDefinition([first])
    const second = createDefaultField('text', one, i18n)
    expect(second.id).toBe('text-2')
    expect(second.name).toBe('text_2')

    const two = parseDefinition([first, second])
    const third = createDefaultField('text', two, i18n)
    expect(third.id).toBe('text-3')
    expect(third.name).toBe('text_3')
  })

  it('usa los valores por defecto específicos (checkbox, header, custom, button)', () => {
    expect(createDefaultField('checkbox', empty, i18n)).toMatchObject({ checked: false })
    expect(createDefaultField('header', empty, i18n)).toMatchObject({ subtype: 'h2' })
    expect(createDefaultField('paragraph', empty, i18n)).toMatchObject({ subtype: 'p' })
    expect(createDefaultField('button', empty, i18n)).toMatchObject({ subtype: 'button' })
    expect(createDefaultField('custom', empty, i18n)).toMatchObject({ controlConfig: {} })
    expect(createDefaultField('date', empty, i18n)).toMatchObject({ subtype: 'date' })
    expect(createDefaultField('number', empty, i18n)).toMatchObject({ subtype: 'number' })
  })
})
