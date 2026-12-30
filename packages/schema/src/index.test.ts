import { describe, expect, it } from 'vitest'

import { DEFINITION_VERSION } from './index'

describe('@conexys/form-builder-schema', () => {
  it('expone la versión del formato de definición', () => {
    expect(DEFINITION_VERSION).toBe(1)
  })
})
