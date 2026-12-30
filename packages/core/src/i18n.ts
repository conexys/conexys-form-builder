/** Diccionario de mensajes plano: clave → texto. */
export type MessageDictionary = Record<string, string>

/** Parámetros de interpolación para `t`. */
export type MessageParams = Record<string, string | number>

/** Overrides de mensajes por locale. */
export type I18nOverrides = Record<string, MessageDictionary>

/** Instancia de i18n. */
export interface I18n {
  readonly locale: string
  readonly messages: MessageDictionary
  t(key: string, params?: MessageParams, fallback?: string): string
  setLocale(locale: string): void
}

/** Mensajes por defecto en español. */
export const messagesEs: MessageDictionary = {
  // Controles
  text: 'Texto',
  textarea: 'Área de texto',
  select: 'Desplegable',
  'checkbox-group': 'Grupo de casillas',
  checkbox: 'Casilla',
  'radio-group': 'Grupo de opciones',
  date: 'Fecha',
  file: 'Archivo',
  number: 'Número',
  hidden: 'Campo oculto',
  header: 'Encabezado',
  paragraph: 'Párrafo',
  button: 'Botón',
  autocomplete: 'Autocompletar',
  custom: 'Personalizado',
  // Subtipos
  'subtype.text': 'Texto',
  'subtype.password': 'Contraseña',
  'subtype.email': 'Correo electrónico',
  'subtype.tel': 'Teléfono',
  'subtype.url': 'URL',
  'subtype.color': 'Color',
  'subtype.range': 'Rango',
  'subtype.date': 'Fecha',
  'subtype.time': 'Hora',
  'subtype.datetime-local': 'Fecha y hora',
  'subtype.number': 'Número',
  'subtype.submit': 'Enviar',
  'subtype.button': 'Botón',
  'subtype.reset': 'Restablecer',
  // UI del editor
  required: 'Obligatorio',
  optional: 'Opcional',
  addField: 'Añadir campo',
  removeField: 'Eliminar campo',
  duplicateField: 'Duplicar campo',
  moveUp: 'Mover arriba',
  moveDown: 'Mover abajo',
  undo: 'Deshacer',
  redo: 'Rehacer',
  save: 'Guardar',
  clear: 'Limpiar',
  showData: 'Ver datos',
  preview: 'Vista previa',
  noFields: 'Arrastra un control aquí para empezar',
  other: 'Otro',
  selectOptions: 'Opciones',
  addOption: 'Añadir opción',
  removeOption: 'Quitar opción',
  optionLabel: 'Etiqueta',
  optionValue: 'Valor',
  selectPlaceholder: 'Selecciona una opción',
  close: 'Cerrar',
  cancel: 'Cancelar',
  confirm: 'Confirmar',
  fieldRemoveWarning: '¿Eliminar este campo?',
  formRendered: 'Formulario renderizado',
  noFormData: 'Sin datos de formulario.',
  invalidControl: 'Control no válido',
  dragToAdd: 'Arrastra o haz clic para añadir',
  properties: 'Propiedades',
  edit: 'Editar',
  delete: 'Eliminar',
  duplicate: 'Duplicar',
  'validation.required': 'Este campo es obligatorio',
  'validation.minLength': 'Mínimo {min} caracteres',
  'validation.maxLength': 'Máximo {max} caracteres',
  'validation.pattern': 'El formato no es válido',
  'validation.email': 'Introduce un correo electrónico válido',
  'validation.url': 'Introduce una URL válida',
  'validation.number': 'Introduce un número válido',
  'validation.option': 'Selecciona una opción válida',
  'validation.min': 'El valor mínimo es {min}',
  'validation.max': 'El valor máximo es {max}',
  'field.label': 'Etiqueta',
  'field.name': 'Nombre (name)',
  'field.placeholder': 'Marcador (placeholder)',
  'field.description': 'Ayuda',
  'field.className': 'Clase CSS',
  'field.style': 'Estilo en línea',
  'field.required': 'Obligatorio',
  'field.attrs': 'Atributos de la app',
  'field.attrAdd': 'Añadir atributo',
  'field.attrKey': 'Clave',
  'field.attrValue': 'Valor',
  'field.newAttrKey': 'Clave del atributo',
  'field.newAttrValue': 'Valor del atributo',
  'field.removeAttr': 'Quitar atributo',
  'field.none': 'Selecciona un campo para editar sus propiedades',
  'field.subtype': 'Subtipo',
  'field.value': 'Valor',
  'field.checked': 'Marcada por defecto',
  'field.options': 'Opciones',
  'field.optionSelected': 'Seleccionada por defecto',
  'field.optionDisabled': 'Deshabilitada',
  'field.inline': 'En fila',
  'field.toggle': 'Estilo interruptor',
  'field.multiple': 'Selección múltiple',
  'field.rows': 'Filas',
  'field.minLength': 'Longitud mínima',
  'field.maxLength': 'Longitud máxima',
  'field.pattern': 'Patrón (regex)',
  'field.autocomplete': 'Autocompletar (autocomplete)',
  'field.min': 'Mínimo',
  'field.max': 'Máximo',
  'field.step': 'Paso (step)',
  'field.accept': 'Tipos aceptados (accept)',
  'field.buttonStyle': 'Estilo de botón',
  'field.controlConfig': 'Configuración del control (JSON)',
  'field.invalidJson': 'JSON no válido',
  'field.userAttrs': 'Atributos personalizados',
  'builder.templates': 'Plantillas',
  'builder.edit': 'Editar',
  'builder.preview': 'Vista previa',
  'builder.render': 'Modo render',
  'builder.backToEdit': 'Volver al editor',
  'builder.device.desktop': 'Escritorio',
  'builder.device.tablet': 'Tablet',
  'builder.device.mobile': 'Móvil',
  'builder.palette': 'Controles',
  'builder.canvas': 'Lienzo',
  'builder.dragHandle': 'Arrastrar para reordenar',
  option: 'Opción {n}',
}

