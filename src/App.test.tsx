import { renderHook, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useApi } from './api'
import App from './App'
import { renderWithProviders } from './test/render'

describe('App', () => {
  it('shows the booking page and navigates to orders', async () => {
    const { user } = renderWithProviders(<App />)
    expect(screen.getByRole('heading', { level: 1, name: 'Book a vazhipadu' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Orders' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-current', 'page')
  })

  it('shows a not-found page for unknown routes', () => {
    renderWithProviders(<App />, { route: '/nowhere' })
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to booking' })).toHaveAttribute('href', '/')
  })
})

describe('useApi', () => {
  it('fails loudly outside a provider', () => {
    expect(() => renderHook(() => useApi())).toThrow('useApi must be used inside')
  })
})
