// Validaciones del lado del cliente.
// No reemplazan a las del backend (que es la fuente de verdad): solo evitan
// viajes inútiles al servidor y dan un mensaje inmediato al usuario.

import type { Operation } from '../api/client'

// Acepta enteros y decimales con punto, con signo opcional: "12", "-3.5", ".5"
const NUMBER_PATTERN = /^-?(\d+(\.\d*)?|\.\d+)$/

export function validateNumber(value: string, label: string): string | null {
  const trimmed = value.trim()
  if (trimmed === '') {
    return `${label} is required`
  }
  if (!NUMBER_PATTERN.test(trimmed)) {
    return `${label} must be a valid number`
  }
  return null
}

export function validateInput(operation: Operation, a: string, b: string): string | null {
  const error = validateNumber(a, 'First number') ?? validateNumber(b, 'Second number')
  if (error) {
    return error
  }
  if (operation === 'divide' && Number(b.trim()) === 0) {
    return 'Division by zero is not allowed'
  }
  return null
}
