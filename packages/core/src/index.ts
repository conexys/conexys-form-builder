/**
 * @packageDocumentation
 * Motor sin framework de `@conexys/form-builder`: store inmutable, comandos,
 * historial undo/redo, serialización, valores por defecto, i18n y eventos.
 */

export {
  BUTTON_SUBTYPES,
  DATE_SUBTYPES,
  DEFINITION_VERSION,
  DefinitionError,
  FIELD_TYPES,
  HEADER_SUBTYPES,
  NUMBER_SUBTYPES,
  TEXT_SUBTYPES,
  definitionSchema,
  fieldSchema,
  fromComponentForm,
  isComponentForm,
  migrateDefinition,
  optionSchema,
  parseDefinition,
  parseField,
  safeParseDefinition,
  toComponentForm,
} from '@conexys/form-builder-schema'
export type {
  AutocompleteField,
  ButtonField,
  CheckboxField,
  CheckboxGroupField,
  CustomField,
  DateField,
  DefinitionIssue,
  FieldOption,
  FieldType,
  FileField,
  FormDefinition,
  FormDefinitionMeta,
  FormField,
  HeaderField,
  HiddenField,
  NumberField,
  ParagraphField,
  RadioGroupField,
  SelectField,
  TextField,
  TextareaField,
} from '@conexys/form-builder-schema'

export {
  addField,
  clearFields,
  findField,
  generateUniqueId,
  generateUniqueName,
  moveField,
  removeField,
  reorderFields,
  updateField,
} from './commands'
export { createEventBus, type EventBus } from './events'
export { FormStoreError } from './errors'
export { createI18n, defaultMessages, messagesEn, messagesEs, registerMessages } from './i18n'
export type { I18n, I18nOverrides, MessageDictionary, MessageParams } from './i18n'
export { getFormData, serializeComponentForm, serializeDefinition } from './serialize'
export type { SerializeOptions } from './serialize'
export { createFormStore } from './store'
export type {
  FormBuilderEvent,
  FormBuilderState,
  FormStore,
  FormStoreListener,
  FormStoreOptions,
  FormValue,
  FormValues,
} from './types'
