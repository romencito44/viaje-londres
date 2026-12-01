import { describe, it, expect } from 'vitest'
import { normalizeExpenses, toEur, balance, trackerTotalEur, parseAmount, type Expense } from './expenses'

describe('expenses', () => {
  it('reads legacy expenses as euros', () => {
    const [e] = normalizeExpenses([{ desc: 'cena', amount: 30, payer: 'Persona 1' }])
    expect(e).toMatchObject({ desc: 'cena', amount: 30, currency: 'EUR', rate: 1, payer: 'Persona 1' })
  })

  it('drops malformed entries and non arrays', () => {
    expect(normalizeExpenses('x')).toEqual([])
    expect(normalizeExpenses([{ desc: 'a' }, null, { desc: 'b', amount: 5, payer: 'Persona 2' }])).toHaveLength(1)
  })

  it('converts pounds to euros with the stored rate', () => {
    const e: Expense = { desc: 'tube', amount: 10, currency: 'GBP', rate: 1.16, payer: 'Persona 1' }
    expect(toEur(e)).toBeCloseTo(11.6)
  })

  it('computes who owes whom', () => {
    const list = normalizeExpenses([
      { desc: 'a', amount: 30, payer: 'Persona 1' },
      { desc: 'b', amount: 10, payer: 'Persona 2' },
    ])
    const b = balance(list)
    expect(b.totalEur).toBe(40)
    expect(b.owes).toEqual({ from: 'Persona 2', to: 'Persona 1', eur: 10 })
    expect(balance([])).toEqual({ totalEur: 0, p1: 0, p2: 0, owes: null })
  })

  it('sums the legacy tracker accepting commas and blanks', () => {
    expect(trackerTotalEur([{ dia: '1', aloj: '', comida: '12,5', transp: '8', activ: 'x', otros: '' }])).toBe(20.5)
    expect(parseAmount(' 3,25 ')).toBe(3.25)
    expect(parseAmount('')).toBe(0)
  })
})
