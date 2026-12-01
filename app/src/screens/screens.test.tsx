import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Hoy from './Hoy'
import Itinerario from './Itinerario'
import Lista from './Lista'
import { mapsUrl, SITES } from '../lib/trip'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('offline') }))
})

describe('Hoy', () => {
  it('before the trip shows the countdown and the pending tasks', () => {
    render(<Hoy now={new Date('2026-12-01T12:00:00Z')} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Faltan 4 días')
    expect(screen.getByText(/Tramitar la ETA/)).toBeInTheDocument()
    expect(screen.getByText(/Reservar Sky Garden o Horizon 22/)).toBeInTheDocument()
  })

  it('during the trip shows the day of London', () => {
    render(<Hoy now={new Date('2026-12-08T10:00:00Z')} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Kensington y Winter Wonderland')
  })

  it('after the trip shows a summary', () => {
    render(<Hoy now={new Date('2026-12-14T10:00:00Z')} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('De vuelta')
  })

  it('labels offline weather with its date', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    render(<Hoy now={new Date('2026-12-08T10:00:00Z')} />)
    expect(await screen.findByText(/sin conexión · previsión del 1 dic/)).toBeInTheDocument()
  })
})

describe('Itinerario y Lista', () => {
  it('a check in the itinerary shows in the list and its counter', async () => {
    const { unmount } = render(<Itinerario now={new Date('2026-12-01T12:00:00Z')} />)
    await userEvent.click(screen.getByRole('button', { name: /La City/ }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Tower Bridge' }))
    unmount()
    render(<Lista />)
    expect(screen.getByRole('checkbox', { name: 'Tower Bridge' })).toBeChecked()
    expect(screen.getByText('1 de 30')).toBeInTheDocument()
  })

  it('every site links to google maps', () => {
    render(<Lista />)
    for (const s of SITES) {
      const row = screen.getByRole('checkbox', { name: s.name }).closest('li')!
      expect(within(row).getByRole('link', { name: `Abrir ${s.name} en Maps` })).toHaveAttribute('href', mapsUrl(s.lat, s.lng))
    }
  })

  it('opens today in the itinerary', () => {
    render(<Itinerario now={new Date('2026-12-10T09:00:00Z')} />)
    const open = screen.getAllByRole('button', { expanded: true })
    expect(open).toHaveLength(1)
    expect(open[0]).toHaveTextContent('Notting Hill y Camden')
  })
})
