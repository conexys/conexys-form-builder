import { forwardRef, useId, useImperativeHandle } from 'react'
import type { FormEvent } from 'react'

import type {
  FormDefinition,
  FormField,
  FormValue,
  FormValues,
  I18nOverrides,
} from '@conexys/form-builder-core'

import { FormRenderContext, type FormRenderContextValue } from './context'
import type { ControlConfigMap } from './controls/registry'
import { cx } from './field-utils'
import { FieldRenderer } from './fields/FieldRenderer'
import { useFormRender } from './hooks/useFormRender'
import type { FormErrorMap } from './validation'

/** Disposición de label y control. */
export type FormRenderLayout = 'vertical' | 'horizontal' | 'inline'

/** Props de `<FormRender />`. */
export interface FormRenderProps {
  /** Definición del formulario (se valida y normaliza al renderizar). */
  definition: FormDefinition
  /** Valores controlados. Si se pasan, el componente no guarda estado propio. */
  values?: FormValues
  /** Valores iniciales en modo no controlado. */
  defaultValues?: FormValues
  /** Errores externos por campo (p. ej. del servidor). */
  errors?: FormErrorMap
  /** Cambio en cualquier campo: `(values, fieldName)`. */
  onChange?: (values: FormValues, fieldName: string) => void
  /** Cambio de un campo concreto. */
  onFieldChange?: (name: string, value: FormValue, field: FormField) => void
  /** Envío válido. */
  onSubmit?: (values: FormValues, event: FormEvent<HTMLFormElement>) => void
  /** Envío con errores de validación. */
  onInvalid?: (errors: FormErrorMap) => void
  /** Idioma (`es` por defecto). */
  locale?: string
  /** Sobrescritura de mensajes por locale. */
  messages?: I18nOverrides
  /** Clase de tema: añade `cfb-theme-<theme>` al contenedor. */
  theme?: string
  /** Disposición del formulario. */
  layout?: FormRenderLayout
  /** Deshabilita todos los controles. */
  disabled?: boolean
  /** Solo lectura: no se emiten cambios desde la UI. */
  readOnly?: boolean
  /** Configuración por tipo para controles personalizados (`controlConfig[type]`). */
  controlConfig?: ControlConfigMap
  /** Si se indica, añade un botón de envío al final. */
  submitLabel?: string
  /** Usa validación nativa del navegador (`noValidate = false`). */
  nativeValidation?: boolean
  className?: string
  /** Id del formulario; también prefija los ids de los controles. */
  id?: string
  ariaLabel?: string
  /** Dirección del texto (`ltr`/`rtl`). */
  dir?: 'ltr' | 'rtl'
}

/** API imperativa de `<FormRender />`. */
export interface FormRenderRef {
  validate(): FormErrorMap
  getValues(): FormValues
  reset(values?: FormValues): void
}

/**
 * Renderiza una definición de formulario con controles accesibles, valores
 * controlados o no controlados, validación y envío.
 */
export const FormRender = forwardRef<FormRenderRef, FormRenderProps>(function FormRender(props, ref) {
  const {
    definition,
    values,
    defaultValues,
    errors: externalErrors,
    onChange,
    onFieldChange,
    onSubmit,
    onInvalid,
    locale,
    messages,
    theme,
    layout = 'vertical',
    disabled = false,
    readOnly = false,
    controlConfig,
    submitLabel,
    nativeValidation = false,
    className,
    id,
    ariaLabel,
    dir,
  } = props

  const reactId = useId().replace(/:/g, '')
  const formId = id ?? `cfb-${reactId}`

  const form = useFormRender({
    definition,
    values,
    defaultValues,
    errors: externalErrors,
    locale,
    messages,
    onChange,
    onFieldChange,
    onSubmit: (submittedValues, event) => {
      if (event) {
        onSubmit?.(submittedValues, event)
      }
    },
    onInvalid,
  })

  useImperativeHandle(
    ref,
    () => ({
      validate: () => form.validate(),
      getValues: () => form.values,
      reset: (nextValues?: FormValues) => form.reset(nextValues),
    }),
    [form],
  )

  const contextValue: FormRenderContextValue = {
    formId,
    i18n: form.i18n,
    values: form.values,
    errors: form.errors,
    disabled,
    readOnly,
    controlConfig,
    setValue: (field, value) => {
      if (readOnly) {
        return
      }
      form.setValue(field.name, value)
    },
    blurField: (field) => {
      form.validateField(field.name)
    },
  }

  return (
    <div className={cx('cfb-form-wrapper', theme ? `cfb-theme-${theme}` : undefined)} dir={dir}>
      <form
        id={formId}
        className={cx('cfb-form', `cfb-layout-${layout}`, className)}
        onSubmit={(event) => {
          form.handleSubmit(event)
        }}
        noValidate={!nativeValidation}
        aria-label={ariaLabel}
      >
        <FormRenderContext.Provider value={contextValue}>
          {form.definition.fields.map((field) => (
            <FieldRenderer key={field.id} field={field} />
          ))}
        </FormRenderContext.Provider>
        {submitLabel ? (
          <div className="cfb-form__actions">
            <button type="submit" className="cfb-button cfb-button--primary" disabled={disabled || undefined}>
              {submitLabel}
            </button>
          </div>
        ) : null}
      </form>
    </div>
  )
})
