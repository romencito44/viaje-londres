import { useCheck } from '../lib/useChecks'

/** Casilla accesible con el aspecto de la app. */
export function Check({ id, label, children }: { id: string; label: string; children?: React.ReactNode }) {
  const [on, set] = useCheck(id)
  return (
    <label className={`check${on ? ' is-on' : ''}`}>
      <input type="checkbox" checked={on} onChange={e => set(e.target.checked)} aria-label={label} />
      <span className="box" aria-hidden="true">
        <svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
      </span>
      <span className="check-text">{children ?? label}</span>
    </label>
  )
}
