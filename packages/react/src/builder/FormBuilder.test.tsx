import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { parseDefinition, type FormDefinition } from '@conexys/form-builder-core'

import { FormBuilder } from './FormBuilder'
import type { FormBuilderRef } from './types'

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

describe('<FormBuilder />', () => {
  it('muestra la paleta, el lienzo vacío y el panel de propiedades vacío', () => {
    render(<FormBuilder ariaLabel="Editor de prueba" />)

    expect(screen.getByRole('region', { name: 'Editor de prueba' })).toBeInTheDocument()
    expect(screen.getByText('Controles')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Texto' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Desplegable' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Personalizado' })).toBeInTheDocument()
    expect(screen.getByText('Arrastra un control aquí para empezar')).toBeInTheDocument()
    expect(screen.getByText('Selecciona un campo para editar sus propiedades')).toBeInTheDocument()
  })

  it('añade campos con clic, los selecciona y genera ids/names únicos', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)

    fireEvent.click(screen.getByRole('button', { name: 'Texto' }))
    expect(ref.current?.getData().fields.map((field) => field.id)).toEqual(['text'])
    expect(screen.getByLabelText('Etiqueta')).toHaveValue('Texto')
    expect(card('text')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Texto' }))
    expect(ref.current?.getData().fields.map((field) => field.id)).toEqual(['text', 'text-2'])
    expect(ref.current?.getData().fields[1]?.name).toBe('text_2')
    expect(screen.getByLabelText('Etiqueta')).toHaveValue('Texto')

    fireEvent.click(screen.getByRole('button', { name: 'Desplegable' }))
    const fields = ref.current?.getData().fields ?? []
    expect(fields[2]).toMatchObject({
      type: 'select',
      values: [
        { label: 'Opción 1', value: 'select-option-1' },
        { label: 'Opción 2', value: 'select-option-2' },
      ],
    })
  })

  it('edita propiedades básicas: label, name, required, placeholder, ayuda, className y style', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)
    fireEvent.click(screen.getByRole('button', { name: 'Texto' }))

    fireEvent.change(screen.getByLabelText('Etiqueta'), { target: { value: 'Nombre completo' } })
    expect(ref.current?.getData().fields[0]?.label).toBe('Nombre completo')

    const nameInput = screen.getByLabelText('Nombre (name)')
    fireEvent.change(nameInput, { target: { value: 'nombre_completo' } })
    fireEvent.blur(nameInput)
    expect(ref.current?.getData().fields[0]?.name).toBe('nombre_completo')

    fireEvent.click(screen.getByLabelText('Obligatorio'))
    expect(ref.current?.getData().fields[0]?.required).toBe(true)

    fireEvent.change(screen.getByLabelText('Marcador (placeholder)'), { target: { value: 'Tu nombre' } })
    fireEvent.change(screen.getByLabelText('Ayuda'), { target: { value: 'Como aparece en tu DNI' } })
    fireEvent.change(screen.getByLabelText('Clase CSS'), { target: { value: 'mi-clase' } })
    fireEvent.change(screen.getByLabelText('Estilo en línea'), { target: { value: 'color: red' } })

    expect(ref.current?.getData().fields[0]).toMatchObject({
      label: 'Nombre completo',
      name: 'nombre_completo',
      required: true,
      placeholder: 'Tu nombre',
      description: 'Como aparece en tu DNI',
      className: 'mi-clase',
      style: 'color: red',
    })
  })

  it('edita los attrs de la app (permisos incluidos): cambiar, añadir y quitar', () => {
    const ref = createRef<FormBuilderRef>()
    const definition = parseDefinition([
      {
        type: 'text',
        name: 'email',
        label: 'Email',
        attrs: { permission: 100, style: 'login', check: 'email' },
      },
    ])
    render(<FormBuilder ref={ref} defaultValue={definition} />)
    fireEvent.click(card('email'))

    expect(screen.getByLabelText('Valor: permission')).toHaveValue('100')

    fireEvent.change(screen.getByLabelText('Valor: permission'), { target: { value: '50' } })
    expect(ref.current?.getData().fields[0]?.attrs).toMatchObject({
      permission: 50,
      style: 'login',
      check: 'email',
    })

    fireEvent.change(screen.getByLabelText('Clave del atributo'), { target: { value: 'validatetype' } })
    fireEvent.change(screen.getByLabelText('Valor del atributo'), { target: { value: 'email' } })
    fireEvent.click(screen.getByRole('button', { name: 'Añadir atributo' }))
    expect(ref.current?.getData().fields[0]?.attrs).toMatchObject({ validatetype: 'email' })

    fireEvent.click(screen.getByRole('button', { name: 'Quitar atributo: style' }))
    expect(ref.current?.getData().fields[0]?.attrs).not.toHaveProperty('style')

    // El botón de añadir permanece deshabilitado sin clave.
    expect(screen.getByRole('button', { name: 'Añadir atributo' })).toBeDisabled()
  })

  it('duplica, elimina y cierra el panel de propiedades', () => {
    const ref = createRef<FormBuilderRef>()
    const onRemoveField = vi.fn()
    const onAddField = vi.fn()
    render(<FormBuilder ref={ref} onRemoveField={onRemoveField} onAddField={onAddField} />)

    fireEvent.click(screen.getByRole('button', { name: 'Texto' }))
    expect(onAddField).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: /^Duplicar campo/ }))

    const fields = ref.current?.getData().fields ?? []
    expect(fields.map((field) => field.id)).toEqual(['text', 'text-copy'])
    expect(fields[1]?.name).toBe('text_copy')
    expect(onAddField).toHaveBeenCalledTimes(2)

    fireEvent.click(within(card('text-copy')).getByRole('button', { name: /^Eliminar campo/ }))
    expect(ref.current?.getData().fields.map((field) => field.id)).toEqual(['text'])
    expect(onRemoveField).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Selecciona un campo para editar sus propiedades')).toBeInTheDocument()

    fireEvent.click(card('text'))
    expect(screen.getByLabelText('Etiqueta')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(screen.getByText('Selecciona un campo para editar sus propiedades')).toBeInTheDocument()
  })

  it('deshace y rehace con botones y con atajos de teclado', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)

    fireEvent.click(screen.getByRole('button', { name: 'Texto' }))
    fireEvent.click(screen.getByRole('button', { name: 'Texto' }))
    expect(ref.current?.getData().fields).toHaveLength(2)

    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }))
    expect(ref.current?.getData().fields).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'Rehacer' }))
    expect(ref.current?.getData().fields).toHaveLength(2)

    fireEvent.keyDown(window, { key: 'z', ctrlKey: true })
    expect(ref.current?.getData().fields).toHaveLength(1)
    fireEvent.keyDown(window, { key: 'z', ctrlKey: true, shiftKey: true })
    expect(ref.current?.getData().fields).toHaveLength(2)
    fireEvent.keyDown(window, { key: 'z', ctrlKey: true })
    expect(ref.current?.getData().fields).toHaveLength(1)
    fireEvent.keyDown(window, { key: 'y', ctrlKey: true })
    expect(ref.current?.getData().fields).toHaveLength(2)
  })

  it('limpia el formulario, avisa con onClear y guarda con onSave', () => {
    const ref = createRef<FormBuilderRef>()
    const onClear = vi.fn()
    const onSave = vi.fn()
    render(
      <FormBuilder
        ref={ref}
        onClear={onClear}
        onSave={onSave}
        options={{ actionButtons: [{ id: 'export', label: 'Exportar', onClick: vi.fn() }] }}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Texto' }))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSave.mock.calls[0]?.[1]).toMatchObject({ text: '' })

    fireEvent.click(screen.getByRole('button', { name: 'Exportar' }))
    expect(screen.getByRole('button', { name: 'Exportar' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar' }))
    expect(ref.current?.getData().fields).toEqual([])
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Limpiar' })).toBeDisabled()
  })

  it('funciona como controlado y acepta cambios externos de value', () => {
    function Controlled() {
      const [definition, setDefinition] = useState<FormDefinition>(parseDefinition([]))
      return (
        <>
          <FormBuilder value={definition} onChange={(next) => setDefinition(next)} />
          <output data-testid="json">{JSON.stringify(definition)}</output>
          <button
            type="button"
            onClick={() =>
              setDefinition(parseDefinition([{ type: 'text', name: 'externo', label: 'Externo' }]))
            }
          >
            Externo
          </button>
        </>
      )
    }

    render(<Controlled />)
    fireEvent.click(screen.getByRole('button', { name: 'Texto' }))
    expect(screen.getByTestId('json').textContent).toContain('"id":"text"')
    expect(card('text')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Externo' }))
    expect(card('externo')).toBeInTheDocument()
    expect(canvas().querySelector('[data-field-id="text"]')).toBeNull()
  })

  it('expone la API imperativa por ref', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)

    act(() => {
      ref.current?.setData([{ type: 'text', name: 'a', label: 'A' }])
    })
    expect(ref.current?.getData().fields[0]).toMatchObject({ id: 'a', label: 'A' })
    expect(ref.current?.showData()).toContain('"label": "A"')
    expect(ref.current?.validate().fields).toHaveLength(1)

    act(() => {
      ref.current?.toggleFieldEdit('a')
    })
    expect(screen.getByLabelText('Etiqueta')).toHaveValue('A')
    act(() => {
      ref.current?.closeAllFieldEdit()
    })
    expect(screen.getByText('Selecciona un campo para editar sus propiedades')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Texto' }))
    expect(ref.current?.getData().fields).toHaveLength(2)
    expect(ref.current?.undo()).toBe(true)
    expect(ref.current?.getData().fields).toHaveLength(1)
    expect(ref.current?.redo()).toBe(true)
    expect(ref.current?.getData().fields).toHaveLength(2)

    act(() => {
      ref.current?.clear()
    })
    expect(ref.current?.getData().fields).toEqual([])
  })

  it('cambia entre edición, vista previa responsive y modo render', () => {
    render(<FormBuilder defaultValue={parseDefinition([{ type: 'text', name: 'a', label: 'Campo A' }])} />)

    fireEvent.click(screen.getByRole('button', { name: 'Vista previa' }))
    expect(screen.queryByTestId('cfb-canvas')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Campo A')).toBeInTheDocument()

    const mobile = screen.getByRole('button', { name: 'Móvil' })
    fireEvent.click(mobile)
    expect(mobile).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Modo render' }))
    expect(screen.getByRole('button', { name: 'Volver al editor' })).toBeInTheDocument()
    expect(screen.getByLabelText('Campo A')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Deshacer' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Volver al editor' }))
    expect(screen.getByTestId('cfb-canvas')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }))
  })

  it('respeta readOnly y la opción showToolbar=false', () => {
    const ref = createRef<FormBuilderRef>()
    const definition = parseDefinition([{ type: 'text', name: 'a', label: 'Campo A' }])
    const { unmount } = render(
      <FormBuilder ref={ref} defaultValue={definition} options={{ readOnly: true }} />,
    )

    expect(screen.getByRole('button', { name: 'Texto' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Deshacer' })).toBeDisabled()
    fireEvent.click(card('a'))
    expect(screen.getByLabelText('Etiqueta')).toBeDisabled()
    expect(screen.queryByRole('button', { name: /^Eliminar campo/ })).toBeDisabled()
    unmount()

    render(<FormBuilder defaultValue={definition} options={{ showToolbar: false }} />)
    expect(screen.queryByRole('button', { name: 'Deshacer' })).not.toBeInTheDocument()
    expect(screen.getByTestId('cfb-canvas')).toBeInTheDocument()
  })

  it('traduce la interfaz con locale/messages', () => {
    render(<FormBuilder options={{ locale: 'en', messages: { en: { text: 'Short text' } } }} />)
    expect(screen.getByRole('button', { name: 'Short text' })).toBeInTheDocument()
    expect(screen.getByText('Controls')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument()
    expect(screen.getByText('Drag a control here to start')).toBeInTheDocument()
  })

  it('emite callbacks de selección, edición y movimiento de campos', () => {
    const onFieldSelect = vi.fn()
    const onOpenFieldEdit = vi.fn()
    const onCloseFieldEdit = vi.fn()
    const definition = parseDefinition([
      { type: 'text', name: 'a', label: 'A' },
      { type: 'text', name: 'b', label: 'B' },
    ])
    render(
      <FormBuilder
        defaultValue={definition}
        onFieldSelect={onFieldSelect}
        onOpenFieldEdit={onOpenFieldEdit}
        onCloseFieldEdit={onCloseFieldEdit}
      />,
    )

    fireEvent.click(card('a'))
    expect(onFieldSelect).toHaveBeenLastCalledWith('a')
    expect(onOpenFieldEdit).toHaveBeenCalledWith('a')

    fireEvent.click(within(card('a')).getByRole('button', { name: /^Eliminar campo/ }))
    expect(onCloseFieldEdit).toHaveBeenCalledWith('a')
    expect(onFieldSelect).toHaveBeenLastCalledWith(null)
  })
})
