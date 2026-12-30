/**
 * @packageDocumentation
 * Motor sin framework de `@conexys/form-builder`: store inmutable, comandos,
 * historial undo/redo, serialización, valores por defecto, i18n y eventos.
 */

export {
  DEFINITION_VERSION,
  DefinitionError,
  definitionSchema,
  fieldSchema,
  fromComponentForm,
  isComponentForm,
  migrateDefinition,
  optionSchema,
  parseDefinition,
  parseField,
  safeParseDefinition,
} from '@conexys/form-builder-schema'
export type {
  DefinitionIssue,
  FieldOption,
  FieldType,
  FormDefinition,
  FormField,
  FormDefinitionMeta,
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
export { createI18n, defaultMessages, messagesEn, messagesEs } from './i18n'
export type { I18n, I18nOverrides, MessageDictionary, MessageParams } from './i18n'
export { getFormData, serializeDefinition } from './serialize'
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
