import type { FormBuilderEvent, FormDefinition, FormField } from '@conexys/form-builder-core'

/** Contexto que reciben los handlers de `typeUserEvents`. */
export interface UserEventContext {
  field: FormField
  definition: FormDefinition
  event: FormBuilderEvent
  /** Campo anterior en eventos de actualización. */
  previous?: FormField
  /** Campo original en eventos de clonado. */
  source?: FormField
}

export type UserEventName = 'onAdd' | 'onClone' | 'onRemove' | 'onChange'

export type UserEventHandlers = Partial<Record<UserEventName, (context: UserEventContext) => void>>

/** Eventos de usuario por tipo (`'*'`, `type`, `type.subtype`). */
export type TypeUserEvents = Record<string, UserEventHandlers>

/** Devuelve los handlers aplicables a un campo (global, tipo y subtipo), en ese orden. */
export function getUserEventHandlers(
  type: string,
  subtype: string | undefined,
  typeUserEvents?: TypeUserEvents,
): UserEventHandlers[] {
  if (!typeUserEvents) {
    return []
  }
  const keys = ['*', type]
  if (subtype !== undefined && subtype !== '') {
    keys.push(`${type}.${subtype}`)
  }
  const handlers: UserEventHandlers[] = []
  for (const key of keys) {
    const entry = typeUserEvents[key]
    if (entry) {
      handlers.push(entry)
    }
  }
  return handlers
}

/** Ejecuta los handlers de un evento de usuario, aislando errores del consumidor. */
export function runUserEvents(
  eventName: UserEventName,
  context: UserEventContext,
  typeUserEvents?: TypeUserEvents,
): void {
  const subtype = 'subtype' in context.field ? context.field.subtype : undefined
  for (const handlers of getUserEventHandlers(context.field.type, subtype, typeUserEvents)) {
    const handler = handlers[eventName]
    if (!handler) {
      continue
    }
    try {
      handler(context)
    } catch (error) {
      console.error(`[form-builder] Error en typeUserEvents.${eventName}:`, error)
    }
  }
}
