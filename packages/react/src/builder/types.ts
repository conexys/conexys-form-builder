import type {
  FormBuilderEvent,
  FormDefinition,
  FormField,
  FormValues,
  I18nOverrides,
} from '@conexys/form-builder-core'

import type { ControlConfigMap } from '../controls/registry'
import type { TypeUserAttrs } from './user-attrs'
import type { TypeUserEvents } from './user-events'

/** Vistas del editor. */
export type BuilderView = 'edit' | 'preview' | 'render'

/** Ancho del marco en la vista previa. */
export type BuilderDevice = 'desktop' | 'tablet' | 'mobile'

/** Botón extra de la toolbar del editor. */
export interface FormBuilderActionButton {
  /** Identificador estable del botón. */
  id: string
  /** Texto visible. */
  label: string
  /** Clase CSS adicional. */
  className?: string
  disabled?: boolean
  /** Recibe la definición actual al pulsar. */
  onClick?: (definition: FormDefinition) => void
}

/** Plantilla de formulario (preset JSON) que se puede cargar desde la toolbar. */
export interface FormTemplate {
  /** Identificador estable de la plantilla. */
  id: string
  /** Nombre visible en la toolbar y en la demo. */
  label: string
  /** Descripción opcional. */
  description?: string
  /** Definición canónica (se valida con `parseDefinition` al cargar). */
  definition: FormDefinition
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
  /** Atributos personalizados por tipo de campo (clave `'*'` para todos). */
  typeUserAttrs?: TypeUserAttrs
  /** Eventos de usuario por tipo de campo (clave `'*'` para todos). */
  typeUserEvents?: TypeUserEvents
  /** Plantillas (presets JSON) seleccionables desde la toolbar. */
  templates?: FormTemplate[]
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
  onFieldUpdate?: (field: FormField, previous: FormField) => void
  onFieldSelect?: (id: string | null) => void
  onOpenFieldEdit?: (id: string) => void
  onCloseFieldEdit?: (id: string | null) => void
  onClear?: () => void
  options?: FormBuilderOptions
  theme?: string
  className?: string
  id?: string
  ariaLabel?: string
  /** Dirección del texto (`ltr`/`rtl`). */
  dir?: 'ltr' | 'rtl'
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
