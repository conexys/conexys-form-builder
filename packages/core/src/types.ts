import type { FormDefinition, FormField, FieldType } from '@conexys/form-builder-schema'

export type { FieldOption, FieldType, FormDefinition, FormField } from '@conexys/form-builder-schema'

/** Valor de un campo de formulario. */
export type FormValue = string | number | boolean | string[] | null

/** Valores de un formulario indexados por `name`. */
export type FormValues = Record<string, FormValue>

/** Eventos que emite el store. */
export type FormBuilderEvent =
  | { type: 'field:add'; field: FormField; index: number }
  | { type: 'field:remove'; field: FormField }
  | { type: 'field:move'; field: FormField; from: number; to: number }
  | { type: 'field:update'; field: FormField; previous: FormField; patch: Partial<FormField> }
  | { type: 'field:select'; id: string | null }
  | { type: 'form:change'; definition: FormDefinition }
  | { type: 'form:clear' }

/** Snapshot inmutable del estado del editor. */
export interface FormBuilderState {
  readonly definition: FormDefinition
  readonly selectedId: string | null
  readonly canUndo: boolean
  readonly canRedo: boolean
}

/** Opciones del store. */
export interface FormStoreOptions {
  /** Número máximo de entradas en el historial (por defecto 100). 0 desactiva undo/redo. */
  historyLimit?: number
}

/** Listener de cambios del store. */
export type FormStoreListener = (state: FormBuilderState, event: FormBuilderEvent | null) => void

/** Store del editor: estado, comandos, historial y eventos. */
export interface FormStore {
  getState(): FormBuilderState
  subscribe(listener: FormStoreListener): () => void
  addField(field: FormField, index?: number): FormField
  removeField(id: string): FormField
  moveField(id: string, toIndex: number): void
  duplicateField(id: string, newId?: string): FormField
  updateField(id: string, patch: Partial<FormField>, options?: { mergeKey?: string }): void
  reorderFields(ids: readonly string[]): void
  setFields(fields: readonly FormField[]): void
  clearFields(): void
  /** Reemplaza la definición, limpia historial y selección (sin pasar por onChange de historial). */
  reset(definition?: unknown): void
  selectField(id: string | null): void
  undo(): boolean
  redo(): boolean
  canUndo(): boolean
  canRedo(): boolean
  destroy(): void
}

export type { FieldType as FormFieldType }
