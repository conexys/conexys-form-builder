import type { ComponentType } from 'react'

import type { CustomField, FormValue, I18n } from '@conexys/form-builder-core'

/** Configuración por tipo de control que se pasa a los controles personalizados. */
export type ControlConfigMap = Record<string, Record<string, unknown>>

/** Props que recibe el componente React de un control registrado. */
export interface ControlComponentProps {
  field: CustomField
  value: FormValue
  onChange: (value: FormValue) => void
  onBlur: () => void
  id: string
  name: string
  disabled: boolean
  readOnly: boolean
  error?: string
  i18n: I18n
  /** `controlConfig` global del formulario/puente + `field.controlConfig`. */
  config: Record<string, unknown>
}

/** Definición de un control personalizado o plugin. */
export interface ControlDefinition {
  /** Identificador del control (se guarda en `field.controlConfig.type`). */
  type: string
  /** Etiqueta visible en la paleta (texto literal). */
  label?: string
  /** Clave i18n alternativa para la etiqueta. */
  labelKey?: string
  /** Icono textual para la paleta. */
  icon?: string
  /** Componente React que renderiza el control. */
  component: ComponentType<ControlComponentProps>
  /** Valores por defecto al añadirlo desde la paleta. */
  defaultField?: Partial<CustomField>
}

const registry = new Map<string, ControlDefinition>()

/**
 * Registra un control personalizado en la paleta y en el renderer.
 * Si ya existe un control con el mismo `type`, se reemplaza.
 *
 * Los campos de estos controles se guardan en el JSON como `type: "custom"`
 * con `controlConfig.type: "<type>"`.
 */
export function registerControl(definition: ControlDefinition): void {
  registry.set(definition.type, definition)
}

/** Elimina un control registrado. */
export function unregisterControl(type: string): void {
  registry.delete(type)
}

/** Obtiene un control registrado por su `type`. */
export function getControl(type: string): ControlDefinition | undefined {
  return registry.get(type)
}

/** Lista los controles registrados, en orden de registro. */
export function getRegisteredControls(): ControlDefinition[] {
  return [...registry.values()]
}
