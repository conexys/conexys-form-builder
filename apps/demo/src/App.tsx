import { useMemo, useState } from 'react'

import { FormBuilder, FormRender, parseDefinition } from '@conexys/form-builder'
import type { FormDefinition, FormValues } from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'

import registro from '../../../examples/registro.json'

type DemoTab = 'editor' | 'render'

export default function App() {
  const initial = useMemo(() => parseDefinition(registro), [])
  const [definition, setDefinition] = useState<FormDefinition>(initial)
  const [tab, setTab] = useState<DemoTab>('editor')
  const [submitted, setSubmitted] = useState<FormValues | null>(null)

  return (
    <main className="demo demo--wide">
      <header className="demo__header">
        <p className="demo__eyebrow">@conexys/form-builder</p>
        <h1>Editor visual + render</h1>
        <p>
          Edita el formulario de registro con el editor (F3): añade, reordena, selecciona y cambia propiedades
          —incluidos los atributos de tu app como <code>permission</code>—. Pásalo a <strong>Render</strong>{' '}
          para probarlo como lo verá el usuario.
        </p>
      </header>

      <div className="demo__tabs" role="tablist" aria-label="Vistas de la demo">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'editor'}
          className={tab === 'editor' ? 'demo__tab demo__tab--active' : 'demo__tab'}
          onClick={() => setTab('editor')}
        >
          Editor
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'render'}
          className={tab === 'render' ? 'demo__tab demo__tab--active' : 'demo__tab'}
          onClick={() => setTab('render')}
        >
          Render
        </button>
      </div>

      {tab === 'editor' ? (
        <section className="demo__card demo__card--editor">
          <FormBuilder
            value={definition}
            onChange={(next) => setDefinition(next)}
            theme="conexys"
            ariaLabel="Editor del formulario de registro"
          />
        </section>
      ) : (
        <>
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
        </>
      )}
    </main>
  )
}
