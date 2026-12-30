import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { fromComponentForm, parseDefinition } from './index'

function readExample(name: string): unknown {
  const url = new URL(`../../../examples/${name}`, import.meta.url)
  return JSON.parse(readFileSync(url, 'utf8')) as unknown
}

describe('ejemplos del repositorio', () => {
  it('el formulario de registro mejorado es una definición válida', () => {
    const definition = parseDefinition(readExample('registro.json'))
    expect(definition.meta).toEqual({ name: 'registro', title: 'Registro de usuario' })
    expect(definition.fields).toHaveLength(8)
    expect(definition.fields[0]).toMatchObject({ id: 'email', type: 'text', subtype: 'email' })
    expect(definition.fields[6]).toMatchObject({ id: 'user_type', type: 'select' })
  })

  it('el formulario legacy se migra al modelo canónico', () => {
    const definition = fromComponentForm(readExample('registro-legacy.json') as Record<string, unknown>[])
    expect(definition.fields).toHaveLength(8)
    expect(definition.fields[2]).toMatchObject({ subtype: 'password', attrs: { showPasswordToggle: true } })
    expect(definition.fields[6]).toMatchObject({
      type: 'select',
      values: [
        { label: 'SI', value: 'si' },
        { label: 'NO', value: 'no' },
      ],
    })
  })

  it('la plantilla de contacto es una definición válida', () => {
    const definition = parseDefinition(readExample('plantilla-contacto.json'))
    expect(definition.meta).toEqual({ name: 'contacto', title: 'Contacto' })
    expect(definition.fields.map((field) => field.name)).toEqual(['nombre', 'email', 'mensaje', 'enviar'])
  })
})
