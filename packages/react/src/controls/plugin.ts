import { registerMessages, type MessageDictionary } from '@conexys/form-builder-core'

import { registerControl, unregisterControl, type ControlDefinition } from './registry'

/** API que recibe un plugin de control al instalarse. */
export interface ControlPluginApi {
  registerControl: (definition: ControlDefinition) => void
  unregisterControl: (type: string) => void
  /** Registra mensajes i18n globales para un locale. */
  addMessages: (locale: string, messages: MessageDictionary) => void
}

/** Plugin de control: agrupa registro de controles y mensajes con una limpieza ordenada. */
export interface ControlPlugin {
  name: string
  install(api: ControlPluginApi): void
  uninstall?(): void
}

/**
 * Instala un plugin de control y devuelve su función de desinstalación.
 *
 * ```ts
 * const dispose = controlPlugin({
 *   name: 'rating',
 *   install: (api) => {
 *     api.addMessages('es', { rating: 'Valoración' })
 *     api.registerControl({ type: 'rating', labelKey: 'rating', component: RatingInput })
 *   },
 *   uninstall: () => unregisterControl('rating'),
 * })
 * ```
 */
export function controlPlugin(plugin: ControlPlugin): () => void {
  plugin.install({
    registerControl,
    unregisterControl,
    addMessages: registerMessages,
  })
  return () => {
    plugin.uninstall?.()
  }
}
