import { fireEvent, render, screen, within } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { parseDefinition } from '@conexys/form-builder-core'

import { FormRender } from '../FormRender'
import { FormBuilder } from './FormBuilder'
import type { FormBuilderRef, FormTemplate } from './types'
import type { TypeUserAttrs } from './user-attrs'
import type { TypeUserEvents } from './user-events'

function palette(): HTMLElement {
  return screen.getByRole('complementary', { name: 'Controles' })
}

function add(name: string): void {
  fireEvent.click(within(palette()).getByRole('button', { name }))
}

function canvas(): HTMLElement {
  return screen.getByTestId('cfb-canvas')
}

function card(fieldId: string): HTMLElement {
  const element = canvas().querySelector(`[data-field-id="${fieldId}"]`)
  if (!(element instanceof HTMLElement)) {
    throw new Error(`No se encontró la tarjeta del campo ${fieldId}`)
  }
  return element
}

function lastField(ref: { current: FormBuilderRef | null }) {
  const fields = ref.current?.getData().fields ?? []
  const field = fields[fields.length - 1]
  if (!field) {
    throw new Error('No hay campos en el formulario')
  }
  return field
}

describe('F5 — typeUserAttrs', () => {
  it('aplica valores por defecto al añadir y muestra inputs tipados que escriben en attrs', () => {
    const ref = createRef<FormBuilderRef>()
    const typeUserAttrs: TypeUserAttrs = {
      text: {
        permission: { label: 'Permiso', type: 'number', value: 100, min: 0, max: 999 },
        level: { label: 'Nivel', type: 'select', options: { a: 'Alto', b: 'Bajo' }, value: 'a' },
        active: { label: 'Activo', type: 'checkbox', value: true },
        note: { label: 'Nota', type: 'textarea', value: 'hola' },
        area: {
          label: 'Área',
          type: 'select',
          options: [
            { label: 'X', value: 'x' },
            { label: 'Y', value: 'y' },
          ],
          multiple: true,
          value: ['x'],
        },
        code: { label: 'Código', value: 'ABC' },
      },
      '*': { shared: { label: 'Compartido', value: 'global' } },
    }

    render(<FormBuilder ref={ref} options={{ typeUserAttrs }} />)
    add('Texto')

    expect(lastField(ref).attrs).toMatchObject({
      shared: 'global',
      permission: 100,
      level: 'a',
      active: true,
      note: 'hola',
      area: ['x'],
      code: 'ABC',
    })

    const permission = screen.getByLabelText('Permiso')
    expect(permission).toHaveValue(100)
    fireEvent.change(permission, { target: { value: '50' } })
    fireEvent.blur(permission)
    expect(lastField(ref).attrs).toMatchObject({ permission: 50 })

    fireEvent.change(screen.getByLabelText('Nivel'), { target: { value: 'b' } })
    expect(lastField(ref).attrs).toMatchObject({ level: 'b' })

    fireEvent.click(screen.getByLabelText('Activo'))
    expect(lastField(ref).attrs).toMatchObject({ active: false })

    fireEvent.change(screen.getByLabelText('Nota'), { target: { value: 'adiós' } })
    expect(lastField(ref).attrs).toMatchObject({ note: 'adiós' })

    fireEvent.change(screen.getByLabelText('Código'), { target: { value: 'XYZ' } })
    expect(lastField(ref).attrs).toMatchObject({ code: 'XYZ' })

    const area = screen.getByLabelText('Área') as HTMLSelectElement
    for (const option of Array.from(area.options)) {
      option.selected = option.value === 'y'
    }
    fireEvent.change(area)
    expect(lastField(ref).attrs).toMatchObject({ area: ['y'] })

    // Los attrs declarados no se duplican en el editor genérico de attrs
    expect(screen.queryByLabelText('Valor: permission')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Valor: shared')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Clave del atributo'), { target: { value: 'extra' } })
    fireEvent.change(screen.getByLabelText('Valor del atributo'), { target: { value: 'foo' } })
    fireEvent.click(screen.getByRole('button', { name: 'Añadir atributo' }))
    expect(lastField(ref).attrs).toMatchObject({ extra: 'foo' })
    expect(screen.getByLabelText('Valor: extra')).toBeInTheDocument()

    // El attr global '*' también se aplica a otros tipos, los de `text` no
    add('Desplegable')
    expect(lastField(ref).attrs).toMatchObject({ shared: 'global' })
    expect(lastField(ref).attrs).not.toHaveProperty('permission')
  })
})

