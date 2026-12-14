import { describe, expect, it } from 'vitest'
import { validateInput, validateNumber } from './validation'

describe('validateNumber', () => {
  it.each(['12', '-3.5', '0.1', '.5', '10.', ' 7 '])('acepta "%s"', (value) => {
    expect(validateNumber(value, 'Number')).toBeNull()
  })

  it.each(['abc', '1,5', '1e5', '--1', '1.2.3'])('rechaza "%s"', (value) => {
    expect(validateNumber(value, 'Number')).toBe('Number must be a valid number')
  })

  it('exige un valor', () => {
    expect(validateNumber('   ', 'Number')).toBe('Number is required')
  })
})

describe('validateInput', () => {
  it('devuelve null si todo es válido', () => {
    expect(validateInput('add', '1', '2')).toBeNull()
  })

  it('informa primero el error del primer número', () => {
    expect(validateInput('add', '', 'x')).toBe('First number is required')
  })

  it('valida el segundo número', () => {
    expect(validateInput('add', '1', 'x')).toBe('Second number must be a valid number')
  })

  it.each(['0', '0.0', '-0'])('bloquea la división por "%s"', (b) => {
    expect(validateInput('divide', '10', b)).toBe('Division by zero is not allowed')
  })

  it('permite multiplicar por cero', () => {
    expect(validateInput('multiply', '10', '0')).toBeNull()
  })
})
