/** Bus de eventos tipado y sin dependencias. */
export interface EventBus<Event> {
  /** Suscribe un listener; devuelve la función para desuscribirse. */
  on(listener: (event: Event) => void): () => void
  /** Emite un evento a todos los listeners suscritos. */
  emit(event: Event): void
  /** Elimina todos los listeners. */
  clear(): void
  /** Número de listeners suscritos. */
  size(): number
}

/** Crea un bus de eventos tipado. */
export function createEventBus<Event>(): EventBus<Event> {
  const listeners = new Set<(event: Event) => void>()

  return {
    on(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    emit(event) {
      for (const listener of [...listeners]) {
        listener(event)
      }
    },
    clear() {
      listeners.clear()
    },
    size() {
      return listeners.size
    },
  }
}
