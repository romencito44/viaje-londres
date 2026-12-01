import { useEffect, useState } from 'react'
import { TabBar, type Tab } from './components/TabBar'
import Hoy from './screens/Hoy'
import Itinerario from './screens/Itinerario'
import Lista from './screens/Lista'
import Gastos from './screens/Gastos'
import Mas from './screens/Mas'

const SCREENS: Record<Tab, () => React.ReactNode> = { hoy: Hoy, itinerario: Itinerario, lista: Lista, gastos: Gastos, mas: Mas }

function tabFromHash(): Tab {
  const id = window.location.hash.replace(/^#\/?/, '').split('/')[0]
  return (id in SCREENS ? id : 'hoy') as Tab
}

export default function App() {
  const [tab, setTab] = useState<Tab>(tabFromHash)
  useEffect(() => {
    const onHash = () => { setTab(tabFromHash()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const Screen = SCREENS[tab]
  return (
    <>
      <main className="app"><Screen /></main>
      <TabBar active={tab} />
    </>
  )
}
