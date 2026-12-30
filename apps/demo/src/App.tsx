import { useMemo, useState } from 'react'

import {
  FormBuilder,
  FormRender,
  parseDefinition,
  serializeDefinition,
  type FormDefinition,
  type FormTemplate,
  type FormValues,
} from '@conexys/form-builder'
import '@conexys/form-builder/styles.css'

import contacto from '../../../examples/plantilla-contacto.json'
import registro from '../../../examples/registro.json'

type DemoTab = 'basico' | 'editor' | 'render' | 'plugins' | 'plantillas'

const TAB_LABELS: Record<DemoTab, string> = {
  basico: 'Básico',
  editor: 'Editor',
  render: 'Render',
  plugins: 'Plugins',
  plantillas: 'Plantillas',
}

const basicDefinition = parseDefinition([
  { type: 'text', name: 'nombre', label: 'Nombre', required: true, autocomplete: 'name' },
  {
    type: 'text',
    name: 'email',
    subtype: 'email',
    label: 'Email',
    required: true,
    autocomplete: 'email',
  },
  { type: 'checkbox', name: 'acepto', label: 'Acepto los términos', required: true },
])

const pluginDefinition = parseDefinition([
  {
    type: 'custom',
    name: 'valoracion',
    label: 'Valoración',
    description: 'Haz clic en una estrella',
    controlConfig: { type: 'rating', max: 5 },
  },
])

