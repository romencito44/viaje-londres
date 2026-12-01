import { DAYS, SITES, siteById } from '../lib/trip'
import { dayShort } from '../lib/format'
import { getCheck } from '../lib/storage'
import { useStorageVersion } from '../lib/useChecks'
import { SiteRow } from '../components/SiteRow'

export default function Lista() {
  useStorageVersion()
  const done = SITES.filter(s => getCheck(s.id)).length
  const groups = DAYS.map(d => ({ day: d, ids: [...new Set(d.slots.flatMap(s => s.siteIds ?? []))] })).filter(g => g.ids.length)
  return (
    <section data-testid="screen-lista">
      <header className="screen-head">
        <h1 className="screen-title">Lista</h1>
        <p className="subline">Los sitios que queréis ver, ordenados por día.</p>
      </header>
      <div className="progress panel">
        <span className="progress-num num">{done} de {SITES.length}</span>
        <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={SITES.length} aria-valuenow={done} aria-label="Sitios vistos">
          <span style={{ width: `${(done / SITES.length) * 100}%` }} />
        </div>
      </div>
      {groups.map(g => (
        <div key={g.day.date} className="section">
          <h2 className="section-title">{dayShort(g.day.date)} · {g.day.title}</h2>
          <ul className="sites panel">{g.ids.map(id => <SiteRow key={id} site={siteById(id)!} />)}</ul>
        </div>
      ))}
    </section>
  )
}
