import { describe, expect, it } from 'vitest'

import { createI18n, parseField } from '@conexys/form-builder-core'

import { validateField, validateValues } from './validation'

const i18n = createI18n('es')

describe('validateField', () => {
  it('valida requeridos en texto y checkbox', () => {
    const email = parseField({ type: 'text', subtype: 'email', name: 'email', required: true })
    expect(validateField(email, '', i18n)).toBe('Este campo es obligatorio')
    expect(validateField(email, '   ', i18n)).toBe('Este campo es obligatorio')
    expect(validateField(email, 'a@b.co', i18n)).toBeUndefined()

    const checkbox = parseField({ type: 'checkbox', name: 'acepto', required: true })
    expect(validateField(checkbox, false, i18n)).toBe('Este campo es obligatorio')
    expect(validateField(checkbox, true, i18n)).toBeUndefined()
  })

  it('valida longitudes, patrón, email y url', () => {
    const username = parseField({
      type: 'text',
      name: 'username',
      minLength: 3,
      maxLength: 6,
      pattern: '^[a-z]+$',
    })
    expect(validateField(username, 'ab', i18n)).toBe('Mínimo 3 caracteres')
    expect(validateField(username, 'abcdefg', i18n)).toBe('Máximo 6 caracteres')
    expect(validateField(username, 'ABC', i18n)).toBe('El formato no es válido')
    expect(validateField(username, 'abc', i18n)).toBeUndefined()

    const email = parseField({ type: 'text', subtype: 'email', name: 'email' })
    expect(validateField(email, 'no-es-email', i18n)).toBe('Introduce un correo electrónico válido')
    expect(validateField(email, 'ana@example.com', i18n)).toBeUndefined()

    const url = parseField({ type: 'text', subtype: 'url', name: 'web' })
    expect(validateField(url, 'no-url', i18n)).toBe('Introduce una URL válida')
    expect(validateField(url, 'https://example.com', i18n)).toBeUndefined()
  })

  it('ignora patrones inválidos en la definición', () => {
    const field = parseField({ type: 'text', name: 'x', pattern: '[(' })
    expect(validateField(field, 'cualquiera', i18n)).toBeUndefined()
  })

  it('valida números y rangos con min/max', () => {
    const number = parseField({ type: 'number', name: 'edad', min: 18, max: 99 })
    expect(validateField(number, 17, i18n)).toBe('El valor mínimo es 18')
    expect(validateField(number, 100, i18n)).toBe('El valor máximo es 99')
    expect(validateField(number, 30, i18n)).toBeUndefined()
    expect(validateField(number, 'abc', i18n)).toBe('Introduce un número válido')

    const range = parseField({ type: 'text', subtype: 'range', name: 'r', min: 0, max: 10 })
    expect(validateField(range, '11', i18n)).toBe('El valor máximo es 10')
    expect(validateField(range, '5', i18n)).toBeUndefined()
  })

  it('valida fechas con min/max', () => {
    const date = parseField({ type: 'date', name: 'fecha', min: '2020-01-01', max: '2030-12-31' })
    expect(validateField(date, '2019-12-31', i18n)).toBe('El valor mínimo es 2020-01-01')
    expect(validateField(date, '2031-01-01', i18n)).toBe('El valor máximo es 2030-12-31')
    expect(validateField(date, '2025-06-01', i18n)).toBeUndefined()
  })

  it('valida grupos, select y autocomplete', () => {
    const group = parseField({
      type: 'checkbox-group',
      name: 'extras',
      required: true,
      values: [{ label: 'A', value: 'a' }],
    })
    expect(validateField(group, [], i18n)).toBe('Este campo es obligatorio')
    expect(validateField(group, ['a'], i18n)).toBeUndefined()

    const select = parseField({
      type: 'select',
      name: 'estado',
      required: true,
      values: [{ label: 'Activo', value: 'active' }],
    })
    expect(validateField(select, '', i18n)).toBe('Este campo es obligatorio')
    expect(validateField(select, 'active', i18n)).toBeUndefined()

    const autocomplete = parseField({
      type: 'autocomplete',
      name: 'ciudad',
      requireValidOption: true,
      values: [{ label: 'Madrid', value: 'Madrid' }],
    })
    expect(validateField(autocomplete, 'Oviedo', i18n)).toBe('Selecciona una opción válida')
    expect(validateField(autocomplete, 'Madrid', i18n)).toBeUndefined()
  })

  it('no valida campos sin datos ni customs/files', () => {
    expect(
      validateField(parseField({ type: 'header', name: 'h', label: 'H', required: true }), '', i18n),
    ).toBeUndefined()
    expect(validateField(parseField({ type: 'file', name: 'f', required: true }), null, i18n)).toBeUndefined()
    expect(validateField(parseField({ type: 'custom', name: 'c', required: true }), '', i18n)).toBeUndefined()
    expect(validateField(parseField({ type: 'hidden', name: 't', required: true }), '', i18n)).toBeUndefined()
  })
})

describe('validateValues', () => {
  it('acumula errores por nombre y omite campos estáticos', () => {
    const definition = {
      version: 1 as const,
      fields: [
        parseField({ type: 'text', name: 'email', subtype: 'email', required: true }),
        parseField({ type: 'checkbox', name: 'acepto', required: true }),
        parseField({ type: 'header', name: 'cabecera', label: 'Hola' }),
      ],
    }
    const errors = validateValues(definition, { email: '', acepto: false, cabecera: '' }, i18n)
    expect(Object.keys(errors)).toEqual(['email', 'acepto'])
    expect(errors.email).toBe('Este campo es obligatorio')
    expect(errors.acepto).toBe('Este campo es obligatorio')
  })
})
