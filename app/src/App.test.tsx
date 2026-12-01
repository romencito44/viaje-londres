import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

describe('App shell', () => {
  it('opens on Hoy by default', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: 'Hoy' })).toHaveAttribute('aria-current', 'page')
  })

  it('navigates with the tab bar and updates the hash', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('link', { name: 'Lista' }))
    expect(window.location.hash).toBe('#/lista')
    expect(screen.getByRole('link', { name: 'Lista' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByTestId('screen-lista')).toBeInTheDocument()
  })

  it('falls back to Hoy for an unknown hash', () => {
    window.location.hash = '#/nada'
    render(<App />)
    expect(screen.getByTestId('screen-hoy')).toBeInTheDocument()
  })
})
