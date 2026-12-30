import { describe, expect, it, vi } from 'vitest'

import { DefinitionError, type FormField } from '@conexys/form-builder-schema'

import { FormStoreError, createFormStore, type FormBuilderEvent } from './index'

function textField(id: string, extra: Record<string, unknown> = {}): FormField {
  return { type: 'text', id, name: id, ...extra } as FormField
}

function selectField(id: string): FormField {
  return {
    type: 'select',
    id,
    name: id,
    values: [{ label: 'Sí', value: 'si' }],
  }
}

describe('createFormStore', () => {
  it('arranca vacío y admite una definición inicial (incluido array plano)', () => {
    const empty = createFormStore()
    expect(empty.getState()).toEqual({
      definition: { version: 1, fields: [] },
      selectedId: null,
      canUndo: false,
      canRedo: false,
    })

    const store = createFormStore([{ type: 'text', name: 'email' }])
    expect(store.getState().definition.fields[0]).toMatchObject({ id: 'email', name: 'email' })
  })

  it('addField añade en orden, emite eventos y permite undo/redo', () => {
    const store = createFormStore()
    const events: FormBuilderEvent[] = []
    store.subscribe((_, event) => {
      if (event) events.push(event)
    })

    const field = store.addField(textField('a'))
    store.addField(textField('b'), 0)
    store.addField(textField('c'), 99)

    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['b', 'a', 'c'])
    expect(field.id).toBe('a')
    expect(events.filter((e) => e.type === 'field:add')).toHaveLength(3)
    expect(events.some((e) => e.type === 'form:change')).toBe(true)
    expect(store.canUndo()).toBe(true)

    expect(store.undo()).toBe(true)
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['b', 'a'])
    expect(store.canRedo()).toBe(true)

    expect(store.redo()).toBe(true)
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['b', 'a', 'c'])
    expect(store.redo()).toBe(false)
  })

  it('rechaza ids duplicados y campos inválidos', () => {
    const store = createFormStore([textField('a')])
    expect(() => store.addField(textField('a'))).toThrow(FormStoreError)
    try {
      store.addField(textField('a'))
    } catch (error) {
      expect((error as FormStoreError).code).toBe('DUPLICATE_FIELD_ID')
    }
    expect(() =>
      store.addField({ type: 'text', id: 'x', name: 'x', subtype: 'inventado' } as unknown as FormField),
    ).toThrow(DefinitionError)
  })

  it('removeField quita el campo, limpia la selección y notifica', () => {
    const store = createFormStore([textField('a'), textField('b')])
    store.selectField('a')
    const events: FormBuilderEvent[] = []
    store.subscribe((_, event) => {
      if (event) events.push(event)
    })

    const removed = store.removeField('a')
    expect(removed.id).toBe('a')
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['b'])
    expect(store.getState().selectedId).toBeNull()
    expect(events.map((e) => e.type)).toEqual(['field:remove', 'field:select', 'form:change'])

    expect(() => store.removeField('no-existe')).toThrow(/No existe ningún campo/)
  })

  it('moveField reordena, acota índices y emite from/to', () => {
    const store = createFormStore([textField('a'), textField('b'), textField('c')])
    const events: FormBuilderEvent[] = []
    store.subscribe((_, event) => {
      if (event) events.push(event)
    })

    store.moveField('a', 2)
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['b', 'c', 'a'])
    expect(events.find((e) => e.type === 'field:move')).toMatchObject({
      type: 'field:move',
      from: 0,
      to: 2,
    })

    store.moveField('b', -10)
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['b', 'c', 'a'])

    store.moveField('b', 0)
    expect(events.filter((e) => e.type === 'field:move')).toHaveLength(1)

    store.moveField('a', 99)
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['b', 'c', 'a'])
  })

  it('updateField aplica parches, valida y agrupa con mergeKey', () => {
    const store = createFormStore([textField('a'), textField('b')])
    store.updateField('a', { label: 'Primero' })
    expect(store.getState().definition.fields[0]).toMatchObject({ label: 'Primero' })
    expect(() => store.updateField('a', { subtype: 'inventado' })).toThrow(DefinitionError)
    expect(() => store.updateField('nope', { label: 'x' })).toThrow(/No existe/)

    store.updateField('b', { label: 'B' }, { mergeKey: 'edit:b' })
    store.updateField('b', { label: 'BB' }, { mergeKey: 'edit:b' })
    store.updateField('b', { label: 'BBB' }, { mergeKey: 'edit:b' })
    expect(store.getState().definition.fields[1]).toMatchObject({ label: 'BBB' })

    store.undo()
    expect(store.getState().definition.fields[1]?.label).toBeUndefined()
    store.undo()
    expect(store.getState().definition.fields[0]?.label).toBeUndefined()
    expect(store.undo()).toBe(false)
  })

  it('updateField cambia de tipo si el parche es válido', () => {
    const store = createFormStore([textField('a')])
    store.updateField('a', { type: 'select', values: [{ label: 'Uno', value: '1' }] } as Partial<FormField>)
    expect(store.getState().definition.fields[0]).toMatchObject({
      type: 'select',
      values: [{ label: 'Uno', value: '1' }],
    })
  })

  it('duplicateField inserta la copia justo después con id y name únicos', () => {
    const store = createFormStore([textField('a'), selectField('s')])
    const copy = store.duplicateField('a')
    expect(copy).toMatchObject({ id: 'a-copy', name: 'a_copy' })
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['a', 'a-copy', 's'])

    const copy2 = store.duplicateField('a', 'otro')
    expect(copy2.id).toBe('otro')
    expect(() => store.duplicateField('a', 'otro')).toThrow(FormStoreError)

    store.duplicateField('s')
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual([
      'a',
      'otro',
      'a-copy',
      's',
      's-copy',
    ])
  })

  it('reorderFields reordena, añade los ausentes al final y valida ids', () => {
    const store = createFormStore([textField('a'), textField('b'), textField('c')])
    store.reorderFields(['c', 'a'])
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['c', 'a', 'b'])

    store.reorderFields(['c', 'a', 'b'])
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['c', 'a', 'b'])

    expect(() => store.reorderFields(['nope'])).toThrow(FormStoreError)
  })

  it('setFields reemplaza la definición y clearFields la vacía', () => {
    const store = createFormStore()
    store.selectField(null)
    store.setFields([textField('x'), textField('y')])
    expect(store.getState().definition.fields.map((f) => f.id)).toEqual(['x', 'y'])

    store.selectField('x')
    const events: FormBuilderEvent[] = []
    store.subscribe((_, event) => {
      if (event) events.push(event)
    })
    store.clearFields()
    expect(store.getState().definition.fields).toEqual([])
    expect(store.getState().selectedId).toBeNull()
    expect(events.map((e) => e.type)).toEqual(['form:clear', 'form:change'])

    store.clearFields()
    expect(events).toHaveLength(2)
  })

  it('reset reemplaza la definición y limpia historial y selección', () => {
    const store = createFormStore([textField('a')])
    store.selectField('a')
    store.addField(textField('b'))
    const events: FormBuilderEvent[] = []
    store.subscribe((_, event) => {
      if (event) events.push(event)
    })

    store.reset([textField('c')])
    expect(store.getState()).toMatchObject({
      selectedId: null,
      canUndo: false,
      canRedo: false,
    })
    expect(store.getState().definition.fields.map((field) => field.id)).toEqual(['c'])
    expect(events).toEqual([{ type: 'form:change', definition: store.getState().definition }])

    store.reset()
    expect(store.getState().definition.fields).toEqual([])
  })

  it('selectField notifica y valida el id', () => {
    const store = createFormStore([textField('a')])
    const listener = vi.fn()
    store.subscribe(listener)

    store.selectField('a')
    store.selectField('a')
    expect(store.getState().selectedId).toBe('a')
    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener.mock.calls[0]?.[1]).toEqual({ type: 'field:select', id: 'a' })

    expect(() => store.selectField('nope')).toThrow(FormStoreError)
    store.selectField(null)
    expect(store.getState().selectedId).toBeNull()
  })

  it('respeta historyLimit y permite desactivar el historial', () => {
    const limited = createFormStore(undefined, { historyLimit: 2 })
    limited.addField(textField('a'))
    limited.addField(textField('b'))
    limited.addField(textField('c'))
    expect(limited.undo()).toBe(true)
    expect(limited.undo()).toBe(true)
    expect(limited.undo()).toBe(false)
    expect(limited.getState().definition.fields.map((f) => f.id)).toEqual(['a'])

    const noHistory = createFormStore(undefined, { historyLimit: 0 })
    noHistory.addField(textField('a'))
    expect(noHistory.canUndo()).toBe(false)
    expect(noHistory.undo()).toBe(false)
    expect(noHistory.redo()).toBe(false)
  })

  it('undo/redo mantienen la selección válida', () => {
    const store = createFormStore()
    store.addField(textField('a'))
    store.selectField('a')
    store.addField(textField('b'))
    store.undo()
    expect(store.getState().selectedId).toBe('a')
    store.undo()
    expect(store.getState().selectedId).toBeNull()
  })

  it('subscribe devuelve una función para desuscribirse y destroy limpia los listeners', () => {
    const store = createFormStore()
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)
    store.addField(textField('a'))
    expect(listener).toHaveBeenCalled()
    const calls = listener.mock.calls.length
    unsubscribe()
    store.addField(textField('b'))
    expect(listener).toHaveBeenCalledTimes(calls)

    store.subscribe(listener)
    store.destroy()
    store.addField(textField('c'))
    expect(listener).toHaveBeenCalledTimes(calls)
  })
})
