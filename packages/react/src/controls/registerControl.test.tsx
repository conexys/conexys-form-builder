import { fireEvent, render, screen, within } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { parseDefinition } from '@conexys/form-builder-core'

import { FormRender } from '../FormRender'
import { FormBuilder } from '../builder/FormBuilder'
import type { FormBuilderRef } from '../builder/types'
import { registerControl, unregisterControl, type ControlComponentProps } from './registry'

function RatingControl({
  value,
  onChange,
  config,
  disabled,
  readOnly,
  id,
  name,
  error,
}: ControlComponentProps) {
  const max = typeof config.max === 'number' ? config.max : 5
  return (
    <div data-testid="rating-control" id={id} data-name={name} data-error={error ?? ''}>
      {Array.from({ length: max }, (_, index) => {
        const score = index + 1
        return (
          <button
            key={score}
            type="button"
            disabled={disabled}
            aria-label={`Nota ${score}`}
            onClick={() => {
              if (!readOnly) {
                onChange(score)
              }
            }}
          >
            {score}
          </button>
        )
      })}
      <output data-testid="rating-value">{String(value ?? '')}</output>
    </div>
  )
}

function registerRating(): void {
  registerControl({
    type: 'rating',
    label: 'Valoración',
    icon: '★',
    component: RatingControl,
    defaultField: {
      description: 'Puntúa del 1 al 5',
      controlConfig: { max: 5 },
    },
  })
}

afterEach(() => {
  unregisterControl('rating')
})

describe('registerControl', () => {
  it('renderiza un control registrado en FormRender con config por tipo y onChange', () => {
    registerRating()
    const definition = parseDefinition([
      { type: 'custom', name: 'valoracion', label: 'Valoración', controlConfig: { type: 'rating' } },
    ])
    const onChange = vi.fn()

    render(
      <FormRender
        definition={definition}
        controlConfig={{ rating: { max: 3 } }}
        onChange={onChange}
        errors={{ valoracion: '' }}
      />,
    )

    expect(screen.getByTestId('rating-control')).toBeInTheDocument()
    expect(screen.getByTestId('rating-control')).toHaveAttribute('data-name', 'valoracion')
    expect(within(screen.getByTestId('rating-control')).getAllByRole('button')).toHaveLength(3)

    fireEvent.click(screen.getByRole('button', { name: 'Nota 2' }))
    expect(onChange).toHaveBeenCalledWith({ valoracion: 2 }, 'valoracion')
    expect(screen.getByTestId('rating-value')).toHaveTextContent('2')
  })

  it('pasa estado disabled/readOnly/error y muestra el error del campo', () => {
    registerRating()
    const definition = parseDefinition([
      { type: 'custom', name: 'valoracion', label: 'Valoración', controlConfig: { type: 'rating' } },
    ])

    const { unmount } = render(
      <FormRender definition={definition} disabled errors={{ valoracion: 'Falta la nota' }} />,
    )
    expect(screen.getByRole('button', { name: 'Nota 1' })).toBeDisabled()
    expect(screen.getByTestId('rating-control')).toHaveAttribute('data-error', 'Falta la nota')
    expect(screen.getByText('Falta la nota')).toBeInTheDocument()
    unmount()

    const onChange = vi.fn()
    render(<FormRender definition={definition} readOnly onChange={onChange} />)
    const button = screen.getByRole('button', { name: 'Nota 1' })
    expect(button).not.toBeDisabled()
    fireEvent.click(button)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('vuelve al marcador si el control no está registrado', () => {
    const definition = parseDefinition([
      { type: 'custom', name: 'valoracion', label: 'Valoración', controlConfig: { type: 'rating' } },
    ])
    render(<FormRender definition={definition} />)
    expect(screen.queryByTestId('rating-control')).not.toBeInTheDocument()
    expect(screen.getByText('Personalizado: rating')).toBeInTheDocument()
  })

  it('añade el control registrado a la paleta del editor y crea el campo con sus defaults', () => {
    registerRating()
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)

    const palette = screen.getByRole('complementary', { name: 'Controles' })
    const button = within(palette).getByRole('button', { name: 'Valoración' })
    fireEvent.click(button)

    const fields = ref.current?.getData().fields ?? []
    expect(fields).toHaveLength(1)
    expect(fields[0]).toMatchObject({
      type: 'custom',
      label: 'Valoración',
      description: 'Puntúa del 1 al 5',
      controlConfig: { type: 'rating', max: 5 },
    })
    // La vista previa del lienzo usa el componente registrado
    expect(screen.getByTestId('rating-control')).toBeInTheDocument()
    // Y el panel de propiedades muestra el JSON de controlConfig
    const configInput = screen.getByLabelText('Configuración del control (JSON)') as HTMLTextAreaElement
    expect(JSON.parse(configInput.value)).toEqual({ type: 'rating', max: 5 })
  })
})
