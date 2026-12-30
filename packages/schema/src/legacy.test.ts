import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { fromComponentForm, isComponentForm, parseDefinition, toComponentForm } from './index'

function readExample(name: string): unknown {
  return JSON.parse(readFileSync(new URL(`../../../examples/${name}`, import.meta.url), 'utf8')) as unknown
}

const registrationForm = [
  {
    component: 'inputtext',
    name: 'email',
    type: 'text',
    label: 'login.email',
    style: 'login',
    autocomplete: 'off',
    minlength: 5,
    required: true,
    validatetype: 'email',
    check: 'email',
    permission: 100,
  },
  {
    component: 'inputtext',
    name: 'username',
    type: 'text',
    label: 'login.username',
    style: 'login',
    autocomplete: 'off',
    maxlength: 20,
    minlength: 5,
    required: true,
    check: 'username',
    permission: 100,
  },
  {
    component: 'inputpassword',
    name: 'password',
    type: 'passwordnorm',
    label: 'login.password',
    className: 'form-check-input',
    style: 'login',
    autocomplete: 'off',
    showPasswordToggle: true,
    minlength: 5,
    required: true,
    permission: 100,
  },
  {
    component: 'inputtext',
    name: 'name',
    type: 'text',
    label: 'login.name',
    style: 'login',
    autocomplete: 'off',
    required: true,
    permission: 100,
  },
  {
    component: 'inputtext',
    name: 'lastname',
    type: 'text',
    label: 'login.lastname',
    style: 'login',
    autocomplete: 'off',
    required: true,
    permission: 100,
  },
  {
    component: 'inputckeditor',
    name: 'biography',
    type: 'text',
    label: 'Biografia',
    style: 'login',
    autocomplete: 'off',
    required: true,
    permission: 6,
  },
  {
    component: 'select',
    name: 'user_type',
    type: 'text',
    label: 'Tipo de usuario',
    style: 'login',
    autocomplete: 'off',
    required: true,
    permission: 2,
    items: [
      { item: 'si', textitem: 'SI' },
      { item: 'no', textitem: 'NO' },
    ],
    url: 'rollist',
    itemKey: 'id',
    textitemKey: 'user_type',
  },
  {
    component: 'select',
    name: 'status',
    type: 'text',
    label: 'Estado',
    style: 'login',
    autocomplete: 'off',
    required: true,
    permission: 2,
    items: [
      { item: 'active', textitem: 'Activo' },
      { item: 'pending', textitem: 'Pendiente' },
      { item: 'deactivated', textitem: 'Desactivado' },
    ],
  },
]

