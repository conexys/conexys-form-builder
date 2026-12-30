import { describe, expect, it } from 'vitest'

import { createEventBus, createFormStore, getFormData, serializeDefinition } from './index'

describe('createEventBus', () => {
  it('emite a todos los listeners y permite desuscribir y limpiar', () => {
    const bus = createEventBus<{ type: string }>()
    const first = [] as string[]
    const second = [] as string[]
    const offFirst = bus.on((event) => first.push(event.type))
    bus.on((event) => second.push(event.type))

    expect(bus.size()).toBe(2)
    bus.emit({ type: 'a' })
    bus.emit({ type: 'b' })
    expect(first).toEqual(['a', 'b'])
    expect(second).toEqual(['a', 'b'])

    offFirst()
    bus.emit({ type: 'c' })
    expect(first).toEqual(['a', 'b'])
    expect(second).toEqual(['a', 'b', 'c'])
    expect(bus.size()).toBe(1)

    bus.clear()
    bus.emit({ type: 'd' })
    expect(second).toEqual(['a', 'b', 'c'])
    expect(bus.size()).toBe(0)
  })
})

describe('integración con el formulario de registro', () => {
  const registration = [
    { component: 'inputtext', name: 'email', label: 'login.email', validatetype: 'email', required: true },
    { component: 'inputtext', name: 'username', label: 'login.username', minlength: 5, maxlength: 20 },
    { component: 'inputpassword', name: 'password', label: 'login.password', required: true },
    { component: 'select', name: 'status', label: 'Estado', items: [{ item: 'active', textitem: 'Activo' }] },
  ]

  it('crea el store desde el formato de componentes, lo edita y lo serializa', () => {
    const store = createFormStore(registration)
    expect(store.getState().definition.fields.map((field) => field.type)).toEqual([
      'text',
      'text',
      'text',
      'select',
    ])

    store.updateField('email', { maxLength: 254 })
    store.moveField('status', 0)
    const json = serializeDefinition(store.getState().definition)
    const parsed = JSON.parse(json) as { version: number; fields: { id: string; maxLength?: number }[] }

    expect(parsed.version).toBe(1)
    expect(parsed.fields[0]?.id).toBe('status')
    expect(parsed.fields.find((field) => field.id === 'email')?.maxLength).toBe(254)
    expect(getFormData(store.getState().definition)).toMatchObject({ email: '', password: '', status: '' })
  })
})
