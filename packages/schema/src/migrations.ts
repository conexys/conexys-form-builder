import { DEFINITION_VERSION } from './constants'
import { DefinitionError } from './errors'

/** Migración de una versión concreta a la siguiente. */
export type DefinitionMigration = (raw: Record<string, unknown>) => Record<string, unknown>

/**
 * Migraciones registradas por versión de origen.
 * - `0` → `1`: definiciones sin versión con envelope; solo se sella la versión.
 */
export const DEFINITION_MIGRATIONS: Readonly<Record<number, DefinitionMigration>> = {
  0: (raw) => ({ ...raw, version: 1 }),
}

function readVersion(raw: Record<string, unknown>): number {
  if (raw.version === undefined) {
    return DEFINITION_VERSION
  }
  if (typeof raw.version !== 'number' || !Number.isInteger(raw.version) || raw.version < 0) {
    throw new DefinitionError([
      {
        path: 'version',
        message: 'La versión debe ser un número entero no negativo.',
        code: 'invalid_version',
      },
    ])
  }
  return raw.version
}

/**
 * Lleva una definición (objeto con `version` y `fields`) hasta la versión actual.
 * Lanza `DefinitionError` si la versión es futura o no hay migración disponible.
 */
export function migrateDefinition(raw: Record<string, unknown>): Record<string, unknown> {
  let current: Record<string, unknown> = { ...raw }
  let version = readVersion(current)

  if (version > DEFINITION_VERSION) {
    throw new DefinitionError([
      {
        path: 'version',
        message: `Versión ${version} no soportada; este paquete admite hasta la versión ${DEFINITION_VERSION}.`,
        code: 'unsupported_version',
      },
    ])
  }

  while (version < DEFINITION_VERSION) {
    const migration = DEFINITION_MIGRATIONS[version]
    if (!migration) {
      throw new DefinitionError([
        {
          path: 'version',
          message: `No existe migración desde la versión ${version}.`,
          code: 'missing_migration',
        },
      ])
    }
    current = migration(current)
    const nextVersion = readVersion(current)
    if (nextVersion <= version) {
      throw new DefinitionError([
        {
          path: 'version',
          message: `La migración desde la versión ${version} no avanza la versión.`,
          code: 'invalid_migration',
        },
      ])
    }
    version = nextVersion
  }

  return { ...current, version: DEFINITION_VERSION }
}
