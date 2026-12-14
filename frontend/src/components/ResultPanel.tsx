import { CircleAlert } from 'lucide-react'

interface ResultPanelProps {
  result: string | null
  error: string | null
  isLoading: boolean
}

export function ResultPanel({ result, error, isLoading }: ResultPanelProps) {
  if (error) {
    return (
      <div className="result result-error" role="alert">
        <CircleAlert size={18} aria-hidden="true" />
        <span>{error}</span>
      </div>
    )
  }

  return (
    // aria-live avisa a los lectores de pantalla cuando cambia el resultado.
    <div className="result" aria-live="polite" aria-busy={isLoading}>
      <span className="result-label">Result</span>
      <output className="result-value">{result ?? '—'}</output>
    </div>
  )
}
