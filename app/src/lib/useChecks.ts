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
export function useStorageVersion(): number {
  return useSyncExternalStore(subscribe, () => storageStamp())
}
let stamp = 0
let lastLen = -1
function storageStamp() {
  // Barato: cambia cuando cambia el contenido serializado relevante
  const s = Object.keys(localStorage).length + JSON.stringify(Object.entries(localStorage)).length
  if (s !== lastLen) { lastLen = s; stamp++ }
  return stamp
}
