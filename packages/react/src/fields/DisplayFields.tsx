import { createElement } from 'react'

import type { ButtonField, CustomField, HeaderField, ParagraphField } from '@conexys/form-builder-core'

import { useFormRenderContext } from '../context'
import { getControl } from '../controls/registry'
import { cx, displayText, fieldInputId, labelText, styleFromString } from '../field-utils'
import { FieldLabel, FieldMessages } from './FieldParts'

const HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'])

/** Encabezado (no es un campo con datos). */
export function HeaderFieldInput({ field }: { field: HeaderField }) {
  const { i18n } = useFormRenderContext()
  const tag = field.subtype !== undefined && HEADING_TAGS.has(field.subtype) ? field.subtype : 'h2'
  return (
    <div className="cfb-field cfb-field--header" data-field-id={field.id} data-field-type="header">
      {createElement(
        tag,
        { className: cx('cfb-header', field.className), style: styleFromString(field.style) },
        displayText(field, i18n),
      )}
    </div>
  )
}

/** Párrafo de texto (no es un campo con datos). */
export function ParagraphFieldInput({ field }: { field: ParagraphField }) {
  const { i18n } = useFormRenderContext()
  return (
    <div className="cfb-field cfb-field--paragraph" data-field-id={field.id} data-field-type="paragraph">
      <p className={cx('cfb-paragraph', field.className)} style={styleFromString(field.style)}>
        {displayText(field, i18n)}
      </p>
    </div>
  )
}

/** Botón de acción del formulario. */
export function ButtonFieldInput({ field }: { field: ButtonField }) {
  const { i18n, disabled } = useFormRenderContext()
  return (
    <div className="cfb-field cfb-field--button" data-field-id={field.id} data-field-type="button">
      <button
        type={field.subtype ?? 'button'}
        name={field.name}
        value={field.value}
        className={cx('cfb-button', field.buttonStyle, field.className)}
        style={styleFromString(field.style)}
        disabled={disabled || field.disabled === true || undefined}
      >
        {labelText(field, i18n)}
      </button>
    </div>
  )
}

/** Control personalizado: usa el registro (`registerControl`) o muestra un marcador si no existe. */
export function CustomFieldInput({ field }: { field: CustomField }) {
  const { formId, i18n, values, errors, disabled, readOnly, controlConfig, setValue, blurField } =
    useFormRenderContext()
  const id = fieldInputId(formId, field)
  const error = errors[field.name]
  const controlType =
    typeof field.controlConfig?.type === 'string'
      ? field.controlConfig.type
      : typeof field.attrs?.component === 'string'
        ? field.attrs.component
        : undefined
  const definition = controlType !== undefined ? getControl(controlType) : undefined

  if (definition) {
    const Component = definition.component
    const config: Record<string, unknown> = {
      ...(controlType !== undefined ? controlConfig?.[controlType] : undefined),
      ...(field.controlConfig ?? {}),
    }
    return (
      <div
        className={cx('cfb-field', 'cfb-field--custom', error ? 'cfb-field--error' : undefined)}
        data-field-id={field.id}
        data-field-type="custom"
      >
        <FieldLabel field={field} id={id} i18n={i18n} />
        <Component
          field={field}
          value={values[field.name] ?? ''}
          onChange={(value) => setValue(field, value)}
          onBlur={() => blurField(field)}
          id={id}
          name={field.name}
          disabled={disabled || field.disabled === true}
          readOnly={readOnly}
          error={error}
          i18n={i18n}
          config={config}
        />
        <FieldMessages field={field} id={id} error={error} />
      </div>
    )
  }

  const component =
    controlType ?? (typeof field.attrs?.component === 'string' ? field.attrs.component : field.name)

  return (
    <div className="cfb-field cfb-field--custom" data-field-id={field.id} data-field-type="custom">
      <FieldLabel field={field} id={id} i18n={i18n} />
      <div className="cfb-custom-placeholder" id={id} data-component={component}>
        {i18n.t('custom')}: {component}
      </div>
    </div>
  )
}
