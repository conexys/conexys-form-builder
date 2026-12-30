import { describe, expect, it } from 'vitest'

import { DEFINITION_VERSION, REACT_PACKAGE, createFormStore, parseDefinition } from './index'

describe('@conexys/form-builder', () => {
  it('reexporta la API de schema y core', () => {
    expect(DEFINITION_VERSION).toBe(1)
    expect(REACT_PACKAGE).toBe('@conexys/form-builder')

    const definition = parseDefinition([{ type: 'text', name: 'email', subtype: 'email' }])
    const store = createFormStore(definition)
    expect(store.getState().definition.fields[0]).toMatchObject({ id: 'email', subtype: 'email' })
  })
})
