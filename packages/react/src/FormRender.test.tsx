import { act, fireEvent, render, screen } from '@testing-library/react'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { parseDefinition, type FormValues } from '@conexys/form-builder-core'

import { FormRender, type FormRenderRef } from './FormRender'
import registro from '../../../examples/registro.json'

const definition = parseDefinition([
  { type: 'header', name: 'cabecera', subtype: 'h2', label: 'Registro' },
  {
    type: 'text',
    name: 'email',
    subtype: 'email',
    label: 'Email',
    description: 'Tu correo electrónico',
    placeholder: 'tu@correo.com',
    required: true,
    minLength: 5,
  },
  { type: 'text', name: 'username', label: 'Usuario', pattern: '^[a-z]+$' },
  { type: 'textarea', name: 'bio', label: 'Biografía', rows: 3 },
  {
    type: 'select',
    name: 'status',
    label: 'Estado',
    required: true,
    placeholder: 'Elige una opción',
    values: [
      { label: 'Activo', value: 'active' },
      { label: 'Pendiente', value: 'pending' },
    ],
  },
  {
    type: 'checkbox-group',
    name: 'extras',
    label: 'Extras',
    required: true,
    inline: true,
    values: [
      { label: 'Extra A', value: 'a' },
      { label: 'Extra B', value: 'b' },
    ],
  },
  {
    type: 'radio-group',
    name: 'plan',
    label: 'Plan',
    inline: true,
    values: [
      { label: 'Free', value: 'free' },
      { label: 'Pro', value: 'pro' },
    ],
  },
  { type: 'checkbox', name: 'acepto', label: 'Acepto los términos', required: true },
  { type: 'date', name: 'fecha', label: 'Fecha', min: '2020-01-01' },
  { type: 'number', name: 'edad', label: 'Edad', min: 18 },
  { type: 'file', name: 'cv', label: 'CV' },
  { type: 'hidden', name: 'token', value: 'abc' },
  {
    type: 'autocomplete',
    name: 'ciudad',
    label: 'Ciudad',
    values: [{ label: 'Madrid', value: 'Madrid' }],
  },
  { type: 'paragraph', name: 'nota', label: 'Rellena todos los campos.' },
  { type: 'button', name: 'enviar', subtype: 'submit', label: 'Enviar' },
])

function field(updates: Record<string, unknown>[] = []) {
  return parseDefinition([...definition.fields, ...updates] as never)
}

