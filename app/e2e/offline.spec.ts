// La app vieja (ya instalada) da paso a la nueva conservando los datos, y la nueva funciona sin conexión.
import { test, expect } from '@playwright/test'
import { createServer, type Server } from 'node:http'
import { mkdtempSync, writeFileSync, copyFileSync, readFileSync, existsSync, statSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, extname, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const __dirname = dirname(fileURLToPath(import.meta.url))
import { publish } from '../scripts/publish.mjs'

const ROOT = resolve(__dirname, '../..')
const DIST = resolve(__dirname, '../dist')
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' }

let site: string
let server: Server
const PORT = 4391
const URL = `http://localhost:${PORT}/`

test.beforeAll(async () => {
  site = mkdtempSync(join(tmpdir(), 'londres-site-'))
  // La versión publicada hoy (antes del cambio), tal y como está en la rama main
  for (const f of ['index.html', 'service-worker.js', 'manifest.json']) {
    writeFileSync(join(site, f), execSync(`git show main:${f}`, { cwd: ROOT }))
  }
  for (const f of ['favicon.ico', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png']) copyFileSync(join(ROOT, f), join(site, f))
  server = createServer((req, res) => {
    let p = decodeURIComponent((req.url ?? '/').split('?')[0])
    if (p.endsWith('/')) p += 'index.html'
    const file = join(site, p)
    if (!file.startsWith(site) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); res.end(); return }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' })
    res.end(readFileSync(file))
  })
  await new Promise<void>(r => server.listen(PORT, r))
})

test.afterAll(() => new Promise<void>(r => server.close(() => r())))

test('old installed app hands over to the new one with its data, and works offline', async ({ page, context }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(String(e)))

  // 1. App vieja: registra su service worker y guarda datos
  await page.goto(URL)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.locator('input[data-id="c2"]').evaluate((el: HTMLInputElement) => el.click()) // el checklist de la app vieja va en una pestaña oculta
  expect(await page.evaluate(() => localStorage.getItem('viaje-londres-2026-12-05-c2'))).toBe('1')
  await page.evaluate(() => localStorage.setItem('viaje-londres-2026-12-05-expenses', JSON.stringify([{ desc: 'Cena', amount: 30, payer: 'Persona 1' }])))
  await page.reload()
  await expect(page.locator('h1').first()).toContainText('Londres')

  // 2. Se publica la app nueva en el mismo sitio
  await publish(DIST, site)

  // 3. Una o dos aperturas después se ve la nueva
  await expect(async () => {
    await page.reload()
    await expect(page.getByRole('navigation', { name: 'Secciones' })).toBeVisible({ timeout: 3000 })
  }).toPass({ timeout: 30_000 })

  // 4. Los datos de la app vieja siguen ahí
  await page.goto(`${URL}#/mas`)
  await page.getByText('Checklist', { exact: true }).click()
  await expect(page.getByRole('checkbox', { name: /Tramitar la ETA/ })).toBeChecked()
  await page.goto(`${URL}#/gastos`)
  await expect(page.getByText('Cena', { exact: true })).toBeVisible()
  await expect(page.getByTestId('balance')).toContainText('15,00')

  // 5. Sin conexión: abre y se navega por las cinco pestañas
  await expect(async () => {
    expect(await page.evaluate(async () => {
      const r = await navigator.serviceWorker.getRegistration()
      return !r?.waiting && !r?.installing && (await caches.keys()).some(k => k.startsWith('workbox-precache'))
    })).toBe(true)
  }).toPass({ timeout: 20_000 })
  await context.setOffline(true)
  await page.reload()
  for (const [tab, testid] of [['Hoy', 'screen-hoy'], ['Itinerario', 'screen-itinerario'], ['Lista', 'screen-lista'], ['Gastos', 'screen-gastos'], ['Más', 'screen-mas']] as const) {
    await page.getByRole('link', { name: tab }).click()
    await expect(page.getByTestId(testid)).toBeVisible()
  }
  await page.getByRole('link', { name: 'Hoy' }).click()
  await expect(page.getByText(/sin conexión/).first()).toBeVisible()
  expect(errors).toEqual([])
})