/** Mensajes por defecto en inglés. */
export const messagesEn: MessageDictionary = {
  text: 'Text',
  textarea: 'Textarea',
  select: 'Select',
  'checkbox-group': 'Checkbox group',
  checkbox: 'Checkbox',
  'radio-group': 'Radio group',
  date: 'Date',
  file: 'File',
  number: 'Number',
  hidden: 'Hidden field',
  header: 'Header',
  paragraph: 'Paragraph',
  button: 'Button',
  autocomplete: 'Autocomplete',
  custom: 'Custom',
  'subtype.text': 'Text',
  'subtype.password': 'Password',
  'subtype.email': 'Email',
  'subtype.tel': 'Phone',
  'subtype.url': 'URL',
  'subtype.color': 'Color',
  'subtype.range': 'Range',
  'subtype.date': 'Date',
  'subtype.time': 'Time',
  'subtype.datetime-local': 'Date and time',
  'subtype.number': 'Number',
  'subtype.submit': 'Submit',
  'subtype.button': 'Button',
  'subtype.reset': 'Reset',
  required: 'Required',
  optional: 'Optional',
  addField: 'Add field',
  removeField: 'Remove field',
  duplicateField: 'Duplicate field',
  moveUp: 'Move up',
  moveDown: 'Move down',
  undo: 'Undo',
  redo: 'Redo',
  save: 'Save',
  clear: 'Clear',
  showData: 'Show data',
  preview: 'Preview',
  noFields: 'Drag a control here to start',
  other: 'Other',
  selectOptions: 'Options',
  addOption: 'Add option',
  removeOption: 'Remove option',
  optionLabel: 'Label',
  optionValue: 'Value',
  selectPlaceholder: 'Select an option',
  close: 'Close',
  cancel: 'Cancel',
  confirm: 'Confirm',
  fieldRemoveWarning: 'Remove this field?',
  formRendered: 'Form rendered',
  noFormData: 'No form data.',
  invalidControl: 'Invalid control',
  dragToAdd: 'Drag or click to add',
  properties: 'Properties',
  edit: 'Edit',
  delete: 'Delete',
  duplicate: 'Duplicate',
  'validation.required': 'This field is required',
  'validation.minLength': 'At least {min} characters',
  'validation.maxLength': 'At most {max} characters',
  'validation.pattern': 'Invalid format',
  'validation.email': 'Enter a valid email address',
  'validation.url': 'Enter a valid URL',
  'validation.number': 'Enter a valid number',
  'validation.option': 'Select a valid option',
  'validation.min': 'Minimum value is {min}',
  'validation.max': 'Maximum value is {max}',
  'field.label': 'Label',
  'field.name': 'Name',
  'field.placeholder': 'Placeholder',
  'field.description': 'Help text',
  'field.className': 'CSS class',
  'field.style': 'Inline style',
  'field.required': 'Required',
  'field.attrs': 'App attributes',
  'field.attrAdd': 'Add attribute',
  'field.attrKey': 'Key',
  'field.attrValue': 'Value',
  'field.newAttrKey': 'Attribute key',
  'field.newAttrValue': 'Attribute value',
  'field.removeAttr': 'Remove attribute',
  'field.none': 'Select a field to edit its properties',
  'field.subtype': 'Subtype',
  'field.value': 'Value',
  'field.checked': 'Checked by default',
  'field.options': 'Options',
  'field.optionSelected': 'Selected by default',
  'field.optionDisabled': 'Disabled',
  'field.inline': 'Inline',
  'field.toggle': 'Toggle style',
  'field.multiple': 'Multiple selection',
  'field.rows': 'Rows',
  'field.minLength': 'Min length',
  'field.maxLength': 'Max length',
  'field.pattern': 'Pattern (regex)',
  'field.autocomplete': 'Autocomplete',
  'field.min': 'Minimum',
  'field.max': 'Maximum',
  'field.step': 'Step',
  'field.accept': 'Accepted types (accept)',
  'field.buttonStyle': 'Button style',
  'field.controlConfig': 'Control config (JSON)',
  'field.invalidJson': 'Invalid JSON',
  'field.userAttrs': 'Custom attributes',
  'builder.templates': 'Templates',
  'builder.edit': 'Edit',
  'builder.preview': 'Preview',
  'builder.render': 'Render mode',
  'builder.backToEdit': 'Back to editor',
  'builder.device.desktop': 'Desktop',
  'builder.device.tablet': 'Tablet',
  'builder.device.mobile': 'Mobile',
  'builder.palette': 'Controls',
  'builder.canvas': 'Canvas',
  'builder.dragHandle': 'Drag to reorder',
  option: 'Option {n}',
}

