import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { parseDefinition } from '@conexys/form-builder-core'

import { useFormRender } from './useFormRender'

const definition = parseDefinition([{ type: 'text', name: 'nombre', label: 'Nombre', required: true }])

describe('useFormRender', () => {
  it('gestiona valores, cambios, envío, errores y reset en modo no controlado', () => {
    const onSubmit = vi.fn()
    const onChange = vi.fn()
    const onFieldChange = vi.fn()
    const { result } = renderHook(() => useFormRender({ definition, onSubmit, onChange, onFieldChange }))

    expect(result.current.values).toEqual({ nombre: '' })

    act(() => {
      result.current.setValue('nombre', 'Ana')
    })
    expect(result.current.values).toEqual({ nombre: 'Ana' })
    expect(onChange).toHaveBeenCalledWith({ nombre: 'Ana' }, 'nombre')
    expect(onFieldChange).toHaveBeenCalledWith('nombre', 'Ana', expect.objectContaining({ name: 'nombre' }))

    let valid = false
    act(() => {
      valid = result.current.handleSubmit()
    })
    expect(valid).toBe(true)
    expect(onSubmit).toHaveBeenCalledWith({ nombre: 'Ana' }, undefined)

    act(() => {
      result.current.setValue('nombre', '')
    })
    expect(result.current.values).toEqual({ nombre: '' })

    let errors: Record<string, string> = {}
    act(() => {
      errors = result.current.validate()
    })
    expect(errors).toEqual({ nombre: 'Este campo es obligatorio' })
    expect(result.current.errors).toEqual(errors)

    let fieldError: string | undefined
    act(() => {
      fieldError = result.current.validateField('nombre')
    })
    expect(fieldError).toBe('Este campo es obligatorio')
    expect(result.current.validateField('no-existe')).toBeUndefined()

    act(() => {
      result.current.clearErrors()
    })
    expect(result.current.errors).toEqual({})

    act(() => {
      result.current.setValue('nombre', 'Otra')
      result.current.reset()
    })
    expect(result.current.values).toEqual({ nombre: '' })

    act(() => {
      result.current.reset({ nombre: 'Inicial' })
    })
    expect(result.current.values).toEqual({ nombre: 'Inicial' })
  })

  it('llama onInvalid y bloquea el envío cuando hay errores', () => {
    const onSubmit = vi.fn()
    const onInvalid = vi.fn()
    const { result } = renderHook(() => useFormRender({ definition, onSubmit, onInvalid }))

    let valid = true
    act(() => {
      valid = result.current.handleSubmit()
    })
    expect(valid).toBe(false)
    expect(onSubmit).not.toHaveBeenCalled()
    expect(onInvalid).toHaveBeenCalledWith({ nombre: 'Este campo es obligatorio' })
    expect(result.current.errors).toEqual({ nombre: 'Este campo es obligatorio' })
  })

  it('mezcla errores externos y bloquea el envío', () => {
    const onSubmit = vi.fn()
    const { result } = renderHook(() =>
      useFormRender({
        definition,
        defaultValues: { nombre: 'Ana' },
        errors: { nombre: 'Error del servidor' },
        onSubmit,
      }),
    )
    expect(result.current.errors).toEqual({ nombre: 'Error del servidor' })
    let valid = true
    act(() => {
      valid = result.current.handleSubmit()
    })
    expect(valid).toBe(false)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('actualiza los valores por defecto cuando cambia la definición en modo no controlado', () => {
    const { result, rerender } = renderHook(({ def }) => useFormRender({ definition: def }), {
      initialProps: { def: definition },
    })
    act(() => {
      result.current.setValue('nombre', 'Ana')
    })
    expect(result.current.values).toEqual({ nombre: 'Ana' })

    const withEmail = parseDefinition([
      { type: 'text', name: 'nombre' },
      { type: 'text', name: 'email' },
    ])
    rerender({ def: withEmail })
    expect(result.current.values).toEqual({ nombre: 'Ana', email: '' })

    const onlyEmail = parseDefinition([{ type: 'text', name: 'email' }])
    rerender({ def: onlyEmail })
    expect(result.current.values).toEqual({ email: '' })
  })

  it('funciona en modo controlado sin mutar los valores por su cuenta', () => {
    const onChange = vi.fn()
    const controlled = { nombre: 'Fijo' }
    const { result } = renderHook(() => useFormRender({ definition, values: controlled, onChange }))
    act(() => {
      result.current.setValue('nombre', 'Otro')
    })
    expect(result.current.values).toEqual({ nombre: 'Fijo' })
    expect(onChange).toHaveBeenCalledWith({ nombre: 'Otro' }, 'nombre')
  })
})
