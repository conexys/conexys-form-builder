import { describe, expect, it } from 'vitest'

import { createI18n, defaultMessages, messagesEn, messagesEs, registerMessages } from './index'

describe('createI18n', () => {
  it('expone mensajes es y en con las mismas claves', () => {
    expect(Object.keys(messagesEs).sort()).toEqual(Object.keys(messagesEn).sort())
    expect(defaultMessages.es).toBe(messagesEs)
    expect(defaultMessages.en).toBe(messagesEn)
  })

  it('traduce con el locale inicial y cambia con setLocale', () => {
    const i18n = createI18n()
    expect(i18n.locale).toBe('es')
    expect(i18n.t('text')).toBe('Texto')
    expect(i18n.t('subtype.email')).toBe('Correo electrónico')

    i18n.setLocale('en')
    expect(i18n.locale).toBe('en')
    expect(i18n.t('text')).toBe('Text')
    expect(i18n.t('subtype.password')).toBe('Password')
  })

  it('interpola parámetros y usa fallback', () => {
    const i18n = createI18n('es', { es: { saludo: 'Hola {nombre}, tienes {n} mensajes' } })
    expect(i18n.t('saludo', { nombre: 'Braulio', n: 3 })).toBe('Hola Braulio, tienes 3 mensajes')
    expect(i18n.t('saludo', { nombre: 'Braulio' })).toBe('Hola Braulio, tienes {n} mensajes')
    expect(i18n.t('desconocida')).toBe('desconocida')
    expect(i18n.t('desconocida', undefined, 'Respaldo')).toBe('Respaldo')
  })

  it('aplica overrides por locale y cae a inglés si el locale no existe', () => {
    const i18n = createI18n('fr', { fr: { text: 'Texte' } })
    expect(i18n.t('text')).toBe('Texte')
    expect(i18n.t('select')).toBe('Select')
    expect(i18n.messages.text).toBe('Texte')
  })

  it('mezcla mensajes globales registrados (plugins) y los overrides de instancia ganan', () => {
    registerMessages('xx-test', { text: 'XText', saludo: 'Hola {nombre}' })

    const i18n = createI18n('xx-test')
    expect(i18n.t('text')).toBe('XText')
    expect(i18n.t('select')).toBe('Select')
    expect(i18n.t('saludo', { nombre: 'Ana' })).toBe('Hola Ana')

    const overridden = createI18n('xx-test', { 'xx-test': { text: 'Override' } })
    expect(overridden.t('text')).toBe('Override')
  })
})
