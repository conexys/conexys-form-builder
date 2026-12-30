import { fireEvent, render, screen, within } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'

import { parseDefinition } from '@conexys/form-builder-core'
import type { FieldOption, FormField } from '@conexys/form-builder-core'

import { FormBuilder } from './FormBuilder'
import { PALETTE_TYPES } from './defaults'
import type { FormBuilderRef } from './types'

function palette(): HTMLElement {
  return screen.getByRole('complementary', { name: 'Controles' })
}

function add(name: string): void {
  fireEvent.click(within(palette()).getByRole('button', { name }))
}

function lastField(ref: { current: FormBuilderRef | null }): FormField {
  const fields = ref.current?.getData().fields ?? []
  const field = fields[fields.length - 1]
  if (!field) {
    throw new Error('No hay campos en el formulario')
  }
  return field
}

function valuesOf(ref: { current: FormBuilderRef | null }): FieldOption[] {
  const field = lastField(ref) as FormField & { values?: FieldOption[] }
  return field.values ?? []
}

describe('F4 — panel de propiedades completo', () => {
  it('permite añadir los 15 tipos desde la paleta y el JSON resultante es válido', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)

    const labels = [
      'Texto',
      'Área de texto',
      'Desplegable',
      'Grupo de casillas',
      'Grupo de opciones',
      'Casilla',
      'Fecha',
      'Archivo',
      'Número',
      'Autocompletar',
      'Campo oculto',
      'Encabezado',
      'Párrafo',
      'Botón',
      'Personalizado',
    ]
    labels.forEach(add)

    const definition = ref.current?.getData()
    expect(definition?.fields.map((field) => field.type)).toEqual([...PALETTE_TYPES])
    expect(() => parseDefinition(definition)).not.toThrow()
    expect(within(palette()).getAllByRole('button')).toHaveLength(PALETTE_TYPES.length)
  })

  it('edita el subtipo de text, date, number, header y button', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)

    add('Texto')
    expect(screen.getByLabelText('Subtipo')).toHaveValue('text')
    fireEvent.change(screen.getByLabelText('Subtipo'), { target: { value: 'email' } })
    expect(lastField(ref)).toMatchObject({ type: 'text', subtype: 'email' })

    add('Fecha')
    fireEvent.change(screen.getByLabelText('Subtipo'), { target: { value: 'time' } })
    expect(lastField(ref)).toMatchObject({ type: 'date', subtype: 'time' })

    add('Número')
    fireEvent.change(screen.getByLabelText('Subtipo'), { target: { value: 'range' } })
    expect(lastField(ref)).toMatchObject({ type: 'number', subtype: 'range' })

    add('Encabezado')
    fireEvent.change(screen.getByLabelText('Subtipo'), { target: { value: 'h1' } })
    expect(lastField(ref)).toMatchObject({ type: 'header', subtype: 'h1' })

    add('Botón')
    fireEvent.change(screen.getByLabelText('Subtipo'), { target: { value: 'submit' } })
    expect(lastField(ref)).toMatchObject({ type: 'button', subtype: 'submit' })
  })

  it('edita longitudes, patrón y autocomplete en text y rows en textarea', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)
    add('Texto')

    const min = screen.getByLabelText('Longitud mínima')
    fireEvent.change(min, { target: { value: '3' } })
    fireEvent.blur(min)
    expect(lastField(ref)).toMatchObject({ minLength: 3 })

    const max = screen.getByLabelText('Longitud máxima')
    fireEvent.change(max, { target: { value: '10' } })
    fireEvent.blur(max)
    expect(lastField(ref)).toMatchObject({ maxLength: 10 })

    // Un valor inválido no se aplica
    const minAgain = screen.getByLabelText('Longitud mínima')
    fireEvent.change(minAgain, { target: { value: '-2' } })
    fireEvent.blur(minAgain)
    expect(lastField(ref)).toMatchObject({ minLength: 3 })

    fireEvent.change(screen.getByLabelText('Patrón (regex)'), { target: { value: '^[a-z]+$' } })
    fireEvent.change(screen.getByLabelText('Autocompletar (autocomplete)'), {
      target: { value: 'given-name' },
    })
    expect(lastField(ref)).toMatchObject({ pattern: '^[a-z]+$', autocomplete: 'given-name' })

    add('Área de texto')
    const rows = screen.getByLabelText('Filas')
    fireEvent.change(rows, { target: { value: '5' } })
    fireEvent.blur(rows)
    expect(lastField(ref)).toMatchObject({ type: 'textarea', rows: 5 })
  })

  it('edita opciones: etiquetas, valores, seleccionada, deshabilitada, orden, añadir/quitar y multiple', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)
    add('Desplegable')

    expect(valuesOf(ref)).toHaveLength(2)

    fireEvent.change(screen.getByLabelText('Etiqueta 1'), { target: { value: 'Activo' } })
    fireEvent.change(screen.getByLabelText('Valor 1'), { target: { value: 'active' } })
    fireEvent.click(screen.getByLabelText('Seleccionada por defecto 1'))
    fireEvent.click(screen.getByLabelText('Deshabilitada 2'))

    expect(valuesOf(ref)[0]).toMatchObject({ label: 'Activo', value: 'active', selected: true })
    expect(valuesOf(ref)[1]).toMatchObject({ label: 'Opción 2', disabled: true })

    fireEvent.click(screen.getByRole('button', { name: 'Añadir opción' }))
    expect(valuesOf(ref)).toHaveLength(3)
    expect(valuesOf(ref)[2]).toMatchObject({ label: 'Opción 3', value: 'select-option-3' })

    fireEvent.click(screen.getByRole('button', { name: 'Mover arriba: 3' }))
    expect(valuesOf(ref).map((option) => option.label)).toEqual(['Activo', 'Opción 3', 'Opción 2'])

    fireEvent.click(screen.getByRole('button', { name: 'Quitar opción: 2' }))
    expect(valuesOf(ref).map((option) => option.label)).toEqual(['Activo', 'Opción 2'])

    fireEvent.click(screen.getByLabelText('Selección múltiple'))
    expect(lastField(ref)).toMatchObject({ type: 'select', multiple: true })
  })

  it('edita inline/toggle en grupos, casilla individual y opciones de archivo', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)

    add('Grupo de casillas')
    fireEvent.click(screen.getByLabelText('En fila'))
    fireEvent.click(screen.getByLabelText('Estilo interruptor'))
    expect(lastField(ref)).toMatchObject({ type: 'checkbox-group', inline: true, toggle: true })

    add('Grupo de opciones')
    fireEvent.click(screen.getByLabelText('En fila'))
    expect(lastField(ref)).toMatchObject({ type: 'radio-group', inline: true })
    expect(screen.queryByLabelText('Estilo interruptor')).not.toBeInTheDocument()

    add('Casilla')
    fireEvent.click(screen.getByLabelText('Estilo interruptor'))
    fireEvent.click(screen.getByLabelText('Marcada por defecto'))
    expect(lastField(ref)).toMatchObject({ type: 'checkbox', toggle: true, checked: true })

    add('Archivo')
    fireEvent.click(screen.getByLabelText('Selección múltiple'))
    fireEvent.change(screen.getByLabelText('Tipos aceptados (accept)'), { target: { value: '.pdf,image/*' } })
    expect(lastField(ref)).toMatchObject({ type: 'file', multiple: true, accept: '.pdf,image/*' })
  })

  it('edita min/max/step, valor de hidden y estilo de botón', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)

    add('Número')
    const min = screen.getByLabelText('Mínimo')
    fireEvent.change(min, { target: { value: '1' } })
    fireEvent.blur(min)
    const max = screen.getByLabelText('Máximo')
    fireEvent.change(max, { target: { value: '10' } })
    fireEvent.blur(max)
    const step = screen.getByLabelText('Paso (step)')
    fireEvent.change(step, { target: { value: '2' } })
    fireEvent.blur(step)
    expect(lastField(ref)).toMatchObject({ type: 'number', min: 1, max: 10, step: 2 })

    add('Fecha')
    fireEvent.change(screen.getByLabelText('Mínimo'), { target: { value: '2020-01-01' } })
    fireEvent.change(screen.getByLabelText('Máximo'), { target: { value: '2030-12-31' } })
    expect(lastField(ref)).toMatchObject({ type: 'date', min: '2020-01-01', max: '2030-12-31' })

    add('Campo oculto')
    fireEvent.change(screen.getByLabelText('Valor'), { target: { value: 'abc' } })
    expect(lastField(ref)).toMatchObject({ type: 'hidden', value: 'abc' })

    add('Botón')
    fireEvent.change(screen.getByLabelText('Estilo de botón'), { target: { value: 'cfb-button--primary' } })
    expect(lastField(ref)).toMatchObject({ type: 'button', buttonStyle: 'cfb-button--primary' })
  })

  it('edita controlConfig en custom como JSON validado', () => {
    const ref = createRef<FormBuilderRef>()
    render(<FormBuilder ref={ref} />)
    add('Personalizado')

    const config = screen.getByLabelText('Configuración del control (JSON)')
    expect(config).toHaveValue('{}')

    fireEvent.change(config, { target: { value: '{"type":"mi-widget","max":3}' } })
    fireEvent.blur(config)
    expect(lastField(ref)).toMatchObject({
      type: 'custom',
      controlConfig: { type: 'mi-widget', max: 3 },
    })

    const updated = screen.getByLabelText('Configuración del control (JSON)')
    fireEvent.change(updated, { target: { value: '{malformado' } })
    fireEvent.blur(updated)
    expect(screen.getByText('JSON no válido')).toBeInTheDocument()
    expect(lastField(ref)).toMatchObject({
      controlConfig: { type: 'mi-widget', max: 3 },
    })
  })
})
