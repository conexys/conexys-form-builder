import type {
  CheckboxField,
  CheckboxGroupField,
  RadioGroupField,
  SelectField,
} from '@conexys/form-builder-core'

import { useFormRenderContext } from '../context'
import { cx, fieldInputId, styleFromString, valueAsArray, valueAsString } from '../field-utils'
import { describedBy, FieldLabel, FieldMessages, LabelContent } from './FieldParts'

/** Desplegable simple o múltiple. */
export function SelectFieldInput({ field }: { field: SelectField }) {
  const { formId, i18n, values, errors, disabled, setValue, blurField } = useFormRenderContext()
  const id = fieldInputId(formId, field)
  const error = errors[field.name]
  const multiple = field.multiple === true
  const rawValue = values[field.name]
  const value = multiple ? valueAsArray(rawValue) : valueAsString(rawValue)
  const showEmptyOption = !multiple && (field.placeholder !== undefined || field.required === true)
  const emptyOptionLabel = field.placeholder ?? i18n.t('selectPlaceholder')

  return (
    <div
      className={cx('cfb-field', 'cfb-field--select', error ? 'cfb-field--error' : undefined)}
      data-field-id={field.id}
      data-field-type="select"
    >
      <FieldLabel field={field} id={id} i18n={i18n} />
      <select
        id={id}
        name={field.name}
        className={cx('cfb-select', field.className)}
        style={styleFromString(field.style)}
        multiple={multiple || undefined}
        value={value}
        required={field.required === true || undefined}
        disabled={disabled || field.disabled === true || undefined}
        aria-invalid={error ? true : undefined}
        aria-required={field.required === true || undefined}
        aria-describedby={describedBy(id, field, error)}
        onChange={(event) => {
          if (multiple) {
            setValue(
              field,
              Array.from(event.target.selectedOptions).map((option) => option.value),
            )
          } else {
            setValue(field, event.target.value)
          }
        }}
        onBlur={() => blurField(field)}
      >
        {showEmptyOption ? <option value="">{emptyOptionLabel}</option> : null}
        {field.values.map((option, index) => (
          <option
            key={`${option.value}-${index}`}
            value={option.value}
            disabled={option.disabled === true || undefined}
          >
            {option.label}
          </option>
        ))}
      </select>
      <FieldMessages field={field} id={id} error={error} />
    </div>
  )
}

/** Grupo de casillas (selección múltiple). */
export function CheckboxGroupFieldInput({ field }: { field: CheckboxGroupField }) {
  const { formId, i18n, values, errors, disabled, setValue, blurField } = useFormRenderContext()
  const id = fieldInputId(formId, field)
  const error = errors[field.name]
  const selected = valueAsArray(values[field.name])

  const toggleOption = (optionValue: string, checked: boolean) => {
    const next = checked ? [...selected, optionValue] : selected.filter((item) => item !== optionValue)
    setValue(field, next)
  }

  return (
    <fieldset
      className={cx(
        'cfb-field',
        'cfb-field--checkbox-group',
        field.inline === true ? 'cfb-field--inline' : undefined,
        error ? 'cfb-field--error' : undefined,
      )}
      data-field-id={field.id}
      data-field-type="checkbox-group"
      aria-required={field.required === true || undefined}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, field, error)}
    >
      <legend className="cfb-label">
        <LabelContent field={field} i18n={i18n} />
      </legend>
      <div className={cx('cfb-options', field.inline === true ? 'cfb-options--inline' : undefined)}>
        {field.values.map((option, index) => {
          const optionId = `${id}-${index}`
          return (
            <label
              key={`${option.value}-${index}`}
              className={cx('cfb-option', field.toggle === true ? 'cfb-option--toggle' : undefined)}
              htmlFor={optionId}
            >
              <input
                id={optionId}
                type="checkbox"
                name={field.name}
                value={option.value}
                checked={selected.includes(option.value)}
                disabled={disabled || option.disabled === true || undefined}
                onChange={(event) => toggleOption(option.value, event.target.checked)}
                onBlur={() => blurField(field)}
                aria-invalid={error ? true : undefined}
              />
              <span className="cfb-option__label">{option.label}</span>
            </label>
          )
        })}
      </div>
      <FieldMessages field={field} id={id} error={error} />
    </fieldset>
  )
}

/** Grupo de opciones (selección única). */
export function RadioGroupFieldInput({ field }: { field: RadioGroupField }) {
  const { formId, i18n, values, errors, disabled, setValue, blurField } = useFormRenderContext()
  const id = fieldInputId(formId, field)
  const error = errors[field.name]
  const value = valueAsString(values[field.name])

  return (
    <fieldset
      className={cx(
        'cfb-field',
        'cfb-field--radio-group',
        field.inline === true ? 'cfb-field--inline' : undefined,
        error ? 'cfb-field--error' : undefined,
      )}
      data-field-id={field.id}
      data-field-type="radio-group"
      aria-required={field.required === true || undefined}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, field, error)}
    >
      <legend className="cfb-label">
        <LabelContent field={field} i18n={i18n} />
      </legend>
      <div className={cx('cfb-options', field.inline === true ? 'cfb-options--inline' : undefined)}>
        {field.values.map((option, index) => {
          const optionId = `${id}-${index}`
          return (
            <label key={`${option.value}-${index}`} className="cfb-option" htmlFor={optionId}>
              <input
                id={optionId}
                type="radio"
                name={field.name}
                value={option.value}
                checked={value === option.value}
                disabled={disabled || option.disabled === true || undefined}
                onChange={() => setValue(field, option.value)}
                onBlur={() => blurField(field)}
                aria-invalid={error ? true : undefined}
              />
              <span className="cfb-option__label">{option.label}</span>
            </label>
          )
        })}
      </div>
      <FieldMessages field={field} id={id} error={error} />
    </fieldset>
  )
}

/** Casilla individual (booleano). */
export function CheckboxFieldInput({ field }: { field: CheckboxField }) {
  const { formId, i18n, values, errors, disabled, setValue, blurField } = useFormRenderContext()
  const id = fieldInputId(formId, field)
  const error = errors[field.name]

  return (
    <div
      className={cx('cfb-field', 'cfb-field--checkbox', error ? 'cfb-field--error' : undefined)}
      data-field-id={field.id}
      data-field-type="checkbox"
    >
      <div className={cx('cfb-checkbox', field.toggle === true ? 'cfb-checkbox--toggle' : undefined)}>
        <input
          id={id}
          name={field.name}
          type="checkbox"
          className="cfb-checkbox__input"
          checked={values[field.name] === true}
          required={field.required === true || undefined}
          disabled={disabled || field.disabled === true || undefined}
          onChange={(event) => setValue(field, event.target.checked)}
          onBlur={() => blurField(field)}
          aria-invalid={error ? true : undefined}
          aria-required={field.required === true || undefined}
          aria-describedby={describedBy(id, field, error)}
        />
        <label className="cfb-label cfb-label--checkbox" htmlFor={id}>
          <LabelContent field={field} i18n={i18n} />
        </label>
      </div>
      <FieldMessages field={field} id={id} error={error} />
    </div>
  )
}
