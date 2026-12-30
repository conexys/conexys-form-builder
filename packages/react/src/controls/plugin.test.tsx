import { describe, expect, it } from 'vitest'
import { vi } from 'vitest'

import { createI18n } from '@conexys/form-builder-core'

import { controlPlugin, type ControlPluginApi } from './plugin'
import { getControl, type ControlComponentProps } from './registry'

function SimpleControl({ value, onChange, config }: ControlComponentProps) {
  return (
    <button type="button" onClick={() => onChange('clicked')}>
      {String(config.label ?? 'simple')}:{String(value ?? '')}
    </button>
  )
}

describe('controlPlugin', () => {
  it('instala el plugin, registra control y mensajes, y desinstala con limpieza', () => {
    let api: ControlPluginApi | undefined

    const dispose = controlPlugin({
      name: 'test-plugin',
      install(pluginApi) {
        api = pluginApi
        pluginApi.addMessages('xx-plugin-test', { 'plugin.label': 'Etiqueta plugin' })
        pluginApi.registerControl({
          type: 'simple-plugin',
          labelKey: 'plugin.label',
          component: SimpleControl,
        })
      },
      uninstall() {
        api?.unregisterControl('simple-plugin')
      },
    })

    expect(getControl('simple-plugin')).toMatchObject({ type: 'simple-plugin', labelKey: 'plugin.label' })
    const i18n = createI18n('xx-plugin-test')
    expect(i18n.t('plugin.label')).toBe('Etiqueta plugin')
    expect(i18n.t('text')).toBe('Text')

    dispose()
    expect(getControl('simple-plugin')).toBeUndefined()
  })

  it('permite plugins sin uninstall', () => {
    const dispose = controlPlugin({ name: 'empty', install: () => undefined })
    expect(typeof dispose).toBe('function')
    expect(() => dispose()).not.toThrow()
  })

  it('propaga el tipo de la API', () => {
    const install = vi.fn()
    controlPlugin({ name: 'api-check', install })
    expect(install).toHaveBeenCalledWith(
      expect.objectContaining({
        registerControl: expect.any(Function),
        unregisterControl: expect.any(Function),
        addMessages: expect.any(Function),
      }),
    )
  })
})
