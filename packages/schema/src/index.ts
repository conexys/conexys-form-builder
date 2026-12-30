/**
 * @packageDocumentation
 * Tipos, validación y migraciones del JSON de definición de `@conexys/form-builder`.
 *
 * - `parseDefinition` acepta envelope versionado, array plano de campos, JSON en texto
 *   y el formato de componentes de aplicaciones existentes (`component`).
 * - `parseField` valida un único campo.
 * - Los errores se lanzan como `DefinitionError` con rutas legibles.
 */

export {
  BUTTON_SUBTYPES,
  DATE_SUBTYPES,
  DEFINITION_VERSION,
  FIELD_TYPES,
  HEADER_SUBTYPES,
  NUMBER_SUBTYPES,
  OPTION_FIELD_TYPES,
  TEXT_SUBTYPES,
  type DefinitionVersion,
} from './constants'
export { DefinitionError, formatIssues, issuesFromZod, joinIssuePath, type DefinitionIssue } from './errors'
export { isComponentForm, mapComponentFields, type ComponentFormOptions } from './legacy'
export { DEFINITION_MIGRATIONS, migrateDefinition, type DefinitionMigration } from './migrations'
export {
  fromComponentForm,
  parseDefinition,
  parseField,
  safeParseDefinition,
  type SafeParseResult,
} from './parse'
export {
  definitionMetaSchema,
  definitionSchema,
  fieldSchema,
  optionSchema,
  type AutocompleteField,
  type ButtonField,
  type CheckboxField,
  type CheckboxGroupField,
  type CustomField,
  type DateField,
  type FieldOption,
  type FieldType,
  type FileField,
  type FormDefinition,
  type FormDefinitionMeta,
  type FormField,
  type HeaderField,
  type HiddenField,
  type NumberField,
  type ParagraphField,
  type RadioGroupField,
  type SelectField,
  type TextField,
  type TextareaField,
} from './schema'
export { toComponentForm, type ComponentFormField } from './to-component'
