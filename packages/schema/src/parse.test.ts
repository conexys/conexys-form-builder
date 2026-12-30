import { describe, expect, it } from 'vitest'

import {
  DEFINITION_VERSION,
  DefinitionError,
  migrateDefinition,
  parseDefinition,
  parseField,
  safeParseDefinition,
  type TextField,
} from './index'

describe('parseDefinition', () => {
  it('devuelve una definición vacía para null, undefined o array vacío', () => {
    expect(parseDefinition(undefined)).toEqual({ version: 1, fields: [] })
    expect(parseDefinition(null)).toEqual({ version: 1, fields: [] })
    expect(parseDefinition([])).toEqual({ version: 1, fields: [] })
  })

  it('parsea el envelope canónico y aplica defaults por tipo', () => {
    const definition = parseDefinition({
      version: 1,
      meta: { name: 'contacto', title: 'Contacto' },
      fields: [
        { type: 'text', name: 'nombre' },
        { type: 'date', name: 'fecha' },
        { type: 'number', name: 'edad' },
        { type: 'header', name: 'cabecera', label: 'Hola' },
        { type: 'paragraph', name: 'parrafo', label: 'Texto' },
        { type: 'button', name: 'enviar', label: 'Enviar' },
        { type: 'checkbox', name: 'acepto' },
      ],
    })

    expect(definition.version).toBe(DEFINITION_VERSION)
    expect(definition.meta).toEqual({ name: 'contacto', title: 'Contacto' })
    expect(definition.fields).toHaveLength(7)
    expect(definition.fields[0]).toMatchObject({ id: 'nombre', name: 'nombre', subtype: 'text' })
    expect(definition.fields[1]).toMatchObject({ subtype: 'date' })
    expect(definition.fields[2]).toMatchObject({ subtype: 'number' })
    expect(definition.fields[3]).toMatchObject({ subtype: 'h2' })
    expect(definition.fields[4]).toMatchObject({ subtype: 'p' })
    expect(definition.fields[5]).toMatchObject({ subtype: 'button' })
    expect(definition.fields[6]).toMatchObject({ checked: false })
  })

  it('acepta un array plano de campos, genera id/name y desduplica ids', () => {
    const definition = parseDefinition([
      { type: 'text', name: 'email' },
      { type: 'text', name: 'email' },
      { type: 'text', id: 'solo-id' },
      { type: 'text' },
    ])

    expect(definition.fields.map((field) => field.id)).toEqual(['email', 'email-2', 'solo-id', 'field-4'])
    expect(definition.fields[1]?.name).toBe('email')
    expect(definition.fields[2]?.name).toBe('solo-id')
    expect(definition.fields[3]?.name).toBe('field-4')
  })

  it('acepta JSON en texto y falla con un error legible si no es JSON', () => {
    const definition = parseDefinition('[{"type":"text","name":"a"}]')
    expect(definition.fields[0]?.name).toBe('a')

    expect(() => parseDefinition('{no es json')).toThrow(DefinitionError)
    try {
      parseDefinition('{no es json')
    } catch (error) {
      const definitionError = error as DefinitionError
      expect(definitionError.issues[0]?.code).toBe('invalid_json')
      expect(definitionError.issues[0]?.path).toBe('')
    }
  })

  it('rechaza entradas que no son objeto ni array', () => {
    expect(() => parseDefinition(42)).toThrow(/Se esperaba un objeto/)
    expect(() => parseDefinition('42')).toThrow(/Se esperaba un objeto/)
    expect(() => parseDefinition({ foo: 'bar' })).toThrow(/Se esperaba un objeto/)
    expect(() => parseDefinition({ version: 1, fields: 'nope' })).toThrow(DefinitionError)
  })

  it('normaliza valores: strings, números, valores ausentes y opciones parciales', () => {
    const definition = parseDefinition([
      { type: 'select', name: 'pais', values: ['ES', 'FR'] },
      { type: 'radio-group', name: 'estado', values: [{ value: 1, selected: true }, { label: 'Dos' }] },
      { type: 'checkbox-group', name: 'extras' },
      { type: 'autocomplete', name: 'ciudad', values: [{ label: 'Madrid', value: 'MAD' }] },
    ])

    expect(definition.fields[0]).toMatchObject({
      values: [
        { label: 'ES', value: 'ES' },
        { label: 'FR', value: 'FR' },
      ],
    })
    expect(definition.fields[1]).toMatchObject({
      values: [
        { label: '1', value: '1', selected: true },
        { label: 'Dos', value: 'Dos' },
      ],
    })
    expect(definition.fields[2]).toMatchObject({ values: [] })
    expect(definition.fields[3]).toMatchObject({ values: [{ label: 'Madrid', value: 'MAD' }] })
  })

  it('informa de errores con ruta legible', () => {
    try {
      parseDefinition([
        { type: 'text', name: 'ok' },
        { type: 'no-existe', name: 'malo' },
      ])
      throw new Error('Debió lanzar')
    } catch (error) {
      const definitionError = error as DefinitionError
      expect(definitionError).toBeInstanceOf(DefinitionError)
      expect(definitionError.issues.some((issue) => issue.path.startsWith('fields[1]'))).toBe(true)
    }

    try {
      parseDefinition([{ type: 'select', name: 's', values: [{ value: 'a' }, 42] }])
      throw new Error('Debió lanzar')
    } catch (error) {
      const definitionError = error as DefinitionError
      expect(definitionError.issues.some((issue) => issue.path.startsWith('fields[0].values[1]'))).toBe(true)
    }

    try {
      parseDefinition({ version: 1, fields: [], meta: 'no' })
      throw new Error('Debió lanzar')
    } catch (error) {
      const definitionError = error as DefinitionError
      expect(definitionError.issues[0]?.path).toBe('meta')
    }
  })

  it('safeParseDefinition devuelve éxito o error sin lanzar', () => {
    const ok = safeParseDefinition([{ type: 'text', name: 'a' }])
    expect(ok.success).toBe(true)

    const ko = safeParseDefinition([{ type: 'nope', name: 'a' }])
    expect(ko.success).toBe(false)
    if (!ko.success) {
      expect(ko.error).toBeInstanceOf(DefinitionError)
      expect(ko.error.issues.length).toBeGreaterThan(0)
    }
  })

  it('parseField valida un campo y lo normaliza', () => {
    const field = parseField({ type: 'text', name: 'email', subtype: 'email', required: true }) as TextField
    expect(field).toMatchObject({ id: 'email', name: 'email', subtype: 'email', required: true })

    expect(() => parseField({ type: 'text', name: 'x', subtype: 'inventado' })).toThrow(/field\.subtype/)
    expect(() => parseField('no')).toThrow(DefinitionError)
  })
})

describe('migrateDefinition', () => {
  it('migra de versión 0 a 1', () => {
    const migrated = migrateDefinition({ version: 0, fields: [] })
    expect(migrated.version).toBe(1)
  })

  it('acepta objetos sin versión como versión actual', () => {
    const migrated = migrateDefinition({ fields: [] })
    expect(migrated.version).toBe(1)
  })

  it('rechaza versiones futuras, inválidas o sin migración', () => {
    expect(() => migrateDefinition({ version: 99, fields: [] })).toThrow(/no soportada/)
    expect(() => migrateDefinition({ version: 'uno', fields: [] })).toThrow(/número entero/)
    expect(() => migrateDefinition({ version: -1, fields: [] })).toThrow(/número entero/)

    try {
      migrateDefinition({ version: 99, fields: [] })
    } catch (error) {
      expect((error as DefinitionError).issues[0]?.code).toBe('unsupported_version')
    }
  })
})
