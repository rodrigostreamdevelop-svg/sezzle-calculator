import type { FormEvent } from 'react'
import { Equal, RotateCcw } from 'lucide-react'
import { useCalculator } from '../hooks/useCalculator'
import { NumberField } from './NumberField'
import { OperationPicker } from './OperationPicker'
import { ResultPanel } from './ResultPanel'

export function Calculator() {
  const calc = useCalculator()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Evita que el navegador recargue la página al enviar el formulario.
    event.preventDefault()
    void calc.submit()
  }

  return (
    <section className="card" aria-labelledby="calculator-title">
      <header className="card-header">
        <h1 id="calculator-title">Calculator</h1>
        <p className="subtitle">Exact decimal arithmetic, computed on the server.</p>
      </header>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <NumberField id="a" label="First number" value={calc.a} onChange={calc.setA} />
        <OperationPicker value={calc.operation} onChange={calc.setOperation} />
        <NumberField id="b" label="Second number" value={calc.b} onChange={calc.setB} />

        <div className="actions">
          <button type="submit" className="button button-primary" disabled={calc.isLoading}>
            <Equal size={18} aria-hidden="true" />
            {calc.isLoading ? 'Calculating…' : 'Calculate'}
          </button>
          <button type="button" className="button button-ghost" onClick={calc.reset}>
            <RotateCcw size={16} aria-hidden="true" />
            Reset
          </button>
        </div>
      </form>

      <ResultPanel result={calc.result} error={calc.error} isLoading={calc.isLoading} />
    </section>
  )
}
