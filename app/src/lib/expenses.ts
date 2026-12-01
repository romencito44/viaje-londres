// Gastos compartidos (heredados en €, nuevos en £ o €) y tracker diario heredado.
export type Currency = 'GBP' | 'EUR'
export type Payer = 'Persona 1' | 'Persona 2'
export type Expense = { desc: string; amount: number; currency: Currency; rate: number; payer: Payer; date?: string }
export type TrackerRow = { dia: string; aloj: string; comida: string; transp: string; activ: string; otros: string }

const round2 = (n: number) => Math.round(n * 100) / 100

export function parseAmount(s: string): number {
  const n = parseFloat(String(s ?? '').trim().replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}

export function normalizeExpenses(raw: unknown): Expense[] {
  if (!Array.isArray(raw)) return []
  const out: Expense[] = []
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue
    const e = r as Partial<Expense>
    const amount = typeof e.amount === 'number' ? e.amount : parseAmount(String(e.amount ?? ''))
    if (!amount || (e.payer !== 'Persona 1' && e.payer !== 'Persona 2')) continue
    const currency: Currency = e.currency === 'GBP' ? 'GBP' : 'EUR'
    out.push({
      desc: String(e.desc ?? ''),
      amount,
      currency,
      rate: currency === 'GBP' && typeof e.rate === 'number' && e.rate > 0 ? e.rate : 1,
      payer: e.payer,
      ...(e.date ? { date: e.date } : {}),
    })
  }
  return out
}

export function toEur(e: Expense): number {
  return e.currency === 'GBP' ? e.amount * e.rate : e.amount
}

export function balance(list: Expense[]) {
  let p1 = 0
  let p2 = 0
  for (const e of list) (e.payer === 'Persona 1' ? (p1 += toEur(e)) : (p2 += toEur(e)))
  p1 = round2(p1)
  p2 = round2(p2)
  const totalEur = round2(p1 + p2)
  const diff = round2(Math.abs(p1 - p2) / 2)
  const owes = diff === 0 ? null : p1 > p2
    ? { from: 'Persona 2' as Payer, to: 'Persona 1' as Payer, eur: diff }
    : { from: 'Persona 1' as Payer, to: 'Persona 2' as Payer, eur: diff }
  return { totalEur, p1, p2, owes }
}

export function trackerTotalEur(rows: TrackerRow[]): number {
  if (!Array.isArray(rows)) return 0
  return round2(rows.reduce((sum, r) => sum + (['aloj', 'comida', 'transp', 'activ', 'otros'] as const)
    .reduce((s, k) => s + parseAmount(r?.[k] ?? ''), 0), 0))
}
