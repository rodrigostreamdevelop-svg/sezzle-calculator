import { describe, expect, it, vi } from 'vitest'
import { ApiError, calculate } from './client'

// Reemplaza fetch por una función falsa que responde lo que le digamos.
function mockFetchResponse(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('calculate', () => {
  it('envía la operación y devuelve el resultado', async () => {
    const fetchMock = mockFetchResponse(200, { result: '0.3' })

    await expect(calculate({ operation: 'add', a: '0.1', b: '0.2' })).resolves.toBe('0.3')

    expect(fetchMock).toHaveBeenCalledWith('/api/v1/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ operation: 'add', a: '0.1', b: '0.2' }),
    })
  })

  it('usa el mensaje de error del servidor', async () => {
    mockFetchResponse(400, { error: 'division by zero is not allowed' })

    const promise = calculate({ operation: 'divide', a: '1', b: '0' })

    await expect(promise).rejects.toBeInstanceOf(ApiError)
    await expect(promise).rejects.toMatchObject({
      message: 'division by zero is not allowed',
      status: 400,
    })
  })

  it('da un mensaje genérico si el error no viene en JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('boom', { status: 502 })))

    await expect(calculate({ operation: 'add', a: '1', b: '2' })).rejects.toMatchObject({
      message: 'Unexpected server error (502)',
      status: 502,
    })
  })

  it('detecta una respuesta exitosa con forma inválida', async () => {
    mockFetchResponse(200, { value: 3 })

    await expect(calculate({ operation: 'add', a: '1', b: '2' })).rejects.toMatchObject({
      message: 'The server sent an invalid response',
    })
  })

  it('avisa cuando no hay conexión con el servidor', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(calculate({ operation: 'add', a: '1', b: '2' })).rejects.toMatchObject({
      status: 0,
    })
  })
})
