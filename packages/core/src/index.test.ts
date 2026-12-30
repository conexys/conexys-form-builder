import { describe, expect, it } from 'vitest'

import { CORE_PACKAGE, DEFINITION_VERSION } from './index'

describe('@conexys/form-builder-core', () => {
  it('reexporta la versión del esquema', () => {
    expect(DEFINITION_VERSION).toBe(1)
  })

  it('expone el identificador del paquete', () => {
    expect(CORE_PACKAGE).toBe('@conexys/form-builder-core')
  })
})
