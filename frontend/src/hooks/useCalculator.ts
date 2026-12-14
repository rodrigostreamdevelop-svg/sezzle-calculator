// Hook que concentra el estado y el comportamiento de la calculadora.
// Los componentes solo leen este estado y llaman a sus funciones: no saben
// nada de fetch, validaciones ni errores HTTP.

import { useState } from 'react'
import { ApiError, calculate, type Operation } from '../api/client'
import { validateInput } from '../lib/validation'

export function useCalculator() {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [operation, setOperation] = useState<Operation>('add')
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function submit() {
    const validationError = validateInput(operation, a, b)
    if (validationError) {
      setResult(null)
      setError(validationError)
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      const value = await calculate({ operation, a: a.trim(), b: b.trim() })
      setResult(value)
    } catch (err) {
      setResult(null)
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  function reset() {
    setA('')
    setB('')
    setOperation('add')
    setResult(null)
    setError(null)
  }

  return {
    a,
    b,
    operation,
    result,
    error,
    isLoading,
    setA,
    setB,
    setOperation,
    submit,
    reset,
  }
}
