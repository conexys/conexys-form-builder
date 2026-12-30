import { DEFINITION_VERSION, REACT_PACKAGE } from '@conexys/form-builder'

export default function App() {
  return (
    <main className="demo">
      <h1>{REACT_PACKAGE}</h1>
      <p>
        Esqueleto del playground (F0). La demo funcional —editor, render, preview y plugins— se construye en
        las fases F2 y F3.
      </p>
      <p className="demo-meta">Versión del formato de definición: {DEFINITION_VERSION}</p>
    </main>
  )
}
