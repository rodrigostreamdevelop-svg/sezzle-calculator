// Cliente HTTP de la API de la calculadora.
// Es el único archivo del frontend que sabe que existe un backend.

export type Operation = 'add' | 'subtract' | 'multiply' | 'divide'

export interface CalculateRequest {
  operation: Operation
  a: string
  b: string
}

// Error con el código HTTP, para que la interfaz pueda mostrar un mensaje claro.
// status 0 significa "ni siquiera llegamos al servidor".
export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const CALCULATE_URL = '/api/v1/calculate'

export async function calculate(request: CalculateRequest): Promise<string> {
  let response: Response
  try {
    response = await fetch(CALCULATE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
  } catch {
    throw new ApiError('Could not reach the server. Is the backend running?', 0)
  }

  const body: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message = hasStringField(body, 'error')
      ? body.error
      : `Unexpected server error (${response.status})`
    throw new ApiError(message, response.status)
  }

  if (!hasStringField(body, 'result')) {
    throw new ApiError('The server sent an invalid response', response.status)
  }
  return body.result
}

// Type guard: comprueba en tiempo de ejecución que el JSON tiene la forma esperada.
// TypeScript no puede verificar lo que llega por la red, así que lo revisamos nosotros.
function hasStringField<K extends string>(
  value: unknown,
  key: K,
): value is Record<K, string> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Record<string, unknown>)[key] === 'string'
  )
}
