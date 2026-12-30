import type { ZodError } from 'zod'

/** Un problema concreto de validación de una definición. */
export interface DefinitionIssue {
  /** Ruta al valor inválido, p. ej. `fields[2].type`. Vacía si es la raíz. */
  path: string
  /** Mensaje legible para humanos. */
  message: string
  /** Código estable del problema (p. ej. `invalid_type`, `unsupported_version`). */
  code?: string
}

/** Error lanzado cuando una definición no es válida. */
export class DefinitionError extends Error {
  readonly issues: DefinitionIssue[]

  constructor(issues: DefinitionIssue[], message = 'Definición de formulario inválida') {
    super(formatIssues(issues, message))
    this.name = 'DefinitionError'
    this.issues = issues
  }
}

/** Construye una ruta legible a partir de un prefijo y segmentos de la ruta. */
export function joinIssuePath(prefix: string, segments: readonly PropertyKey[]): string {
  let path = prefix
  for (const segment of segments) {
    if (typeof segment === 'number') {
      path += `[${segment}]`
    } else {
      const key = String(segment)
      path += path ? `.${key}` : key
    }
  }
  return path
}

/** Convierte los issues de Zod en issues propios con rutas legibles. */
export function issuesFromZod(error: ZodError, prefix = ''): DefinitionIssue[] {
  return error.issues.map((issue) => ({
    path: joinIssuePath(prefix, issue.path),
    message: issue.message,
    code: issue.code,
  }))
}

/** Formatea una lista de issues en un texto de varias líneas. */
export function formatIssues(issues: readonly DefinitionIssue[], title = 'Definición inválida'): string {
  if (issues.length === 0) {
    return title
  }
  const lines = issues.map((issue) => `- ${issue.path || '(raíz)'}: ${issue.message}`)
  return `${title}:\n${lines.join('\n')}`
}
