import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Calculator } from './Calculator'

function mockServer(status: number, body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), { status }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// Prueba la pantalla como la usaría una persona: escribe, hace clic y lee.
describe('<Calculator />', () => {
  it('muestra el resultado que devuelve el servidor', async () => {
    const user = userEvent.setup()
    const fetchMock = mockServer(200, { result: '3.3333333333333333' })
    render(<Calculator />)

    await user.type(screen.getByLabelText('First number'), '10')
    await user.click(screen.getByRole('radio', { name: 'Divide' }))
    await user.type(screen.getByLabelText('Second number'), '3')
    await user.click(screen.getByRole('button', { name: /calculate/i }))

    expect(await screen.findByText('3.3333333333333333')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledOnce()
    expect(screen.getByRole('radio', { name: 'Divide' })).toHaveAttribute('aria-checked', 'true')
  })

  it('ignora letras y valida en el cliente sin llamar al servidor', async () => {
    const user = userEvent.setup()
    const fetchMock = mockServer(200, { result: '0' })
    render(<Calculator />)

    await user.type(screen.getByLabelText('First number'), 'abc')
    await user.type(screen.getByLabelText('Second number'), '2')
    await user.click(screen.getByRole('button', { name: /calculate/i }))

    // Las letras no entran al campo: queda vacío y la validación lo reporta.
    expect(screen.getByLabelText('First number')).toHaveValue('')
    expect(screen.getByRole('alert')).toHaveTextContent('First number is required')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('muestra el error que devuelve el servidor', async () => {
    const user = userEvent.setup()
    mockServer(400, { error: 'field "a" must be a valid number' })
    render(<Calculator />)

    await user.type(screen.getByLabelText('First number'), '1')
    await user.type(screen.getByLabelText('Second number'), '2')
    await user.click(screen.getByRole('button', { name: /calculate/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('field "a" must be a valid number')
  })

  it('muestra un error genérico ante un fallo inesperado', async () => {
    const user = userEvent.setup()
    // Un error que no es ApiError (por ejemplo, un bug en el código).
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: () => { throw new Error('bug') } }))
    render(<Calculator />)

    await user.type(screen.getByLabelText('First number'), '1')
    await user.type(screen.getByLabelText('Second number'), '2')
    await user.click(screen.getByRole('button', { name: /calculate/i }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })

  it('limpia todo con Reset', async () => {
    const user = userEvent.setup()
    mockServer(200, { result: '5' })
    render(<Calculator />)

    await user.type(screen.getByLabelText('First number'), '2')
    await user.type(screen.getByLabelText('Second number'), '3')
    await user.click(screen.getByRole('button', { name: /calculate/i }))
    expect(await screen.findByText('5')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /reset/i }))

    expect(screen.getByLabelText('First number')).toHaveValue('')
    expect(screen.getByLabelText('Second number')).toHaveValue('')
    expect(screen.queryByText('5')).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Add' })).toHaveAttribute('aria-checked', 'true')
  })
})
