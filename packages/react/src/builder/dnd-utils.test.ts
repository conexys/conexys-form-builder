import { describe, expect, it } from 'vitest'

import { CANVAS_DROPPABLE_ID, resolveDrop } from './dnd-utils'

const ids = ['a', 'b', 'c']

describe('resolveDrop', () => {
  it('añade desde la paleta antes del campo sobrevolado', () => {
    expect(resolveDrop({ from: 'palette', type: 'text' }, 'b', ids)).toEqual({
      kind: 'add',
      type: 'text',
      index: 1,
    })
  })

  it('añade al final si se suelta en el lienzo o en un id desconocido', () => {
    expect(resolveDrop({ from: 'palette', type: 'select' }, CANVAS_DROPPABLE_ID, ids)).toEqual({
      kind: 'add',
      type: 'select',
      index: 3,
    })
    expect(resolveDrop({ from: 'palette', type: 'select' }, 'no-existe', ids)).toEqual({
      kind: 'add',
      type: 'select',
      index: 3,
    })
  })

  it('propaga controlType en controles registrados de la paleta', () => {
    expect(
      resolveDrop({ from: 'palette', type: 'custom', controlType: 'rating' }, CANVAS_DROPPABLE_ID, ids),
    ).toEqual({ kind: 'add', type: 'custom', controlType: 'rating', index: 3 })
  })

  it('no hace nada si no hay destino', () => {
    expect(resolveDrop({ from: 'palette', type: 'text' }, null, ids)).toBeNull()
    expect(resolveDrop({ from: 'palette', type: 'text' }, undefined, ids)).toBeNull()
  })

  it('mueve un campo del lienzo a la posición del campo sobrevolado', () => {
    expect(resolveDrop({ from: 'canvas', id: 'a' }, 'c', ids)).toEqual({
      kind: 'move',
      id: 'a',
      toIndex: 2,
    })
    expect(resolveDrop({ from: 'canvas', id: 'c' }, 'a', ids)).toEqual({
      kind: 'move',
      id: 'c',
      toIndex: 0,
    })
  })

  it('ignora soltar un campo sobre sí mismo, sobre el lienzo o sobre ids desconocidos', () => {
    expect(resolveDrop({ from: 'canvas', id: 'a' }, 'a', ids)).toBeNull()
    expect(resolveDrop({ from: 'canvas', id: 'a' }, CANVAS_DROPPABLE_ID, ids)).toBeNull()
    expect(resolveDrop({ from: 'canvas', id: 'a' }, 'no-existe', ids)).toBeNull()
    expect(resolveDrop({ from: 'canvas', id: 'no-existe' }, 'a', ids)).toBeNull()
  })
})
