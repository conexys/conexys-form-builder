/**
 * @packageDocumentation
 * Tipos, validación y migraciones del JSON de definición de `@conexys/form-builder`.
 *
 * En F0 este paquete solo expone la versión del formato; los esquemas Zod,
 * los tipos de campo y las migraciones se añaden en F1.
 */

/** Versión actual del formato de definición serializado. */
export const DEFINITION_VERSION = 1 as const

/** Versión del formato de definición. */
export type DefinitionVersion = typeof DEFINITION_VERSION
