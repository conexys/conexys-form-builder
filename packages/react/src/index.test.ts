import { describe, expect, it } from 'vitest'

import { DEFINITION_VERSION, REACT_PACKAGE } from './index'

describe('@conexys/form-builder', () => {
  it('reexporta la versión del esquema', () => {
    expect(DEFINITION_VERSION).toBe(1)
  })

  it('expone el identificador del paquete público', () => {
    expect(REACT_PACKAGE).toBe('@conexys/form-builder')
  })
})