function downloadJson(json: string): void {
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'formulario.json'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export default function App() {
  const initial = useMemo(() => parseDefinition(registro), [])
  const contactoDefinition = useMemo(() => parseDefinition(contacto), [])
  const [definition, setDefinition] = useState<FormDefinition>(initial)
  const [tab, setTab] = useState<DemoTab>('basico')

  const templates = useMemo<FormTemplate[]>(
    () => [
      {
        id: 'registro',
        label: 'Registro',
        description: 'Formulario de registro completo (8 campos) con metadatos de la app.',
        definition: initial,
      },
      {
        id: 'contacto',
        label: 'Contacto',
        description: 'Formulario sencillo con nombre, email y mensaje (4 campos).',
        definition: contactoDefinition,
      },
    ],
    [contactoDefinition, initial],
  )

  const definitionJson = useMemo(() => serializeDefinition(definition, { pretty: true }), [definition])
  const [basicResult, setBasicResult] = useState<FormValues | null>(null)
  const [renderResult, setRenderResult] = useState<FormValues | null>(null)
  const [pluginResult, setPluginResult] = useState<FormValues | null>(null)

  const applyTemplateInEditor = (template: FormTemplate) => {
    setDefinition(parseDefinition(template.definition))
    setTab('editor')
  }

  const openTemplateInRender = (template: FormTemplate) => {
    setDefinition(parseDefinition(template.definition))
    setTab('render')
  }

  return (
    <main className="demo demo--wide">
      <header className="demo__header">
        <p className="demo__eyebrow">@conexys/form-builder</p>
        <h1>Formularios con drag &amp; drop y render en React</h1>
        <p>
          Demo viva del paquete: render básico, editor visual, render del formulario editado, control
          personalizado con <code>controlPlugin</code> y plantillas JSON.
        </p>
      </header>

      <div className="demo__tabs" role="tablist" aria-label="Secciones de la demo">
        {(Object.keys(TAB_LABELS) as DemoTab[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={tab === key ? 'demo__tab demo__tab--active' : 'demo__tab'}
            onClick={() => setTab(key)}
          >
            {TAB_LABELS[key]}
          </button>
        ))}
      </div>

      <div role="tabpanel" aria-label={TAB_LABELS[tab]}>
        {tab === 'basico' ? (
          <>
            <section className="demo__card">
              <h2>Formulario básico</h2>
              <p className="demo__card-desc">
                <code>&lt;FormRender /&gt;</code> con validación accesible: envía vacío para ver los errores.
              </p>
              <FormRender
                definition={basicDefinition}
                theme="conexys"
                locale="es"
                ariaLabel="Formulario básico de ejemplo"
                submitLabel="Enviar"
                onSubmit={(values) => setBasicResult(values)}
              />
            </section>
            {basicResult ? (
              <section className="demo__result">
                <h2>Valores enviados</h2>
                <pre data-testid="basic-result">{JSON.stringify(basicResult, null, 2)}</pre>
              </section>
            ) : null}
          </>
        ) : null}

        {tab === 'editor' ? (
          <>
            <section className="demo__card demo__card--editor">
              <FormBuilder
                value={definition}
                onChange={(next) => setDefinition(next)}
                theme="conexys"
                ariaLabel="Editor del formulario"
                options={{ templates }}
              />
            </section>
            <section className="demo__card demo__json">
              <div className="demo__json-head">
                <div>
                  <h2>JSON actual</h2>
                  <p className="demo__card-desc">
                    Definición canónica serializada (lo que se guarda en el backend). También puedes
                    descargarla como archivo.
                  </p>
                </div>
                <button type="button" className="demo__btn" onClick={() => downloadJson(definitionJson)}>
                  Descargar JSON
                </button>
              </div>
              <pre data-testid="definition-json">{definitionJson}</pre>
            </section>
          </>
        ) : null}

        {tab === 'render' ? (
          <>
            <section className="demo__card">
              <h2>Render</h2>
              <p className="demo__card-desc">
                El mismo objeto <code>definition</code> que edita el editor, renderizado con{' '}
                <code>&lt;FormRender /&gt;</code>.
              </p>
              <FormRender
                definition={definition}
                theme="conexys"
                locale="es"
                ariaLabel="Formulario renderizado"
                submitLabel="Crear cuenta"
                onSubmit={(values) => setRenderResult(values)}
              />
            </section>
            {renderResult ? (
              <section className="demo__result">
                <h2>Valores enviados</h2>
                <pre data-testid="render-result">{JSON.stringify(renderResult, null, 2)}</pre>
              </section>
            ) : null}
          </>
        ) : null}

        {tab === 'plugins' ? (
          <>
            <section className="demo__card">
              <h2>Control personalizado: Valoración</h2>
              <p className="demo__card-desc">
                Control registrado con <code>controlPlugin</code> en{' '}
                <code>apps/demo/src/rating-control.tsx</code>. En el editor aparece en la paleta como
                «Valoración» y aquí se renderiza junto a su <code>controlConfig</code>.
              </p>
              <FormRender
                definition={pluginDefinition}
                theme="conexys"
                locale="es"
                ariaLabel="Formulario con control personalizado"
                controlConfig={{ rating: { max: 5 } }}
                submitLabel="Enviar valoración"
                onSubmit={(values) => setPluginResult(values)}
              />
            </section>
            {pluginResult ? (
              <section className="demo__result">
                <h2>Valores enviados</h2>
                <pre data-testid="plugin-result">{JSON.stringify(pluginResult, null, 2)}</pre>
              </section>
            ) : null}
          </>
        ) : null}

        {tab === 'plantillas' ? (
          <section className="demo__card">
            <h2>Plantillas</h2>
            <p className="demo__card-desc">
              Presets JSON (<code>FormTemplate[]</code>). En el editor también están disponibles desde el
              selector <strong>Plantillas</strong> de la toolbar.
            </p>
            <ul className="demo__templates">
              {templates.map((template) => (
                <li key={template.id} className="demo__template">
                  <div className="demo__template-info">
                    <strong>{template.label}</strong>
                    <p>{template.description}</p>
                    <span className="demo__template-meta">
                      {template.definition.fields.length} campos · id «{template.id}»
                    </span>
                  </div>
                  <div className="demo__template-actions">
                    <button
                      type="button"
                      className="demo__btn demo__btn--primary"
                      aria-label={`Usar plantilla ${template.label} en el editor`}
                      onClick={() => applyTemplateInEditor(template)}
                    >
                      Usar en el editor
                    </button>
                    <button
                      type="button"
                      className="demo__btn"
                      aria-label={`Ver plantilla ${template.label} en render`}
                      onClick={() => openTemplateInRender(template)}
                    >
                      Ver en render
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  )
}
