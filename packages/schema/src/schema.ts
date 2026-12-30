import { z } from 'zod'

import {
  BUTTON_SUBTYPES,
  DATE_SUBTYPES,
  DEFINITION_VERSION,
  HEADER_SUBTYPES,
  NUMBER_SUBTYPES,
  TEXT_SUBTYPES,
} from './constants'

/** Opción de un campo con valores (select, grupos de casillas/radio, autocomplete). */
export const optionSchema = z.object({
  label: z.string(),
  value: z.string(),
  selected: z.boolean().optional(),
  disabled: z.boolean().optional(),
})

const commonShape = {
  id: z.string().min(1),
  name: z.string().min(1),
  label: z.string().optional(),
  labelKey: z.string().optional(),
  description: z.string().optional(),
  placeholder: z.string().optional(),
  required: z.boolean().optional(),
  disabled: z.boolean().optional(),
  readOnly: z.boolean().optional(),
  className: z.string().optional(),
  style: z.string().optional(),
  attrs: z.record(z.string(), z.unknown()).optional(),
}

const textFieldSchema = z.object({
  ...commonShape,
  type: z.literal('text'),
  subtype: z.enum(TEXT_SUBTYPES).optional(),
  value: z.string().optional(),
  minLength: z.number().int().nonnegative().optional(),
  maxLength: z.number().int().positive().optional(),
  pattern: z.string().optional(),
  autocomplete: z.string().optional(),
  multiple: z.boolean().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
})

const textareaFieldSchema = z.object({
  ...commonShape,
  type: z.literal('textarea'),
  subtype: z.string().optional(),
  value: z.string().optional(),
  rows: z.number().int().positive().optional(),
  minLength: z.number().int().nonnegative().optional(),
  maxLength: z.number().int().positive().optional(),
})

const selectFieldSchema = z.object({
  ...commonShape,
  type: z.literal('select'),
  values: z.array(optionSchema),
  multiple: z.boolean().optional(),
})

const checkboxGroupFieldSchema = z.object({
  ...commonShape,
  type: z.literal('checkbox-group'),
  values: z.array(optionSchema),
  inline: z.boolean().optional(),
  toggle: z.boolean().optional(),
  other: z.boolean().optional(),
})

const radioGroupFieldSchema = z.object({
  ...commonShape,
  type: z.literal('radio-group'),
  values: z.array(optionSchema),
  inline: z.boolean().optional(),
  other: z.boolean().optional(),
})

const checkboxFieldSchema = z.object({
  ...commonShape,
  type: z.literal('checkbox'),
  checked: z.boolean().optional(),
  toggle: z.boolean().optional(),
  inline: z.boolean().optional(),
  other: z.boolean().optional(),
  values: z.array(optionSchema).optional(),
})

const dateFieldSchema = z.object({
  ...commonShape,
  type: z.literal('date'),
  subtype: z.enum(DATE_SUBTYPES).optional(),
  value: z.string().optional(),
  min: z.string().optional(),
  max: z.string().optional(),
  step: z.number().optional(),
})

const fileFieldSchema = z.object({
  ...commonShape,
  type: z.literal('file'),
  multiple: z.boolean().optional(),
  accept: z.string().optional(),
})

const numberFieldSchema = z.object({
  ...commonShape,
  type: z.literal('number'),
  subtype: z.enum(NUMBER_SUBTYPES).optional(),
  value: z.number().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
})

const hiddenFieldSchema = z.object({
  ...commonShape,
  type: z.literal('hidden'),
  value: z.string().optional(),
})

const headerFieldSchema = z.object({
  ...commonShape,
  type: z.literal('header'),
  subtype: z.enum(HEADER_SUBTYPES).optional(),
})

const paragraphFieldSchema = z.object({
  ...commonShape,
  type: z.literal('paragraph'),
  subtype: z.string().optional(),
})

const buttonFieldSchema = z.object({
  ...commonShape,
  type: z.literal('button'),
  subtype: z.enum(BUTTON_SUBTYPES).optional(),
  buttonStyle: z.string().optional(),
  value: z.string().optional(),
})

const autocompleteFieldSchema = z.object({
  ...commonShape,
  type: z.literal('autocomplete'),
  values: z.array(optionSchema),
  requireValidOption: z.boolean().optional(),
  value: z.string().optional(),
})

const customFieldSchema = z.object({
  ...commonShape,
  type: z.literal('custom'),
  controlConfig: z.record(z.string(), z.unknown()).optional(),
  value: z.unknown().optional(),
})

/** Esquema de un campo individual. Unión discriminada por `type`. */
export const fieldSchema = z.discriminatedUnion('type', [
  textFieldSchema,
  textareaFieldSchema,
  selectFieldSchema,
  checkboxGroupFieldSchema,
  radioGroupFieldSchema,
  checkboxFieldSchema,
  dateFieldSchema,
  fileFieldSchema,
  numberFieldSchema,
  hiddenFieldSchema,
  headerFieldSchema,
  paragraphFieldSchema,
  buttonFieldSchema,
  autocompleteFieldSchema,
  customFieldSchema,
])

/** Metadatos opcionales de una definición. */
export const definitionMetaSchema = z.object({
  name: z.string().optional(),
  title: z.string().optional(),
})

/** Esquema del JSON de definición canónico. */
export const definitionSchema = z.object({
  version: z.literal(DEFINITION_VERSION),
  fields: z.array(fieldSchema),
  meta: definitionMetaSchema.optional(),
})

/** Definición completa de un formulario. */
export type FormDefinition = z.infer<typeof definitionSchema>

/** Campo de formulario (unión discriminada por `type`). */
export type FormField = z.infer<typeof fieldSchema>

/** Tipo de campo. */
export type FieldType = FormField['type']

/** Opción de un campo con valores. */
export type FieldOption = z.infer<typeof optionSchema>

/** Metadatos de la definición. */
export type FormDefinitionMeta = z.infer<typeof definitionMetaSchema>

export type TextField = Extract<FormField, { type: 'text' }>
export type TextareaField = Extract<FormField, { type: 'textarea' }>
export type SelectField = Extract<FormField, { type: 'select' }>
export type CheckboxGroupField = Extract<FormField, { type: 'checkbox-group' }>
export type RadioGroupField = Extract<FormField, { type: 'radio-group' }>
export type CheckboxField = Extract<FormField, { type: 'checkbox' }>
export type DateField = Extract<FormField, { type: 'date' }>
export type FileField = Extract<FormField, { type: 'file' }>
export type NumberField = Extract<FormField, { type: 'number' }>
export type HiddenField = Extract<FormField, { type: 'hidden' }>
export type HeaderField = Extract<FormField, { type: 'header' }>
export type ParagraphField = Extract<FormField, { type: 'paragraph' }>
export type ButtonField = Extract<FormField, { type: 'button' }>
export type AutocompleteField = Extract<FormField, { type: 'autocomplete' }>
export type CustomField = Extract<FormField, { type: 'custom' }>
