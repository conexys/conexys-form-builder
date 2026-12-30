import { afterEach, describe, expect, it } from 'vitest'

import {
  getControl,
  getRegisteredControls,
  registerControl,
  unregisterControl,
  type ControlDefinition,
} from './registry'

function definition(type: string, overrides: Partial<ControlDefinition> = {}): ControlDefinition {
  return {
    type,
    component: () => null,
    ...overrides,
  }
}

afterEach(() => {
  unregisterControl('rating')
  unregisterControl('rating-v2')
})

describe('registro de controles', () => {
  it('registra, obtiene y lista controles en orden', () => {
    registerControl(definition('rating', { label: 'Valoración' }))
    registerControl(definition('rating-v2', { label: 'Valoración v2' }))

    expect(getControl('rating')).toMatchObject({ type: 'rating', label: 'Valoración' })
    expect(getControl('no-existe')).toBeUndefined()
    expect(getRegisteredControls().map((item) => item.type)).toEqual(['rating', 'rating-v2'])
  })

  it('reemplaza si se registra el mismo type y se puede quitar', () => {
    registerControl(definition('rating', { label: 'Viejo' }))
    registerControl(definition('rating', { label: 'Nuevo' }))
    expect(getRegisteredControls()).toHaveLength(1)
    expect(getControl('rating')?.label).toBe('Nuevo')

    unregisterControl('rating')
    expect(getControl('rating')).toBeUndefined()
    expect(getRegisteredControls()).toHaveLength(0)
  })
})
