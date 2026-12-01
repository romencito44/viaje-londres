// Pruebas de los hallazgos de la revisión final.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Lista from './screens/Lista'
import Hoy from './screens/Hoy'
import Gastos from './screens/Gastos'
import Mas from './screens/Mas'
import { Freshness } from './components/Weather'
import { DAYS } from './lib/trip'
import { exportData } from './lib/storage'

const K = 'viaje-londres-2026-12-05'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('offline') }))
})
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })

describe('review fixes', () => {
  it('counter follows uncheck and recheck', async () => {
    localStorage.setItem(`${K}-s03`, '0')
    render(<Lista />)
    const box = screen.getByRole('checkbox', { name: 'Tower Bridge' })
    await userEvent.click(box)
    expect(screen.getByText('1 de 30')).toBeInTheDocument()
    await userEvent.click(box)
    expect(screen.getByText('0 de 30')).toBeInTheDocument()
    await userEvent.click(box)
    expect(screen.getByText('1 de 30')).toBeInTheDocument()
  })

  it('Hoy moves to the next day while left open', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.setSystemTime(new Date('2026-12-07T23:58:00Z'))
    render(<Hoy />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('La City')
    await act(async () => { vi.advanceTimersByTime(3 * 60_000) })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Kensington')
  })

  it('import asks before replacing existing data', async () => {
    localStorage.setItem(`${K}-c1`, '1')
    const copy = exportData()
    localStorage.setItem(`${K}-expenses`, JSON.stringify([{ desc: 'mío', amount: 5, payer: 'Persona 2' }]))
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<Mas />)
    await userEvent.click(screen.getByLabelText('Pega aquí una copia'))
    await userEvent.paste(copy)
    await userEvent.click(screen.getByRole('button', { name: 'Importar' }))
    expect(confirm).toHaveBeenCalled()
    expect(localStorage.getItem(`${K}-expenses`)).toContain('mío')
  })

  it('deleting an expense asks first', async () => {
    localStorage.setItem(`${K}-expenses`, JSON.stringify([{ desc: 'cena', amount: 30, payer: 'Persona 1' }]))
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<Gastos />)
    await userEvent.click(screen.getByRole('button', { name: 'Borrar cena' }))
    expect(screen.getByText('cena')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(`${K}-expenses`)!)).toHaveLength(1)
  })

  it('arrival and Notting Hill facts are realistic', () => {
    expect(DAYS[0].slots.map(s => s.text).join(' ')).toContain('~18:30')
    expect(DAYS[5].tip).toMatch(/dos paradas/)
  })

  it('does not claim offline when online with a cached value', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
    render(<Freshness w={{ value: 1, fetchedAt: '2026-12-01T12:00:00Z', source: 'caché' }} />)
    expect(screen.queryByText(/sin conexión/)).toBeNull()
    expect(screen.getByText(/previsión del 1 dic/)).toBeInTheDocument()
  })
})