describe('F5 — typeUserEvents', () => {
  it('ejecuta onAdd, onChange, onClone y onRemove (tipo, subtipo y wildcard)', () => {
    const onAdd = vi.fn()
    const onChange = vi.fn()
    const onRemove = vi.fn()
    const onClone = vi.fn()
    const wildcardAdd = vi.fn()
    const subtypeChange = vi.fn()

    const typeUserEvents: TypeUserEvents = {
      text: { onAdd, onChange, onClone, onRemove },
      'text.email': { onChange: subtypeChange },
      '*': { onAdd: wildcardAdd },
    }
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} options={{ typeUserEvents }} />)

    add('Texto')
    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd.mock.calls[0]?.[0]).toMatchObject({
      field: expect.objectContaining({ id: 'text', type: 'text' }),
      event: expect.objectContaining({ type: 'field:add' }),
      definition: expect.objectContaining({ version: 1 }),
    })
    expect(wildcardAdd).toHaveBeenCalledTimes(1)

    fireEvent.change(screen.getByLabelText('Subtipo'), { target: { value: 'email' } })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(subtypeChange).toHaveBeenCalledTimes(1)
    expect(subtypeChange.mock.calls[0]?.[0]).toMatchObject({
      field: expect.objectContaining({ subtype: 'email' }),
      previous: expect.objectContaining({ subtype: 'text' }),
    })

    fireEvent.change(screen.getByLabelText('Etiqueta'), { target: { value: 'Correo' } })
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(subtypeChange).toHaveBeenCalledTimes(2)

    fireEvent.click(screen.getByRole('button', { name: /^Duplicar campo/ }))
    expect(onClone).toHaveBeenCalledTimes(1)
    expect(onClone.mock.calls[0]?.[0]).toMatchObject({
      field: expect.objectContaining({ id: 'text-copy' }),
      source: expect.objectContaining({ id: 'text' }),
    })
    expect(onAdd).toHaveBeenCalledTimes(2)

    fireEvent.click(within(card('text-copy')).getByRole('button', { name: /^Eliminar campo/ }))
    expect(onRemove).toHaveBeenCalledTimes(1)
    expect(onRemove.mock.calls[0]?.[0]).toMatchObject({
      field: expect.objectContaining({ id: 'text-copy' }),
    })
  })

  it('llama a onFieldUpdate en cada actualización', () => {
    const onFieldUpdate = vi.fn()
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} onFieldUpdate={onFieldUpdate} />)

    add('Texto')
    fireEvent.change(screen.getByLabelText('Etiqueta'), { target: { value: 'Nombre' } })

    expect(onFieldUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ label: 'Nombre' }),
      expect.objectContaining({ label: 'Texto' }),
    )
  })
})

describe('F5 — plantillas, atajos, RTL y accesibilidad', () => {
  const templates: FormTemplate[] = [
    {
      id: 'contacto',
      label: 'Contacto',
      definition: parseDefinition([
        { type: 'text', name: 'nombre', label: 'Nombre', required: true },
        { type: 'text', name: 'email', subtype: 'email', label: 'Email' },
      ]),
    },
  ]

  it('carga una plantilla desde la toolbar', () => {
    const onChange = vi.fn()
    const ref = createRef<FormBuilderRef>()
    render(
      <FormBuilder
        ref={ref}
        defaultValue={parseDefinition([{ type: 'text', name: 'viejo', label: 'Viejo' }])}
        onChange={onChange}
        options={{ templates }}
      />,
    )

    const select = screen.getByLabelText('Plantillas')
    fireEvent.change(select, { target: { value: 'contacto' } })

    expect(ref.current?.getData().fields.map((field) => field.name)).toEqual(['nombre', 'email'])
    expect(select).toHaveValue('')
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        fields: expect.arrayContaining([expect.objectContaining({ name: 'email' })]),
      }),
      expect.anything(),
    )
  })

  it('atajos: Ctrl+S guarda, Ctrl+D duplica, Escape cierra y Delete elimina', () => {
    const onSave = vi.fn()
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} onSave={onSave} />)
    add('Texto')

    fireEvent.keyDown(window, { key: 's', ctrlKey: true })
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave.mock.calls[0]?.[1]).toMatchObject({ text: '' })

    fireEvent.keyDown(window, { key: 'd', ctrlKey: true })
    expect(ref.current?.getData().fields.map((field) => field.id)).toEqual(['text', 'text-copy'])

    const selectCopy = within(card('text-copy')).getByRole('button', { name: 'Texto: Texto' })
    expect(selectCopy).toHaveAttribute('aria-pressed', 'true')

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.getByText('Selecciona un campo para editar sus propiedades')).toBeInTheDocument()
    expect(selectCopy).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(selectCopy)
    expect(selectCopy).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('Etiqueta')).toBeInTheDocument()

    // Delete dentro de un input no elimina el campo
    fireEvent.keyDown(screen.getByLabelText('Etiqueta'), { key: 'Delete' })
    expect(ref.current?.getData().fields).toHaveLength(2)

    fireEvent.keyDown(window, { key: 'Delete' })
    expect(ref.current?.getData().fields.map((field) => field.id)).toEqual(['text'])
  })

  it('selecciona un campo con el botón accesible de la tarjeta', () => {
    const ref = createRef<FormBuilderRef>()
    render(
      <FormBuilder
        ref={ref}
        defaultValue={parseDefinition([{ type: 'text', name: 'a', label: 'Campo A' }])}
      />,
    )

    const select = within(card('a')).getByRole('button', { name: 'Texto: Campo A' })
    expect(select).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(select)
    expect(select).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('Etiqueta')).toHaveValue('Campo A')
  })

  it('aplica dir="rtl" en FormBuilder y FormRender', () => {
    const definition = parseDefinition([{ type: 'text', name: 'a', label: 'Campo A' }])
    render(<FormBuilder dir="rtl" defaultValue={definition} />)
    expect(screen.getByTestId('cfb-builder')).toHaveAttribute('dir', 'rtl')

    const { container } = render(<FormRender definition={definition} dir="rtl" />)
    expect(container.querySelector('.cfb-form-wrapper')).toHaveAttribute('dir', 'rtl')
  })
})