/** Diccionarios por defecto. */
export const defaultMessages: Readonly<Record<string, MessageDictionary>> = {
  es: messagesEs,
  en: messagesEn,
}

function interpolate(template: string, params?: MessageParams): string {
  if (!params) {
    return template
  }
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name]
    return value === undefined ? match : String(value)
  })
}

function resolveMessages(locale: string, overrides: I18nOverrides): MessageDictionary {
  return {
    ...messagesEn,
    ...(defaultMessages[locale] ?? {}),
    ...(registeredMessages.en ?? {}),
    ...(registeredMessages[locale] ?? {}),
    ...(overrides.en ?? {}),
    ...(overrides[locale] ?? {}),
  }
}

/** Mensajes registrados globalmente por plugins u otras extensiones. */
const registeredMessages: Record<string, MessageDictionary> = {}

/**
 * Registra mensajes globales para un locale (se mezclan con los diccionarios base
 * y quedan por debajo de los `messages` de cada instancia). Pensado para plugins.
 */
export function registerMessages(locale: string, messages: MessageDictionary): void {
  registeredMessages[locale] = { ...(registeredMessages[locale] ?? {}), ...messages }
}

/** Crea una instancia de i18n con locale inicial y overrides opcionales. */
export function createI18n(locale = 'es', overrides: I18nOverrides = {}): I18n {
  let currentLocale = locale
  let currentMessages = resolveMessages(currentLocale, overrides)

  return {
    get locale() {
      return currentLocale
    },
    get messages() {
      return currentMessages
    },
    t(key, params, fallback) {
      const template = currentMessages[key] ?? fallback ?? key
      return interpolate(template, params)
    },
    setLocale(nextLocale) {
      currentLocale = nextLocale
      currentMessages = resolveMessages(nextLocale, overrides)
    },
  }
}
