export type Tab = 'hoy' | 'itinerario' | 'lista' | 'gastos' | 'mas'

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'hoy', label: 'Hoy', icon: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></> },
  { id: 'itinerario', label: 'Itinerario', icon: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></> },
  { id: 'lista', label: 'Lista', icon: <><path d="M9 6.5h11M9 12h11M9 17.5h11" /><path d="M3.5 6.5l1.3 1.3 2.2-2.6M3.5 12l1.3 1.3 2.2-2.6M3.5 17.5l1.3 1.3 2.2-2.6" /></> },
  { id: 'gastos', label: 'Gastos', icon: <><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10h18M16 14.5h2" /></> },
  { id: 'mas', label: 'Más', icon: <><circle cx="5.5" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="18.5" cy="12" r="1.2" /></> },
]

export function TabBar({ active }: { active: Tab }) {
  return (
    <nav className="tabbar" aria-label="Secciones">
      <ul>
        {TABS.map(t => (
          <li key={t.id}>
            <a href={`#/${t.id}`} aria-current={t.id === active ? 'page' : undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{t.icon}</svg>
              {t.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
