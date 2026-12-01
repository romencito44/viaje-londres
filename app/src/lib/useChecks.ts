import { useCallback, useSyncExternalStore } from 'react'
import { CHANGE_EVENT, getCheck, setCheck } from './storage'

function subscribe(cb: () => void) {
  window.addEventListener(CHANGE_EVENT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

export function useCheck(id: string): [boolean, (v: boolean) => void] {
  const value = useSyncExternalStore(subscribe, () => getCheck(id))
  const set = useCallback((v: boolean) => setCheck(id, v), [id])
  return [value, set]
}

/** Vuelve a renderizar cuando cambia cualquier dato guardado. */
let version = 0
const bump = () => { version++ }
window.addEventListener(CHANGE_EVENT, bump)
window.addEventListener('storage', bump)
export function useStorageVersion(): number {
  return useSyncExternalStore(subscribe, () => version)
}
