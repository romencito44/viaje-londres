// Registro del service worker. Mismo nombre de archivo que la app anterior para heredar su registro.
// Safari no busca por su cuenta una versión nueva de un service worker con el mismo nombre de archivo,
// así que la app pide la actualización al abrirse y cada vez que se vuelve a ella. El service worker
// nuevo se activa solo (skipWaiting + clientsClaim).
export function registerSW() {
  if (!('serviceWorker' in navigator)) return
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./service-worker.js', { scope: './' })
      reg.update().catch(() => {})
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {})
      })
    } catch {
      // sin service worker la app sigue funcionando con conexión
    }
  })
}
