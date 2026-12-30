import { useMemo } from 'react'

import { getFormData } from '@conexys/form-builder-core'
import type { FormField, FormValues, I18n } from '@conexys/form-builder-core'

import { FormRenderContext, type FormRenderContextValue } from '../context'
import type { ControlConfigMap } from '../controls/registry'
import { FieldRenderer } from '../fields/FieldRenderer'

/** Vista previa no interactiva de un campo dentro del lienzo del editor. */
export function FieldPreview({
  field,
  i18n,
  formId,
  controlConfig,
}: {
  field: FormField
  i18n: I18n
  formId: string
  controlConfig?: ControlConfigMap
}) {
  const values = useMemo<FormValues>(() => getFormData({ version: 1, fields: [field] }), [field])

  const context: FormRenderContextValue = {
    formId,
    i18n,
    values,
    errors: {},
    disabled: true,
    readOnly: true,
    controlConfig,
    setValue: () => undefined,
    blurField: () => undefined,
  }

  return (
    <div className="cfb-builder__field-preview" aria-hidden="true">
      <FormRenderContext.Provider value={context}>
        <FieldRenderer field={field} />
      </FormRenderContext.Provider>
    </div>
  )
}
