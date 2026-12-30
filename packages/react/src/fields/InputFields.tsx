import { useFormRenderContext } from '../context'
import { cx, fieldInputId, styleFromString, valueAsString } from '../field-utils'
import type {
  AutocompleteField,
  DateField,
  FileField,
  HiddenField,
  NumberField,
  TextField,
  TextareaField,
} from '@conexys/form-builder-core'
import { describedBy, FieldLabel, FieldMessages } from './FieldParts'

function wrapperClass(type: string, error?: string): string {
  return cx('cfb-field', `cfb-field--${type}`, error ? 'cfb-field--error' : undefined)
}

/** Campo de texto con subtipos (text, password, email, tel, url, color, range). */
export function TextInputField({ field }: { field: TextField }) {
  const { formId, i18n, values, errors, disabled, readOnly, setValue, blurField } = useFormRenderContext()
  const id = fieldInputId(formId, field)
  const error = errors[field.name]
  const value = valueAsString(values[field.name])

  return (
    <div className={wrapperClass('text', error)} data-field-id={field.id} data-field-type="text">
      <FieldLabel field={field} id={id} i18n={i18n} />
      <input
        id={id}
        name={field.name}
        type={field.subtype ?? 'text'}
        className={cx('cfb-input', field.className)}
        style={styleFromString(field.style)}
        value={value}
        placeholder={field.placeholder}
        required={field.required === true || undefined}
        disabled={disabled || field.disabled === true || undefined}
        readOnly={readOnly || field.readOnly === true || undefined}
        minLength={field.minLength}
        maxLength={field.maxLength}
        pattern={field.pattern}
        autoComplete={field.autocomplete}
        min={field.min}
        max={field.max}
        step={field.step}
        aria-invalid={error ? true : undefined}
        aria-required={field.required === true || undefined}
        aria-describedby={describedBy(id, field, error)}
        onChange={(event) => setValue(field, event.target.value)}
        onBlur={() => blurField(field)}
      />
      <FieldMessages field={field} id={id} error={error} />
    </div>
  )
}

/** Área de texto. */
export function TextareaFieldInput({ field }: { field: TextareaField }) {
  const { formId, i18n, values, errors, disabled, readOnly, setValue, blurField } = useFormRenderContext()
  const id = fieldInputId(formId, field)
  const error = errors[field.name]

  return (
    <div className={wrapperClass('textarea', error)} data-field-id={field.id} data-field-type="textarea">
      <FieldLabel field={field} id={id} i18n={i18n} />
      <textarea
        id={id}
        name={field.name}
        className={cx('cfb-textarea', field.className)}
        style={styleFromString(field.style)}
        rows={field.rows}
        value={valueAsString(values[field.name])}
        placeholder={field.placeholder}
        required={field.required === true || undefined}
        disabled={disabled || field.disabled === true || undefined}
        readOnly={readOnly || field.readOnly === true || undefined}
        minLength={field.minLength}
        maxLength={field.maxLength}
        aria-invalid={error ? true : undefined}
        aria-required={field.required === true || undefined}
        aria-describedby={describedBy(id, field, error)}
        onChange={(event) => setValue(field, event.target.value)}
        onBlur={() => blurField(field)}
      />
      <FieldMessages field={field} id={id} error={error} />
    </div>
  )
}

/** Campo numérico (number o range). */
export function NumberFieldInput({ field }: { field: NumberField }) {
  const { formId, i18n, values, errors, disabled, readOnly, setValue, blurField } = useFormRenderContext()
  const id = fieldInputId(formId, field)
  const error = errors[field.name]
  const raw = values[field.name]
  const value = typeof raw === 'number' ? String(raw) : valueAsString(raw)

  return (
    <div className={wrapperClass('number', error)} data-field-id={field.id} data-field-type="number">
      <FieldLabel field={field} id={id} i18n={i18n} />
      <input
        id={id}
        name={field.name}
        type={field.subtype ?? 'number'}
        className={cx('cfb-input', field.className)}
        style={styleFromString(field.style)}
        value={value}
        placeholder={field.placeholder}
        required={field.required === true || undefined}
        disabled={disabled || field.disabled === true || undefined}
        readOnly={readOnly || field.readOnly === true || undefined}
        min={field.min}
        max={field.max}
        step={field.step}
        aria-invalid={error ? true : undefined}
        aria-required={field.required === true || undefined}
        aria-describedby={describedBy(id, field, error)}
        onChange={(event) => {
          const next = event.target.value
          setValue(field, next === '' ? '' : Number(next))
        }}
        onBlur={() => blurField(field)}
      />
      <FieldMessages field={field} id={id} error={error} />
    </div>
  )
}

