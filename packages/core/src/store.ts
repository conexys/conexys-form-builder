import {
  parseDefinition,
  parseField,
  type FormDefinition,
  type FormField,
} from '@conexys/form-builder-schema'

import {
  addField as addFieldCommand,
  clearFields as clearFieldsCommand,
  findField,
  generateUniqueId,
  generateUniqueName,
  moveField as moveFieldCommand,
  removeField as removeFieldCommand,
  reorderFields as reorderFieldsCommand,
  updateField as updateFieldCommand,
} from './commands'
import { FormStoreError } from './errors'
import type {
  FormBuilderEvent,
  FormBuilderState,
  FormStore,
  FormStoreListener,
  FormStoreOptions,
} from './types'

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * Crea el store del editor.
 *
 * - Estado inmutable: cada cambio produce una nueva `FormDefinition`.
 * - Historial undo/redo con límite (`historyLimit`, por defecto 100).
 * - `updateField` admite `mergeKey` para agrupar cambios consecutivos (p. ej. teclear en un input).
 * - Eventos tipados por `subscribe(listener)`.
 */
export function createFormStore(initial?: unknown, options: FormStoreOptions = {}): FormStore {
  const historyLimit = Math.max(0, options.historyLimit ?? 100)
  let present: FormDefinition = initial === undefined ? { version: 1, fields: [] } : parseDefinition(initial)
  const past: FormDefinition[] = []
  let future: FormDefinition[] = []
  let selectedId: string | null = null
  let lastMergeKey: string | null = null
  const listeners = new Set<FormStoreListener>()

  let state: FormBuilderState = snapshot()

  function snapshot(): FormBuilderState {
    return {
      definition: present,
      selectedId,
      canUndo: past.length > 0,
      canRedo: future.length > 0,
    }
  }

  function emit(event: FormBuilderEvent): void {
    state = snapshot()
    for (const listener of [...listeners]) {
      listener(state, event)
    }
  }

  function ensureSelection(): void {
    if (selectedId !== null && !findField(present, selectedId)) {
      selectedId = null
    }
  }

  function commit(next: FormDefinition, events: FormBuilderEvent[], mergeKey?: string): void {
    if (next === present) {
      return
    }
    const merging = mergeKey !== undefined && mergeKey === lastMergeKey && past.length > 0
    if (!merging && historyLimit > 0) {
      past.push(present)
      if (past.length > historyLimit) {
        past.splice(0, past.length - historyLimit)
      }
    }
    present = next
    future = []
    lastMergeKey = mergeKey ?? null
    ensureSelection()
    for (const event of events) {
      emit(event)
    }
    emit({ type: 'form:change', definition: present })
  }

  function requireField(id: string): { field: FormField; index: number } {
    const found = findField(present, id)
    if (!found) {
      throw new FormStoreError('FIELD_NOT_FOUND', `No existe ningún campo con id "${id}".`)
    }
    return found
  }

  const store: FormStore = {
    getState() {
      return state
    },

    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    addField(field, index) {
      const position = clamp(index ?? present.fields.length, 0, present.fields.length)
      const next = addFieldCommand(present, field, position)
      const added = next.fields[position] as FormField
      commit(next, [{ type: 'field:add', field: added, index: position }])
      return added
    },

    removeField(id) {
      const { field } = requireField(id)
      const next = removeFieldCommand(present, id)
      const events: FormBuilderEvent[] = [{ type: 'field:remove', field }]
      if (selectedId === id) {
        selectedId = null
        events.push({ type: 'field:select', id: null })
      }
      commit(next, events)
      return field
    },

    moveField(id, toIndex) {
      const { field, index } = requireField(id)
      const next = moveFieldCommand(present, id, toIndex)
      if (next === present) {
        return
      }
      const to = next.fields.findIndex((candidate) => candidate.id === id)
      commit(next, [{ type: 'field:move', field, from: index, to }])
    },

    duplicateField(id, newId) {
      const { field, index } = requireField(id)
      const copyId = newId ?? generateUniqueId(present, `${id}-copy`)
      if (present.fields.some((candidate) => candidate.id === copyId)) {
        throw new FormStoreError('DUPLICATE_FIELD_ID', `Ya existe un campo con id "${copyId}".`)
      }
      const copy = parseField({
        ...field,
        id: copyId,
        name: generateUniqueName(present, `${field.name}_copy`),
      })
      const next = addFieldCommand(present, copy, index + 1)
      const added = next.fields[index + 1] as FormField
      commit(next, [{ type: 'field:add', field: added, index: index + 1 }])
      return added
    },

    updateField(id, patch, updateOptions) {
      const { field: previous, index } = requireField(id)
      const next = updateFieldCommand(present, id, patch)
      const field = next.fields[index] as FormField
      commit(next, [{ type: 'field:update', field, previous, patch }], updateOptions?.mergeKey)
    },

    reorderFields(ids) {
      const next = reorderFieldsCommand(present, ids)
      commit(next, [])
    },

    setFields(fields) {
      const next = parseDefinition({ version: 1, fields })
      commit(next, [])
    },

    clearFields() {
      if (present.fields.length === 0) {
        return
      }
      const next = clearFieldsCommand(present)
      selectedId = null
      commit(next, [{ type: 'form:clear' }])
    },

    reset(definition) {
      const next: FormDefinition =
        definition === undefined ? { version: 1, fields: [] } : parseDefinition(definition)
      present = next
      past.length = 0
      future = []
      selectedId = null
      lastMergeKey = null
      emit({ type: 'form:change', definition: present })
    },

    selectField(id) {
      if (id !== null && !findField(present, id)) {
        throw new FormStoreError('FIELD_NOT_FOUND', `No existe ningún campo con id "${id}".`)
      }
      if (selectedId === id) {
        return
      }
      selectedId = id
      emit({ type: 'field:select', id })
    },

    undo() {
      const previous = past.pop()
      if (!previous) {
        return false
      }
      future.unshift(present)
      present = previous
      lastMergeKey = null
      ensureSelection()
      emit({ type: 'form:change', definition: present })
      return true
    },

    redo() {
      const next = future.shift()
      if (!next) {
        return false
      }
      past.push(present)
      present = next
      lastMergeKey = null
      ensureSelection()
      emit({ type: 'form:change', definition: present })
      return true
    },

    canUndo() {
      return past.length > 0
    },

    canRedo() {
      return future.length > 0
    },

    destroy() {
      listeners.clear()
    },
  }

  return store
}
