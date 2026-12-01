import { useState } from 'react'
import { APPS, BARRIOS, CHECKLIST, EMERGENCIAS, EQUIPAJE, PRESUPUESTO, REQUISITOS, TRAYECTOS, TRIP, mapsUrl, type CheckGroup } from '../lib/trip'
import { exportData, getCheck, importData } from '../lib/storage'
import { useStorageVersion } from '../lib/useChecks'
import { Check } from '../components/Check'
import { dayLong } from '../lib/format'

function Group({ title, children, open = false, meta }: { title: string; children: React.ReactNode; open?: boolean; meta?: string }) {
  return (
    <details className="panel group" open={open}>
      <summary><h2 className="panel-title">{title}</h2>{meta && <span className="meta">{meta}</span>}
        <svg className="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </summary>
      <div className="group-body">{children}</div>
    </details>
  )
}

function Checks({ groups }: { groups: CheckGroup[] }) {
  return (
    <>
      {groups.map(g => (
        <div key={g.title} className="subgroup">
          <h3 className="subhead">{g.title} <span className="muted num">{g.items.filter(i => getCheck(i.id)).length}/{g.items.length}</span></h3>
          <ul className="checks">{g.items.map(i => <li key={i.id}><Check id={i.id} label={i.text} /></li>)}</ul>
        </div>
      ))}
    </>
  )
}

const count = (groups: CheckGroup[]) => {
  const all = groups.flatMap(g => g.items)
  return `${all.filter(i => getCheck(i.id)).length} de ${all.length}`
}

export default function Mas() {
  useStorageVersion()
  const [text, setText] = useState('')
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null)
  const total = (rows: { eur: number }[]) => rows.reduce((s, r) => s + r.eur, 0)

  function download() {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${TRIP.key}-datos.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  async function copy() {
    try { await navigator.clipboard.writeText(exportData()); setResult({ ok: true, msg: 'Copia en el portapapeles. Pégala donde quieras guardarla.' }) }
    catch { setResult({ ok: false, msg: 'No se pudo copiar. Usa «Descargar archivo».' }) }
  }
  function doImport(raw: string) {
    const check = importData(raw, { dryRun: true })
    if (!check.ok) { setResult({ ok: false, msg: check.error }); return }
    const hasData = Object.keys(localStorage).some(k => k.startsWith(`${TRIP.key}-`) && !k.includes('-live-'))
    if (hasData && !window.confirm('La copia sustituirá los checks y gastos que coincidan en este móvil. ¿Seguir?')) {
      setResult({ ok: false, msg: 'Importación cancelada. No se ha cambiado nada.' })
      return
    }
    const r = importData(raw)
    setResult(r.ok ? { ok: true, msg: `Datos recuperados (${r.count}).` } : { ok: false, msg: r.error })
  }
  async function fromFile(f?: File) { if (f) doImport(await f.text()) }

  return (
    <section data-testid="screen-mas">
      <header className="screen-head">
        <h1 className="screen-title">Más</h1>
        <p className="subline">Todo lo demás del viaje, también sin conexión.</p>
      </header>

      <Group title="Vuelos y hotel" open>
        <dl className="facts">
          <div><dt>Ida · {dayLong(TRIP.flights.out.date)}</dt><dd className="num">{TRIP.flights.out.from} {TRIP.flights.out.dep} → {TRIP.flights.out.to} {TRIP.flights.out.arr}</dd></div>
          <div><dt>Vuelta · {dayLong(TRIP.flights.back.date)}</dt><dd className="num">{TRIP.flights.back.from} {TRIP.flights.back.dep} → {TRIP.flights.back.to} {TRIP.flights.back.arr}</dd></div>
          <div><dt>Hotel</dt><dd>{TRIP.hotel.name} · <a className="link" href={mapsUrl(TRIP.hotel.lat, TRIP.hotel.lng)} target="_blank" rel="noreferrer">{TRIP.hotel.address}</a><br /><span className="small muted">{TRIP.hotel.note}</span></dd></div>
        </dl>
      </Group>

      <Group title="Trayectos">
        {TRAYECTOS.map(t => (
          <div key={t.title} className="subgroup">
            <h3 className="subhead">{t.title} <span className="muted">{t.total}</span></h3>
            <ol className="steps">{t.steps.map(s => <li key={s}>{s}</li>)}</ol>
          </div>
        ))}
      </Group>

      <Group title="Barrios">
        <ul className="barrios">
          {BARRIOS.map(b => (
            <li key={b.name} className={b.nuestro ? 'is-ours' : ''}>
              <h3 className="subhead">{b.name}{b.nuestro && <span className="pill ok">Vuestro barrio</span>}</h3>
              <p>{b.ambiente}</p>
              <p className="small muted">Cerca: {b.cerca}</p>
              <p className="small muted">{b.ideal}</p>
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Requisitos de entrada">
        <ul className="plain">
          {REQUISITOS.map(r => <li key={r.title}><h3 className="subhead">{r.title}{r.important && <span className="pill warn">Obligatorio</span>}</h3><p>{r.text}</p></li>)}
        </ul>
      </Group>

      <Group title="Apps">
        <ul className="plain">{APPS.map(a => <li key={a.name}><h3 className="subhead">{a.name}</h3><p className="small muted">{a.why}</p></li>)}</ul>
      </Group>

      <Group title="Checklist" meta={count(CHECKLIST)}><Checks groups={CHECKLIST} /></Group>
      <Group title="Equipaje" meta={count(EQUIPAJE)}><Checks groups={EQUIPAJE} /></Group>

      <Group title="Presupuesto">
        <p className="small">{PRESUPUESTO.note}</p>
        {([['Ajustado', PRESUPUESTO.ajustado], ['Realista', PRESUPUESTO.realista]] as const).map(([name, rows]) => (
          <div key={name} className="subgroup">
            <h3 className="subhead">{name} <span className="num">{total(rows)} €</span></h3>
            <ul className="rows">{rows.map(r => <li key={r.cat} className="exp-row"><span className="exp-main"><span>{r.cat}</span><span className="small muted">{r.note}</span></span><span className="exp-amt num">{r.eur} €</span></li>)}</ul>
          </div>
        ))}
      </Group>

      <Group title="Emergencias">
        <ul className="rows">
          {EMERGENCIAS.map(e => <li key={e.name} className="exp-row"><span className="exp-main"><span>{e.name}</span><span className="small muted">{e.value}</span></span><a className="btn secondary" href={`tel:${e.tel}`}>Llamar</a></li>)}
        </ul>
      </Group>

      <Group title="Copia de los datos">
        <p className="small">Vuestros checks y gastos se guardan solo en este móvil. Haced una copia por si acaso. Si la importáis en el otro móvil, sustituye lo que ese móvil tenga apuntado.</p>
        <div className="btn-row">
          <button className="btn" onClick={download}>Descargar archivo</button>
          <button className="btn secondary" onClick={copy}>Copiar</button>
        </div>
        <label className="field"><span>Pega aquí una copia</span><textarea rows={3} value={text} onChange={e => setText(e.target.value)} /></label>
        <div className="btn-row">
          <button className="btn secondary" onClick={() => doImport(text)} disabled={!text.trim()}>Importar</button>
          <label className="btn ghost file">Desde archivo<input type="file" accept="application/json,.json,.txt" onChange={e => { fromFile(e.target.files?.[0]); e.target.value = '' }} /></label>
        </div>
        <p data-testid="import-result" role="status" className={result ? (result.ok ? 'small ok' : 'small neg') : 'small'}>{result?.msg}</p>
      </Group>
    </section>
  )
}
