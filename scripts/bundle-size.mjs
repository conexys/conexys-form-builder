import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const root = fileURLToPath(new URL('..', import.meta.url))

/** Presupuesto de tamaño (gzip, nivel 9) para los artefactos publicados. */
const budgets = [
  { file: 'packages/schema/dist/index.js', label: 'schema ESM', max: 8 * 1024 },
  { file: 'packages/core/dist/index.js', label: 'core ESM', max: 10 * 1024 },
  { file: 'packages/react/dist/index.js', label: 'react ESM', max: 35 * 1024 },
  { file: 'packages/react/dist/styles.css', label: 'react CSS', max: 8 * 1024 },
]

let failed = false

for (const { file, label, max } of budgets) {
  const buffer = readFileSync(resolve(root, file))
  const gzip = gzipSync(buffer, { level: 9 }).length
  const ok = gzip <= max
  const status = ok ? '✓' : '✗'
  console.log(
    `${status} ${label}: ${(gzip / 1024).toFixed(2)} kB gzip (presupuesto ${(max / 1024).toFixed(0)} kB)`,
  )
  if (!ok) {
    failed = true
  }
}

if (failed) {
  console.error(
    'Presupuesto de bundle superado: reduce el tamaño o revisa el presupuesto en scripts/bundle-size.mjs',
  )
  process.exit(1)
}