/** Campo de fecha (date, time, datetime-local). */
export function DateFieldInput({ field }: { field: DateField }) {
  const { formId, i18n, values, errors, disabled, readOnly, setValue, blurField } = useFormRenderContext()
  const id = fieldInputId(formId, field)
  const error = errors[field.name]

  return (
    <div className={wrapperClass('date', error)} data-field-id={field.id} data-field-type="date">
      <FieldLabel field={field} id={id} i18n={i18n} />
      <input
        id={id}
        name={field.name}
        type={field.subtype ?? 'date'}
        className={cx('cfb-input', field.className)}
        style={styleFromString(field.style)}
        value={valueAsString(values[field.name])}
        placeholder={field.placeholder}
        required={field.required === true || undefined}
        disabled={disabled || field.disabled === true || undefined}
        readOnly={readOnly || field.readOnly === true || undefined}
        min={field.min}
        max={field.max}
        step={field.step}
        aria-invalid={error ? true : undefined}
        aria-required={field.required === true || undefined}
        aria-describedby={describedBy(id, field, error)}
        onChange={(event) => setValue(field, event.target.value)}
        onBlur={() => blurField(field)}
      />
      <FieldMessages field={field} id={id} error={error} />
    </div>
  )
}

/** Campo oculto (sin wrapper). */
export function HiddenFieldInput({ field }: { field: HiddenField }) {
  const { formId, values, disabled } = useFormRenderContext()
  return (
    <input
      type="hidden"
      id={fieldInputId(formId, field)}
      name={field.name}
      value={valueAsString(values[field.name])}
      disabled={disabled || field.disabled === true || undefined}
    />
  )
}

/** Autocomplete con `<datalist>`. */
export function AutocompleteFieldInput({ field }: { field: AutocompleteField }) {
  const { formId, i18n, values, errors, disabled, readOnly, setValue, blurField } = useFormRenderContext()
  const id = fieldInputId(formId, field)
  const listId = `${id}-list`
  const error = errors[field.name]

  return (
    <div
      className={wrapperClass('autocomplete', error)}
      data-field-id={field.id}
      data-field-type="autocomplete"
    >
      <FieldLabel field={field} id={id} i18n={i18n} />
      <input
        id={id}
        name={field.name}
        type="text"
        className={cx('cfb-input', field.className)}
        style={styleFromString(field.style)}
        value={valueAsString(values[field.name])}
        placeholder={field.placeholder}
        required={field.required === true || undefined}
        disabled={disabled || field.disabled === true || undefined}
        readOnly={readOnly || field.readOnly === true || undefined}
        autoComplete="off"
        list={listId}
        aria-invalid={error ? true : undefined}
        aria-required={field.required === true || undefined}
        aria-describedby={describedBy(id, field, error)}
        onChange={(event) => setValue(field, event.target.value)}
        onBlur={() => blurField(field)}
      />
      <datalist id={listId}>
        {field.values.map((option, index) => (
          <option key={`${option.value}-${index}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </datalist>
      <FieldMessages field={field} id={id} error={error} />
    </div>
  )
}

/** Subida de archivos. El valor en `values` contiene nombres de archivo; los `File` están en el input. */
export function FileFieldInput({ field }: { field: FileField }) {
  const { formId, i18n, errors, disabled, readOnly, setValue, blurField } = useFormRenderContext()
  const id = fieldInputId(formId, field)
  const error = errors[field.name]

  return (
    <div className={wrapperClass('file', error)} data-field-id={field.id} data-field-type="file">
      <FieldLabel field={field} id={id} i18n={i18n} />
      <input
        id={id}
        name={field.name}
        type="file"
        className={cx('cfb-input', 'cfb-input--file', field.className)}
        style={styleFromString(field.style)}
        multiple={field.multiple === true || undefined}
        accept={field.accept}
        required={field.required === true || undefined}
        disabled={disabled || field.disabled === true || undefined}
        readOnly={readOnly || field.readOnly === true || undefined}
        aria-invalid={error ? true : undefined}
        aria-required={field.required === true || undefined}
        aria-describedby={describedBy(id, field, error)}
        onChange={(event) => {
          const files = event.target.files ? Array.from(event.target.files).map((file) => file.name) : []
          if (field.multiple === true) {
            setValue(field, files)
          } else {
            setValue(field, files[0] ?? null)
          }
        }}
        onBlur={() => blurField(field)}
      />
      <FieldMessages field={field} id={id} error={error} />
    </div>
  )
}
