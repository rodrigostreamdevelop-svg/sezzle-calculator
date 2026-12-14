// Agrega matchers como toBeInTheDocument() y toHaveTextContent() a expect.
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Después de cada test: desmonta lo renderizado y quita los mocks de fetch.
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