describe('<FormRender />', () => {
  it('renderiza controles accesibles con label, name, required y descripción', () => {
    const { container } = render(<FormRender definition={definition} ariaLabel="Formulario de registro" />)

    expect(screen.getByRole('heading', { level: 2, name: 'Registro' })).toBeInTheDocument()
    expect(screen.getByText('Rellena todos los campos.')).toBeInTheDocument()
    expect(screen.getByRole('form', { name: 'Formulario de registro' })).toBeInTheDocument()

    const email = screen.getByLabelText(/Email/)
    expect(email).toHaveAttribute('type', 'email')
    expect(email).toHaveAttribute('name', 'email')
    expect(email).toBeRequired()
    expect(email).toHaveAttribute('placeholder', 'tu@correo.com')
    expect(email).toHaveAccessibleDescription('Tu correo electrónico')

    expect(screen.getByLabelText(/Usuario/)).toHaveAttribute('name', 'username')
    expect(screen.getByLabelText(/Biografía/)).toHaveAttribute('rows', '3')
    expect(screen.getByLabelText(/Estado/)).toHaveAttribute('name', 'status')
    expect(screen.getByRole('group', { name: /Extras/ })).toBeInTheDocument()
    expect(screen.getByLabelText('Extra A')).toHaveAttribute('type', 'checkbox')
    expect(screen.getByLabelText('Pro')).toHaveAttribute('type', 'radio')
    expect(screen.getByLabelText(/Acepto los términos/)).toHaveAttribute('type', 'checkbox')
    expect(screen.getByLabelText(/Fecha/)).toHaveAttribute('type', 'date')
    expect(screen.getByLabelText(/Edad/)).toHaveAttribute('type', 'number')
    expect(screen.getByLabelText(/CV/)).toHaveAttribute('type', 'file')
    expect(screen.getByLabelText(/Ciudad/)).toHaveAttribute('list')
    expect(screen.getByRole('button', { name: 'Enviar' })).toHaveAttribute('type', 'submit')

    const hidden = container.querySelector('input[name="token"]') as HTMLInputElement
    expect(hidden).toHaveAttribute('type', 'hidden')
    expect(hidden).toHaveValue('abc')
  })

  it('valida al enviar, muestra errores accesibles y no llama a onSubmit', () => {
    const onSubmit = vi.fn()
    const onInvalid = vi.fn()
    const { container } = render(
      <FormRender definition={definition} onSubmit={onSubmit} onInvalid={onInvalid} />,
    )

    fireEvent.submit(container.querySelector('form') as HTMLFormElement)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(onInvalid).toHaveBeenCalledTimes(1)
    const errors = onInvalid.mock.calls[0]?.[0] as Record<string, string>
    expect(Object.keys(errors).sort()).toEqual(['acepto', 'email', 'extras', 'status'])
    expect(screen.getAllByText('Este campo es obligatorio')).toHaveLength(4)

    const email = screen.getByLabelText(/Email/)
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAccessibleDescription('Tu correo electrónico Este campo es obligatorio')
  })

  it('envía los valores cuando el formulario es válido', () => {
    const onSubmit = vi.fn()
    const { container } = render(<FormRender definition={definition} onSubmit={onSubmit} />)

    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'ana@example.com' } })
    fireEvent.change(screen.getByLabelText(/Estado/), { target: { value: 'active' } })
    fireEvent.click(screen.getByLabelText('Extra A'))
    fireEvent.click(screen.getByLabelText('Extra B'))
    fireEvent.click(screen.getByLabelText('Extra B'))
    fireEvent.click(screen.getByLabelText(/Acepto los términos/))
    fireEvent.click(screen.getByLabelText('Pro'))

    fireEvent.submit(container.querySelector('form') as HTMLFormElement)

    expect(onSubmit).toHaveBeenCalledTimes(1)
    const [values, event] = onSubmit.mock.calls[0] as [Record<string, unknown>, SubmitEvent]
    expect(values).toMatchObject({
      email: 'ana@example.com',
      status: 'active',
      extras: ['a'],
      plan: 'pro',
      acepto: true,
      token: 'abc',
      bio: '',
      username: '',
    })
    expect(event).toBeTruthy()
    expect(screen.queryByText('Este campo es obligatorio')).not.toBeInTheDocument()
  })

  it('muestra errores al perder el foco y los limpia al escribir', () => {
    render(<FormRender definition={definition} />)
    const email = screen.getByLabelText(/Email/)

    fireEvent.blur(email)
    expect(screen.getByText('Este campo es obligatorio')).toBeInTheDocument()
    expect(email).toHaveAttribute('aria-invalid', 'true')

    fireEvent.change(email, { target: { value: 'ana@example.com' } })
    expect(screen.queryByText('Este campo es obligatorio')).not.toBeInTheDocument()
    expect(email).not.toHaveAttribute('aria-invalid')
  })

  it('funciona como componente controlado', () => {
    const onChange = vi.fn()
    function Controlled() {
      const [values, setValues] = useState<FormValues>({ email: 'inicial@example.com' })
      return (
        <FormRender
          definition={definition}
          values={values}
          onChange={(next, name) => {
            onChange(next, name)
            setValues(next)
          }}
        />
      )
    }

    render(<Controlled />)
    const email = screen.getByLabelText(/Email/)
    expect(email).toHaveValue('inicial@example.com')

    fireEvent.change(email, { target: { value: 'otro@example.com' } })
    expect(email).toHaveValue('otro@example.com')
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ email: 'otro@example.com' }), 'email')
  })

  it('aplica defaultValues en modo no controlado', () => {
    render(
      <FormRender
        definition={definition}
        defaultValues={{ email: 'pre@example.com', acepto: true, extras: ['b'] }}
      />,
    )
    expect(screen.getByLabelText(/Email/)).toHaveValue('pre@example.com')
    expect(screen.getByLabelText(/Acepto los términos/)).toBeChecked()
    expect(screen.getByLabelText('Extra B')).toBeChecked()
    expect(screen.getByLabelText('Extra A')).not.toBeChecked()
  })

  it('usa valores por defecto de la definición y de tipos checkbox/number/date', () => {
    render(<FormRender definition={field()} />)
    expect(screen.getByLabelText(/Acepto los términos/)).not.toBeChecked()
    expect(screen.getByLabelText(/Fecha/)).toHaveValue('')
    expect(screen.getByLabelText(/Edad/)).toHaveValue(null)
  })

  it('respeta disabled y readOnly', () => {
    const onChange = vi.fn()
    const disabledRender = render(<FormRender definition={definition} disabled onChange={onChange} />)
    expect(screen.getByLabelText(/Email/)).toBeDisabled()
    expect(screen.getByLabelText(/Estado/)).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled()
    disabledRender.unmount()

    const { container } = render(<FormRender definition={definition} readOnly onChange={onChange} />)
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'x@y.co' } })
    fireEvent.click(screen.getByLabelText(/Acepto los términos/))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('muestra errores externos y bloquea el envío', () => {
    const onSubmit = vi.fn()
    const { container } = render(
      <FormRender
        definition={parseDefinition([{ type: 'text', name: 'nombre', label: 'Nombre' }])}
        values={{ nombre: 'Ana' }}
        errors={{ nombre: 'El nombre ya está en uso' }}
        onSubmit={onSubmit}
      />,
    )
    expect(screen.getByText('El nombre ya está en uso')).toBeInTheDocument()
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('aplica tema, layout, submitLabel y className', () => {
    const { container } = render(
      <FormRender
        definition={parseDefinition([{ type: 'text', name: 'nombre', label: 'Nombre' }])}
        theme="conexys"
        layout="inline"
        submitLabel="Guardar"
        className="mi-form"
      />,
    )
    expect(container.querySelector('.cfb-theme-conexys')).toBeTruthy()
    const form = container.querySelector('form')
    expect(form).toHaveClass('cfb-layout-inline', 'mi-form')
    expect(screen.getByRole('button', { name: 'Guardar' })).toHaveAttribute('type', 'submit')
  })

  it('traduce mensajes y labels con locale/messages', () => {
    const localized = parseDefinition([
      { type: 'text', name: 'email', labelKey: 'login.email', label: 'Email', required: true },
    ])
    render(
      <FormRender definition={localized} locale="en" messages={{ en: { 'login.email': 'Email address' } }} />,
    )
    expect(screen.getByLabelText(/Email address/)).toBeInTheDocument()
    fireEvent.blur(screen.getByLabelText(/Email address/))
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })

  it('expone validate/getValues/reset por ref', () => {
    const ref = createRef<FormRenderRef>()
    render(
      <FormRender
        ref={ref}
        definition={parseDefinition([{ type: 'text', name: 'nombre', label: 'Nombre', required: true }])}
      />,
    )

    expect(ref.current?.getValues()).toEqual({ nombre: '' })
    let validationErrors: Record<string, string> | undefined
    act(() => {
      validationErrors = ref.current?.validate()
    })
    expect(validationErrors).toEqual({ nombre: 'Este campo es obligatorio' })
    expect(screen.getByText('Este campo es obligatorio')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Nombre/), { target: { value: 'Ana' } })
    expect(ref.current?.getValues()).toEqual({ nombre: 'Ana' })
    act(() => {
      ref.current?.reset({ nombre: 'Braulio' })
    })
    expect(screen.getByLabelText(/Nombre/)).toHaveValue('Braulio')
  })

  it('renderiza el ejemplo de registro mejorado y permite enviarlo', () => {
    const onSubmit = vi.fn()
    const registroDefinition = parseDefinition(registro)
    const { container } = render(
      <FormRender definition={registroDefinition} onSubmit={onSubmit} submitLabel="Crear cuenta" />,
    )

    expect(screen.getByLabelText(/Correo electrónico/)).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText(/Contraseña/)).toHaveAttribute('type', 'password')
    expect(screen.getByLabelText(/Tipo de usuario/)).toHaveDisplayValue('Selecciona una opción')
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Correo electrónico/), { target: { value: 'ana@example.com' } })
    fireEvent.change(screen.getByLabelText(/Usuario/), { target: { value: 'ana_1' } })
    fireEvent.change(screen.getByLabelText(/Contraseña/), { target: { value: 'secreto123' } })
    fireEvent.change(screen.getByLabelText(/^Nombre/), { target: { value: 'Ana' } })
    fireEvent.change(screen.getByLabelText(/Apellidos/), { target: { value: 'Pérez' } })
    fireEvent.change(screen.getByLabelText(/Biografía/), { target: { value: 'Hola' } })
    fireEvent.change(screen.getByLabelText(/Tipo de usuario/), { target: { value: 'no' } })
    fireEvent.change(screen.getByLabelText(/Estado/), { target: { value: 'active' } })
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      email: 'ana@example.com',
      username: 'ana_1',
      password: 'secreto123',
      name: 'Ana',
      lastname: 'Pérez',
      biography: 'Hola',
      user_type: 'no',
      status: 'active',
    })
  })
})
