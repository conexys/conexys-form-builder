import { useMemo, useState } from 'react'

import { FormRender, parseDefinition, type FormValues } from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'

import registro from '../../../examples/registro.json'

export default function App() {
  const definition = useMemo(() => parseDefinition(registro), [])
  const [submitted, setSubmitted] = useState<FormValues | null>(null)

  return (
    <main className="demo">
      <header className="demo__header">
        <p className="demo__eyebrow">@conexys/form-builder</p>
        <h1>Registro de usuario</h1>
        <p>
          Formulario renderizado con <code>&lt;FormRender /&gt;</code> a partir del JSON canónico. Prueba a
          enviarlo vacío para ver la validación.
        </p>
      </header>

      <section className="demo__card">
        <FormRender
          definition={definition}
          theme="conexys"
          locale="es"
          ariaLabel="Formulario de registro"
          submitLabel="Crear cuenta"
          onSubmit={(values) => setSubmitted(values)}
        />
      </section>

      {submitted ? (
        <section className="demo__result">
          <h2>Valores enviados</h2>
          <pre>{JSON.stringify(submitted, null, 2)}</pre>
        </section>
      ) : null}
    </main>
  )
}