describe('adaptador de formato de componentes', () => {
  it('detecta arrays de componentes', () => {
    expect(isComponentForm(registrationForm)).toBe(true)
    expect(isComponentForm([{ type: 'text', name: 'x' }])).toBe(false)
    expect(isComponentForm([])).toBe(false)
    expect(isComponentForm('no')).toBe(false)
  })

  it('convierte el formulario de registro al modelo canónico', () => {
    const definition = fromComponentForm(registrationForm)

    expect(definition.version).toBe(1)
    expect(definition.fields).toHaveLength(8)

    const [email, username, password, name, lastname, biography, userType, status] = definition.fields

    expect(email).toMatchObject({
      id: 'email',
      type: 'text',
      subtype: 'email',
      name: 'email',
      label: 'login.email',
      labelKey: 'login.email',
      autocomplete: 'off',
      minLength: 5,
      required: true,
      attrs: { component: 'inputtext', style: 'login', check: 'email', permission: 100 },
    })

    expect(username).toMatchObject({
      type: 'text',
      subtype: 'text',
      maxLength: 20,
      minLength: 5,
      attrs: { check: 'username', permission: 100 },
    })

    expect(password).toMatchObject({
      type: 'text',
      subtype: 'password',
      className: 'form-check-input',
      minLength: 5,
      attrs: { component: 'inputpassword', showPasswordToggle: true, permission: 100 },
    })

    expect(name).toMatchObject({ type: 'text', subtype: 'text' })
    expect(lastname).toMatchObject({ type: 'text', subtype: 'text' })

    expect(biography).toMatchObject({
      type: 'textarea',
      label: 'Biografia',
      required: true,
      attrs: { component: 'inputckeditor', editor: 'ckeditor', permission: 6 },
    })

    expect(userType).toMatchObject({
      type: 'select',
      name: 'user_type',
      label: 'Tipo de usuario',
      values: [
        { label: 'SI', value: 'si' },
        { label: 'NO', value: 'no' },
      ],
      attrs: { component: 'select', url: 'rollist', itemKey: 'id', textitemKey: 'user_type', permission: 2 },
    })

    expect(status).toMatchObject({
      type: 'select',
      values: [
        { label: 'Activo', value: 'active' },
        { label: 'Pendiente', value: 'pending' },
        { label: 'Desactivado', value: 'deactivated' },
      ],
    })
    expect(status && 'attrs' in status ? status.attrs?.permission : undefined).toBe(2)
  })

  it('parseDefinition detecta automáticamente el formato de componentes', () => {
    const definition = parseDefinition(registrationForm)
    expect(definition.fields[0]).toMatchObject({ type: 'text', subtype: 'email' })
  })

  it('traduce labels clave con messages y conserva labelKey', () => {
    const definition = fromComponentForm(registrationForm, {
      messages: { 'login.email': 'Correo electrónico' },
    })
    expect(definition.fields[0]).toMatchObject({ label: 'Correo electrónico', labelKey: 'login.email' })
    expect(definition.fields[1]).toMatchObject({ label: 'login.username', labelKey: 'login.username' })
  })

  it('mapea inputtext con validatetype number a number', () => {
    const definition = fromComponentForm([{ component: 'inputtext', name: 'edad', validatetype: 'number' }])
    expect(definition.fields[0]).toMatchObject({ type: 'number', name: 'edad' })
  })

  it('mapea componentes desconocidos a custom con controlConfig', () => {
    const definition = fromComponentForm([{ component: 'mi-widget', name: 'w', label: 'Widget' }])
    expect(definition.fields[0]).toMatchObject({
      type: 'custom',
      name: 'w',
      controlConfig: { component: 'mi-widget' },
    })
  })

  it('migra otros componentes básicos y opciones con item/textitem o strings', () => {
    const definition = fromComponentForm([
      { component: 'checkbox', name: 'acepto', label: 'Acepto' },
      { component: 'radio', name: 'sexo', items: ['a', 'b'] },
      { component: 'textarea', name: 'bio' },
      { component: 'file', name: 'cv' },
      { component: 'date', name: 'nac' },
      { component: 'number', name: 'n' },
      { component: 'hidden', name: 'token' },
      { component: 'header', name: 'h', label: 'Título' },
      { component: 'paragraph', name: 'p', label: 'Texto' },
      { component: 'button', name: 'enviar', label: 'Enviar' },
    ])

    expect(definition.fields.map((field) => field.type)).toEqual([
      'checkbox',
      'radio-group',
      'textarea',
      'file',
      'date',
      'number',
      'hidden',
      'header',
      'paragraph',
      'button',
    ])
    expect(definition.fields[1]).toMatchObject({
      values: [
        { label: 'a', value: 'a' },
        { label: 'b', value: 'b' },
      ],
    })
  })

  it('exporta de vuelta al formato de componentes conservando lo específico de la app', () => {
    const exported = toComponentForm(parseDefinition(registrationForm))

    expect(exported).toHaveLength(8)
    expect(exported[0]).toMatchObject({
      component: 'inputtext',
      name: 'email',
      type: 'text',
      label: 'login.email',
      required: true,
      minlength: 5,
      validatetype: 'email',
      check: 'email',
      permission: 100,
      style: 'login',
      autocomplete: 'off',
    })
    expect(exported[2]).toMatchObject({
      component: 'inputpassword',
      name: 'password',
      type: 'passwordnorm',
      label: 'login.password',
      className: 'form-check-input',
      showPasswordToggle: true,
      minlength: 5,
      required: true,
    })
    expect(exported[2]?.validatetype).toBeUndefined()
    expect(exported[6]).toMatchObject({
      component: 'select',
      name: 'user_type',
      type: 'text',
      items: [
        { item: 'si', textitem: 'SI' },
        { item: 'no', textitem: 'NO' },
      ],
      url: 'rollist',
      itemKey: 'id',
      textitemKey: 'user_type',
      permission: 2,
    })
  })

  it('exporta la definición mejorada con items y metadatos', () => {
    const exported = toComponentForm(parseDefinition(readExample('registro.json')))

    expect(exported[0]).toMatchObject({
      component: 'inputtext',
      name: 'email',
      type: 'text',
      label: 'login.email',
      validatetype: 'email',
      minlength: 5,
      maxlength: 254,
      permission: 100,
      check: 'email',
    })
    expect(exported[2]).toMatchObject({
      component: 'inputpassword',
      type: 'passwordnorm',
      autocomplete: 'new-password',
      showPasswordToggle: true,
    })
    expect(exported[6]).toMatchObject({
      component: 'select',
      items: [
        { item: 'si', textitem: 'Sí' },
        { item: 'no', textitem: 'No' },
      ],
    })
  })
})
