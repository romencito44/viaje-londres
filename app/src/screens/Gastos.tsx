import { useState } from 'react'
import { TRIP } from '../lib/trip'
import { readJson, writeJson } from '../lib/storage'
import { useStorageVersion } from '../lib/useChecks'
import { useRate } from '../lib/useLive'
import { balance, normalizeExpenses, parseAmount, toEur, trackerTotalEur, type Currency, type Payer, type TrackerRow } from '../lib/expenses'
import { eur, gbp, shortDate } from '../lib/format'

const PAYERS: Payer[] = ['Persona 1', 'Persona 2']

export default function Gastos() {
  useStorageVersion()
  const rate = useRate()
  const names = readJson<[string, string]>('-names', ['Persona 1', 'Persona 2'])
  const nameOf = (p: Payer) => (p === 'Persona 1' ? names[0] : names[1]) || p
  const list = normalizeExpenses(readJson('-expenses', []))
  const tracker = readJson<TrackerRow[]>('-tracker', [])
  const trackerTotal = trackerTotalEur(tracker)
  const b = balance(list)
  const spent = Math.round((b.totalEur + trackerTotal) * 100) / 100
  const left = TRIP.budgetEur - spent

  const [desc, setDesc] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState<Currency>('GBP')
  const [payer, setPayer] = useState<Payer>('Persona 1')

  const raw = readJson<unknown[]>('-expenses', [])
  const save = (next: unknown[]) => writeJson('-expenses', next)

  function add(e: React.FormEvent) {
    e.preventDefault()
    const n = parseAmount(amount)
    if (!desc.trim() || !n) return
    save([...(Array.isArray(raw) ? raw : []), {
      desc: desc.trim(), amount: n, currency, rate: currency === 'GBP' ? rate.value : 1, payer,
      date: new Date().toISOString().slice(0, 10),
    }])
    setDesc('')
    setAmount('')
  }

  function remove(i: number) {
    if (!window.confirm(`¿Borrar «${list[i].desc}»?`)) return
    const next = list.slice()
    next.splice(i, 1)
    save(next)
  }

  function setName(i: 0 | 1, v: string) {
    const next: [string, string] = [...names] as [string, string]
    next[i] = v
    writeJson('-names', next)
  }

  return (
    <section data-testid="screen-gastos">
      <header className="screen-head">
        <h1 className="screen-title">Gastos</h1>
        <p className="subline">Lo que lleváis gastado y quién debe qué.</p>
      </header>

      <div className="panel" data-testid="spent">
        <p className="muted small">Llevamos gastado</p>
        <p className="kpi num">{eur(spent)} <span className="kpi-of">de {TRIP.budgetEur} €</span></p>
        <div className="bar" role="progressbar" aria-label="Presupuesto gastado" aria-valuemin={0} aria-valuemax={TRIP.budgetEur} aria-valuenow={spent}>
          <span className={spent > TRIP.budgetEur ? 'over' : ''} style={{ width: `${Math.min(100, (spent / TRIP.budgetEur) * 100)}%` }} />
        </div>
        <p className="small" style={{ marginTop: 8 }}>
          {left >= 0 ? <>Quedan <span className="num">{eur(left)}</span> del presupuesto.</> : <span className="neg">Os habéis pasado <span className="num">{eur(-left)}</span>.</span>}
        </p>
      </div>

      <div className="panel">
        <h2 className="panel-title">Cuentas entre los dos</h2>
        <div className="lanes">
          {PAYERS.map((p, i) => (
            <div key={p} className={`lane lane-${i + 1}`}>
              <input className="lane-name" aria-label={`Nombre de la persona ${i + 1}`} value={names[i]} onChange={e => setName(i as 0 | 1, e.target.value)} />
              <span className="num lane-amount">{eur(i === 0 ? b.p1 : b.p2)}</span>
              <span className="small muted">pagado</span>
            </div>
          ))}
        </div>
        <p className="balance" data-testid="balance">
          {b.owes ? <>{nameOf(b.owes.from)} debe <strong className="num">{eur(b.owes.eur)}</strong> a {nameOf(b.owes.to)}</> : list.length ? 'Estáis a la par.' : 'Aún no hay gastos compartidos.'}
        </p>
      </div>

      <form className="panel form" onSubmit={add}>
        <h2 className="panel-title">Añadir gasto <span className="meta num">1 £ = {rate.value.toLocaleString('es-ES', { maximumFractionDigits: 3 })} €{rate.source !== 'red' ? ` · ${shortDate(rate.fetchedAt)}` : ''}</span></h2>
        <label className="field"><span>Concepto</span><input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Cena en Camden" /></label>
        <div className="field-row">
          <label className="field grow"><span>Importe</span><input inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0,00" /></label>
          <div className="seg" role="group" aria-label="Moneda">
            {(['GBP', 'EUR'] as Currency[]).map(c => (
              <button type="button" key={c} aria-pressed={currency === c} onClick={() => setCurrency(c)}>{c === 'GBP' ? '£' : '€'}</button>
            ))}
          </div>
        </div>
        <div className="seg wide" role="group" aria-label="Pagó">
          {PAYERS.map(p => (
            <button type="button" key={p} aria-pressed={payer === p} onClick={() => setPayer(p)}>Pagó {nameOf(p)}</button>
          ))}
        </div>
        <button className="btn full" type="submit">Añadir gasto</button>
      </form>

      <div className="section">
        <h2 className="section-title">Gastos compartidos <span className="muted small">{list.length}</span></h2>
        {list.length === 0 ? (
          <p className="empty">Todavía no habéis apuntado nada.</p>
        ) : (
          <ul className="panel rows">
            {list.map((e, i) => (
              <li key={i} className="exp-row">
                <span className={`dot lane-${e.payer === 'Persona 1' ? 1 : 2}`} aria-hidden="true" />
                <span className="exp-main">
                  <span className="exp-desc">{e.desc}</span>
                  <span className="small muted">{nameOf(e.payer)}{e.date ? ` · ${shortDate(e.date + 'T12:00:00Z')}` : ''}</span>
                </span>
                <span className="exp-amt num">
                  {e.currency === 'GBP' ? gbp(e.amount) : eur(e.amount)}
                  {e.currency === 'GBP' && <span className="small muted">{eur(toEur(e))}</span>}
                </span>
                <button className="icon-btn" aria-label={`Borrar ${e.desc}`} onClick={() => remove(i)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {tracker.length > 0 && (
        <div className="section">
          <h2 className="section-title">Gastos diarios <span className="muted small">de la app anterior</span></h2>
          <ul className="panel rows">
            {tracker.map((r, i) => (
              <li key={i} className="exp-row">
                <span className="exp-main"><span className="exp-desc">Día {r.dia || i + 1}</span></span>
                <span className="exp-amt num">{eur(trackerTotalEur([r]))}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="section">
        <h2 className="section-title">Cambio rápido</h2>
        <ul className="panel rows">
          {[5, 10, 20, 50, 100].map(n => (
            <li key={n} className="exp-row"><span className="exp-main num">{gbp(n)}</span><span className="exp-amt num">{eur(n * rate.value)}</span></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
