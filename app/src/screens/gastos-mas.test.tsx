import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Gastos from './Gastos'
import Mas from './Mas'

const K = 'viaje-londres-2026-12-05'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (String(url).includes('frankfurter')) return new Response(JSON.stringify({ rates: { EUR: 1.16 } }))
    throw new TypeError('offline')
  }))
})

describe('Gastos', () => {
  it('shows legacy expenses and the balance', () => {
    localStorage.setItem(`${K}-expenses`, JSON.stringify([{ desc: 'cena', amount: 30, payer: 'Persona 1' }]))
    render(<Gastos />)
    expect(screen.getByText('cena').closest('li')).toHaveTextContent('30,00 €')
    expect(screen.getByTestId('balance')).toHaveTextContent('Persona 2 debe 15,00 € a Persona 1')
  })

  it('adds an expense in pounds with the day rate', async () => {
    localStorage.setItem(`${K}-expenses`, JSON.stringify([{ desc: 'cena', amount: 30, payer: 'Persona 1' }]))
    render(<Gastos />)
    await screen.findByText(/1 £ = 1,16 €/)
    await userEvent.type(screen.getByLabelText('Concepto'), 'metro')
    await userEvent.type(screen.getByLabelText('Importe'), '10')
    await userEvent.click(screen.getByRole('button', { name: 'Añadir gasto' }))
    const saved = JSON.parse(localStorage.getItem(`${K}-expenses`)!)
    expect(saved[1]).toMatchObject({ desc: 'metro', amount: 10, currency: 'GBP', rate: 1.16, payer: 'Persona 1' })
    expect(screen.getByTestId('spent')).toHaveTextContent('41,60 €')
  })

  it('uses the names but keeps Persona 1/2 in the data', async () => {
    localStorage.setItem(`${K}-expenses`, JSON.stringify([{ desc: 'cena', amount: 30, payer: 'Persona 1' }]))
    render(<Gastos />)
    const n1 = screen.getByLabelText('Nombre de la persona 1')
    await userEvent.clear(n1)
    await userEvent.type(n1, 'Romén')
    const n2 = screen.getByLabelText('Nombre de la persona 2')
    await userEvent.clear(n2)
    await userEvent.type(n2, 'Ana')
    expect(screen.getByTestId('balance')).toHaveTextContent('Ana debe 15,00 € a Romén')
    expect(JSON.parse(localStorage.getItem(`${K}-expenses`)!)[0].payer).toBe('Persona 1')
  })

  it('counts the legacy tracker towards the budget', () => {
    localStorage.setItem(`${K}-tracker`, JSON.stringify([{ dia: '1', aloj: '', comida: '12,5', transp: '8', activ: '', otros: '' }]))
    render(<Gastos />)
    expect(screen.getByTestId('spent')).toHaveTextContent('20,50 €')
    expect(screen.getByTestId('spent')).toHaveTextContent('500 €')
  })
})

describe('Más', () => {
  it('has every reference section', () => {
    render(<Mas />)
    for (const t of ['Vuelos y hotel', 'Trayectos', 'Barrios', 'Requisitos de entrada', 'Apps', 'Checklist', 'Equipaje', 'Presupuesto', 'Emergencias', 'Copia de los datos']) {
      expect(screen.getByRole('heading', { name: t })).toBeInTheDocument()
    }
    expect(screen.getByText('Bayswater / Paddington').closest('li')).toHaveTextContent('Vuestro barrio')
  })

  it('keeps legacy checklist state', () => {
    localStorage.setItem(`${K}-c2`, '1')
    localStorage.setItem(`${K}-e5`, '1')
    render(<Mas />)
    expect(screen.getByRole('checkbox', { name: /Tramitar la ETA/ })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Abrigo de invierno impermeable' })).toBeChecked()
  })

  it('rejects an invalid import and keeps the data', async () => {
    localStorage.setItem(`${K}-c2`, '1')
    render(<Mas />)
    const box = screen.getByLabelText('Pega aquí una copia')
    await userEvent.type(box, 'hola')
    await userEvent.click(screen.getByRole('button', { name: 'Importar' }))
    expect(within(screen.getByTestId('import-result')).getByText(/no es una copia de datos válida/)).toBeInTheDocument()
    expect(localStorage.getItem(`${K}-c2`)).toBe('1')
  })
})
