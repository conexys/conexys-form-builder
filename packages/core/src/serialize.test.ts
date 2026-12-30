import { describe, expect, it } from 'vitest'

import { parseDefinition, type FormDefinition } from '@conexys/form-builder-schema'

import { getFormData, serializeDefinition } from './index'

const definition = parseDefinition([
  { type: 'text', name: 'nombre', value: 'Ana' },
  { type: 'textarea', name: 'bio', value: 'Hola' },
  {
    type: 'select',
    name: 'pais',
    values: [
      { label: 'España', value: 'es', selected: true },
      { label: 'Francia', value: 'fr' },
    ],
  },
  {
    type: 'select',
    name: 'lenguajes',
    multiple: true,
    values: [
      { label: 'TS', value: 'ts', selected: true },
      { label: 'JS', value: 'js' },
      { label: 'Go', value: 'go', selected: true },
    ],
  },
  {
    type: 'checkbox-group',
    name: 'extras',
    values: [
      { label: 'A', value: 'a', selected: true },
      { label: 'B', value: 'b' },
    ],
  },
  {
    type: 'radio-group',
    name: 'plan',
    values: [
      { label: 'Free', value: 'free' },
      { label: 'Pro', value: 'pro', selected: true },
    ],
  },
  { type: 'checkbox', name: 'acepto', checked: true },
  { type: 'date', name: 'fecha', value: '2026-12-30' },
  { type: 'file', name: 'cv' },
  { type: 'number', name: 'edad', value: 30 },
  { type: 'hidden', name: 'token', value: 'abc' },
  { type: 'autocomplete', name: 'ciudad', value: 'Madrid', values: [{ label: 'Madrid', value: 'mad' }] },
  { type: 'header', name: 'head', label: 'Título' },
  { type: 'paragraph', name: 'intro', label: 'Intro' },
  { type: 'button', name: 'enviar', label: 'Enviar' },
  { type: 'custom', name: 'widget', value: 'x' },
])

describe('serializeDefinition', () => {
  it('serializa en JSON compacto y en JSON legible', () => {
    const compact = serializeDefinition(definition)
    const pretty = serializeDefinition(definition, { pretty: true })

    expect(compact).not.toContain('\n')
    expect(pretty).toContain('\n')
    expect(parseDefinition(compact)).toEqual(definition)
    expect(JSON.parse(pretty)).toEqual(JSON.parse(compact))
  })

  it('normaliza/valida la definición antes de serializar', () => {
    const raw: FormDefinition = { version: 1, fields: [{ type: 'text', id: 'a', name: 'a' }] }
    expect(JSON.parse(serializeDefinition(raw))).toEqual({
      version: 1,
      fields: [{ id: 'a', name: 'a', type: 'text', subtype: 'text' }],
    })
  })
})

describe('getFormData', () => {
  it('devuelve los valores por defecto de los campos con datos', () => {
    expect(getFormData(definition)).toEqual({
      nombre: 'Ana',
      bio: 'Hola',
      pais: 'es',
      lenguajes: ['ts', 'go'],
      extras: ['a'],
      plan: 'pro',
      acepto: true,
      fecha: '2026-12-30',
      cv: null,
      edad: 30,
      token: 'abc',
      ciudad: 'Madrid',
      widget: 'x',
    })
  })

  it('omite header, paragraph y button, y usa cadenas vacías si no hay valor', () => {
    const data = getFormData(
      parseDefinition([
        { type: 'text', name: 't' },
        { type: 'select', name: 's', values: [{ label: 'A', value: 'a' }] },
        { type: 'radio-group', name: 'r', values: [{ label: 'A', value: 'a' }] },
        { type: 'checkbox-group', name: 'g', values: [{ label: 'A', value: 'a' }] },
        { type: 'checkbox', name: 'c' },
        { type: 'header', name: 'h', label: 'H' },
        { type: 'paragraph', name: 'p', label: 'P' },
        { type: 'button', name: 'b', label: 'B' },
      ]),
    )
    expect(data).toEqual({
      t: '',
      s: '',
      r: '',
      g: [],
      c: false,
    })
  })
})
