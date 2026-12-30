import type { FieldType } from '@conexys/form-builder-core'

/** Id del droppable que representa el lienzo completo. */
export const CANVAS_DROPPABLE_ID = 'cfb-canvas'

/**
 * Origen de un arrastre: un control de la paleta (incluidos controles
 * registrados con `registerControl`) o un campo del lienzo.
 */
export type DragSource =
  { from: 'palette'; type: FieldType; controlType?: string } | { from: 'canvas'; id: string }

/** Acción resultante de soltar un arrastre sobre el lienzo o un campo. */
export type DropAction =
  | { kind: 'add'; type: FieldType; controlType?: string; index: number }
  | { kind: 'move'; id: string; toIndex: number }

/**
 * Traduce el fin de un arrastre a una acción del store.
 * - Desde la paleta: añade antes del campo sobrevolado, o al final si se suelta en el lienzo.
 * - Desde el lienzo: mueve el campo a la posición del campo sobrevolado.
 */
export function resolveDrop(
  source: DragSource,
  overId: string | null | undefined,
  fieldIds: readonly string[],
): DropAction | null {
  if (overId === null || overId === undefined) {
    return null
  }

  if (source.from === 'palette') {
    const overIndex = overId === CANVAS_DROPPABLE_ID ? -1 : fieldIds.indexOf(overId)
    const index = overIndex === -1 ? fieldIds.length : overIndex
    return source.controlType !== undefined
      ? { kind: 'add', type: source.type, controlType: source.controlType, index }
      : { kind: 'add', type: source.type, index }
  }

  if (overId === CANVAS_DROPPABLE_ID || overId === source.id) {
    return null
  }
  const fromIndex = fieldIds.indexOf(source.id)
  const toIndex = fieldIds.indexOf(overId)
  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
    return null
  }
  return { kind: 'move', id: source.id, toIndex }
}
