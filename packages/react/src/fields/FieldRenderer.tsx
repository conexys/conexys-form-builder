import type { FormField } from '@conexys/form-builder-core'

import {
  AutocompleteFieldInput,
  DateFieldInput,
  FileFieldInput,
  HiddenFieldInput,
  NumberFieldInput,
  TextareaFieldInput,
  TextInputField,
} from './InputFields'
import {
  CheckboxFieldInput,
  CheckboxGroupFieldInput,
  RadioGroupFieldInput,
  SelectFieldInput,
} from './ChoiceFields'
import { ButtonFieldInput, CustomFieldInput, HeaderFieldInput, ParagraphFieldInput } from './DisplayFields'

/** Renderiza el control correspondiente al tipo de campo. */
export function FieldRenderer({ field }: { field: FormField }) {
  switch (field.type) {
    case 'text':
      return <TextInputField field={field} />
    case 'textarea':
      return <TextareaFieldInput field={field} />
    case 'select':
      return <SelectFieldInput field={field} />
    case 'checkbox-group':
      return <CheckboxGroupFieldInput field={field} />
    case 'radio-group':
      return <RadioGroupFieldInput field={field} />
    case 'checkbox':
      return <CheckboxFieldInput field={field} />
    case 'date':
      return <DateFieldInput field={field} />
    case 'file':
      return <FileFieldInput field={field} />
    case 'number':
      return <NumberFieldInput field={field} />
    case 'hidden':
      return <HiddenFieldInput field={field} />
    case 'header':
      return <HeaderFieldInput field={field} />
    case 'paragraph':
      return <ParagraphFieldInput field={field} />
    case 'button':
      return <ButtonFieldInput field={field} />
    case 'autocomplete':
      return <AutocompleteFieldInput field={field} />
    case 'custom':
      return <CustomFieldInput field={field} />
    default:
      return null
  }
}
