// Registro del service worker. Mismo nombre de archivo que la app anterior para heredar su registro.
// Safari no busca por su cuenta una versión nueva del mismo archivo ni activa sola la que queda
// en espera, así que la app pide la actualización al abrirse y al volver, y activa la nueva en cuanto se instala.
function activate(w: ServiceWorker | null) {
  w?.postMessage({ type: 'SKIP_WAITING' })
}

export function registerSW() {
  if (!('serviceWorker' in navigator)) return
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./service-worker.js', { scope: './' })
      activate(reg.waiting)
      reg.addEventListener('updatefound', () => {
        const w = reg.installing
        w?.addEventListener('statechange', () => { if (w.state === 'installed') activate(reg.waiting ?? w) })
      })
      reg.update().catch(() => {})
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().then(() => activate(reg.waiting)).catch(() => {})
      })
    } catch {
      // sin service worker la app sigue funcionando con conexión
    }
  })
}
