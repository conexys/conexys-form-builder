import type { FormField, I18n } from '@conexys/form-builder-core'

import { labelText } from '../field-utils'

/** Contenido de label/legend con marca de obligatorio. */
export function LabelContent({ field, i18n }: { field: FormField; i18n: I18n }) {
  return (
    <>
      {labelText(field, i18n)}
      {field.required === true ? (
        <span className="cfb-required" aria-hidden="true">
          {' *'}
        </span>
      ) : null}
    </>
  )
}

/** Label asociado por `htmlFor`. */
export function FieldLabel({
  field,
  id,
  i18n,
  className = 'cfb-label',
}: {
  field: FormField
  id: string
  i18n: I18n
  className?: string
}) {
  return (
    <label className={className} htmlFor={id}>
      <LabelContent field={field} i18n={i18n} />
    </label>
  )
}

/** Descripción y error de un campo. */
export function FieldMessages({ field, id, error }: { field: FormField; id: string; error?: string }) {
  return (
    <>
      {field.description ? (
        <div className="cfb-description" id={`${id}-help`}>
          {field.description}
        </div>
      ) : null}
      {error ? (
        <div className="cfb-error" id={`${id}-error`} role="alert">
          {error}
        </div>
      ) : null}
    </>
  )
}

/** Ids de `aria-describedby` para ayuda y error. */
export function describedBy(id: string, field: FormField, error?: string): string | undefined {
  const ids: string[] = []
  if (field.description) {
    ids.push(`${id}-help`)
  }
  if (error) {
    ids.push(`${id}-error`)
  }
  return ids.length > 0 ? ids.join(' ') : undefined
}
