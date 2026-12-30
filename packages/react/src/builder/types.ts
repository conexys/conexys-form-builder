import type {
  FormBuilderEvent,
  FormDefinition,
  FormField,
  FormValues,
  I18nOverrides,
} from '@conexys/form-builder-core'

import type { ControlConfigMap } from '../controls/registry'

/** Vistas del editor. */
export type BuilderView = 'edit' | 'preview' | 'render'

/** Ancho del marco en la vista previa. */
export type BuilderDevice = 'desktop' | 'tablet' | 'mobile'

/** Botón extra de la toolbar del editor. */
export interface FormBuilderActionButton {
  id: string
  label: string
  className?: string
  disabled?: boolean
  onClick?: (definition: FormDefinition) => void
}

/** Opciones del editor. */
export interface FormBuilderOptions {
  locale?: string
  messages?: I18nOverrides
  theme?: string
  readOnly?: boolean
  showToolbar?: boolean
  /** Límite del historial undo/redo (por defecto 100). */
  historyLimit?: number
  actionButtons?: FormBuilderActionButton[]
  /** Configuración por tipo para controles personalizados (`controlConfig[type]`). */
  controlConfig?: ControlConfigMap
}

/** Props de `<FormBuilder />`. */
export interface FormBuilderProps {
  /** Definición controlada. */
  value?: FormDefinition
  /** Definición inicial en modo no controlado. */
  defaultValue?: FormDefinition
  /** Cambios de definición (incluye eventos de campos y `form:change`). */
  onChange?: (definition: FormDefinition, event: FormBuilderEvent | null) => void
  /** Acción de guardar desde la toolbar; recibe definición y valores por defecto. */
  onSave?: (definition: FormDefinition, data: FormValues) => void
  onAddField?: (field: FormField, index: number) => void
  onRemoveField?: (field: FormField) => void
  onMoveField?: (field: FormField, from: number, to: number) => void
  onFieldSelect?: (id: string | null) => void
  onOpenFieldEdit?: (id: string) => void
  onCloseFieldEdit?: (id: string | null) => void
  onClear?: () => void
  options?: FormBuilderOptions
  theme?: string
  className?: string
  id?: string
  ariaLabel?: string
}

/** API imperativa de `<FormBuilder />`. */
export interface FormBuilderRef {
  /** Definición actual. */
  getData(): FormDefinition
  /** Reemplaza la definición (limpia historial y selección). */
  setData(definition: unknown): void
  /** Vacía el formulario. */
  clear(): void
  /** Definición actual en JSON legible. */
  showData(): string
  /** Abre (o cierra si ya está seleccionado) el panel de propiedades de un campo. */
  toggleFieldEdit(id: string): void
  /** Cierra el panel de propiedades. */
  closeAllFieldEdit(): void
  undo(): boolean
  redo(): boolean
  /** Valida y devuelve la definición normalizada. */
  validate(): FormDefinition
}
