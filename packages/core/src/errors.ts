/** Error de una operación del store (campo inexistente, id duplicado, …). */
export class FormStoreError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'FormStoreError'
    this.code = code
  }
}
