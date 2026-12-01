# App del viaje a Londres — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sustituir el dossier HTML de Londres por una PWA React limpia y elegante, con el itinerario definitivo, que funcione sin conexión en iPhone y se publique en la misma URL de GitHub Pages.

**Architecture:** Código en `app/` (Vite + React + TS). La lógica pura (datos del viaje, almacenamiento y migración, gastos, "hoy", datos en vivo) vive en `app/src/lib/` con tests de Vitest; las pantallas en `app/src/screens/`. Un script `app/scripts/publish.mjs` copia el build a la raíz del repo, que es lo que sirve GitHub Pages.

**Tech Stack:** Node 24, Vite, React 19, TypeScript, Vitest + @testing-library/react, vite-plugin-pwa (Workbox, `generateSW`), Playwright (WebKit) para la prueba sin conexión.

**Spec:** `docs/superpowers/specs/2026-12-01-londres-app-rediseno-design.md`

## Global Constraints

- Prefijo de almacenamiento: `viaje-londres-2026-12-05`. Claves heredadas que se leen tal cual: `-c1`…`-c15`, `-e1`…`-e21` (`'1'`/`'0'`), `-expenses` (`[{desc, amount:number, payer:'Persona 1'|'Persona 2'}]`, en €), `-tracker` (`[{dia, aloj, comida, transp, activ, otros}]`, valores string, en €).
- Checks de sitios: `${prefijo}-s01` … `-s30`, ids fijos de la tabla del spec.
- `manifest.json` conserva `start_url: "./index.html"`, `scope: "./"`, `name`, `short_name: "Londres"`, `lang: "es"`. El service worker se publica como **`service-worker.js`** (mismo nombre que el actual, para que el iPhone lo actualice en vez de quedarse con el viejo).
- `base: './'` en Vite (Pages sirve en `/viaje-londres/`).
- Zona horaria de referencia: `Europe/London`. Viaje: 2026-12-05 → 2026-12-12.
- Vuelos: ida 5 dic TFS 11:15 → STN 15:40; vuelta 12 dic STN 13:50 → TFS 18:20. Hotel: Westpoint Hotel, 168-172 Sussex Gardens, London W2 1TP.
- Presupuesto: 500 € (sin vuelos ni hotel).
- Todo el texto de la interfaz en español.
- Sin Kanagawa. Dirección visual: limpia y editorial, fondo claro + modo oscuro automático, un acento, jerarquía por tipografía y espacio, sin tarjetas anidadas ni emojis decorativos.

## Review Focus

1. **iPhone con la app vieja instalada en la pantalla de inicio**: tras publicar, al abrirla una o dos veces debe verse la app nueva con sus checks y gastos. → test e2e en Task 9 (WebKit: instalar versión vieja, marcar, publicar nueva, recargar dos veces, comprobar).
2. **Sin conexión** (metro): la app abre y navega entre pantallas; tiempo y cambio muestran el último valor guardado con su fecha. → test e2e offline en Task 9 + tests de fallback en Task 5.
3. **Datos heredados raros**: `tracker` con strings vacíos o `"12,5"` con coma, `expenses` vacío o JSON corrupto → no rompe, se trata como 0 / lista vacía. → tests en Task 3.
4. **Hora del móvil en Canarias vs Londres**: misma hora (WET/GMT), pero "Hoy" debe calcularse en `Europe/London`, también a las 00:30. → tests en Task 4.
5. **Importar un archivo de datos inválido o de otro viaje**: rechaza con mensaje, sin borrar nada. → test en Task 3.

---

## File Structure

```
app/
  package.json, vite.config.ts, tsconfig.json, index.html
  public/manifest.json, icon-*.png, favicon.ico        (copiados de la raíz)
  scripts/publish.mjs                                   build → raíz del repo
  src/main.tsx, App.tsx                                 shell + navegación
  src/styles/tokens.css, base.css                       sistema visual
  src/lib/trip.ts          datos del viaje (días, sitios, barrios, listas, etc.)
  src/lib/storage.ts       claves, lectura/escritura, export/import
  src/lib/expenses.ts      gastos, monedas, balance, tracker heredado
  src/lib/today.ts         estado antes/durante/después + día actual
  src/lib/live.ts          tiempo (Open-Meteo) y cambio (Frankfurter) con caché
  src/lib/useChecks.ts     hook React sobre storage
  src/screens/Hoy.tsx, Itinerario.tsx, Lista.tsx, Gastos.tsx, Mas.tsx
  src/components/…         (lo que necesiten las pantallas)
  src/**/*.test.ts(x)      junto a cada módulo
  e2e/offline.spec.ts      Playwright WebKit
```

---

### Task 1: Esqueleto Vite + PWA + publicación

**Files:**
- Create: `app/package.json`, `app/vite.config.ts`, `app/tsconfig.json`, `app/index.html`, `app/src/main.tsx`, `app/src/App.tsx`, `app/public/*` (copiar `manifest.json`, iconos y `favicon.ico` de la raíz), `app/scripts/publish.mjs`, `app/scripts/publish.test.mjs`
- Modify: `.gitignore` (añadir `app/node_modules`, `app/dist`)

**Interfaces:**
- Produces: `npm run build` → `app/dist/`; `npm run publish:site` → borra en la raíz `assets/`, `index.html`, `service-worker.js`, `workbox-*.js` y copia ahí el contenido de `app/dist/`. No toca `docs/`, `app/`, `.git`, ni los `viaje-*.html/.ics`.

- [ ] **Step 1:** `npm create vite@latest app -- --template react-ts`, añadir `vite-plugin-pwa`, `vitest`, `@testing-library/react`, `jsdom`, `@playwright/test`.
- [ ] **Step 2:** `vite.config.ts`: `base: './'`; `VitePWA({ registerType: 'autoUpdate', filename: 'service-worker.js', manifest: false, workbox: { globPatterns: ['**/*.{js,css,html,png,ico,json,woff2}'], skipWaiting: true, clientsClaim: true, cleanupOutdatedCaches: true } })`. `index.html` enlaza `manifest.json`, `apple-touch-icon` `icon-180.png`, meta `apple-mobile-web-app-capable`.
- [ ] **Step 3: test que falla** `publish.test.mjs` (node:test): en un directorio temporal con `index.html`, `assets/old.js`, `docs/x.md`, `viaje-londres-2026-12-05.html` y un `dist/` falso → tras `publish(dist, root)`: `assets/old.js` no existe, `docs/x.md` y el `viaje-*.html` siguen, `index.html` es el de `dist`.
- [ ] **Step 4:** Implementar `export async function publish(distDir: string, rootDir: string): Promise<void>` en `publish.mjs`.
- [ ] **Step 5:** `node --test scripts/` → PASS; `npm run build` → existe `dist/service-worker.js` y `dist/index.html`.
- [ ] **Step 6:** Commit `chore: esqueleto Vite + PWA de la app de Londres`.

### Task 2: Datos del viaje

**Files:**
- Create: `app/src/lib/trip.ts`, `app/src/lib/trip.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type Site = { id: `s${string}`; name: string; note?: string; lat: number; lng: number; optional?: boolean; hours?: string }
  type Slot = { when: 'mañana'|'comida'|'tarde'|'noche'|'llegada'|'salida'; text: string; siteIds?: Site['id'][]; place?: { name: string; lat: number; lng: number } }
  type Day = { date: string /* YYYY-MM-DD */; title: string; zone: string; slots: Slot[]; tip?: string; warning?: string }
  export const TRIP: { key: string; start: string; end: string; hotel: {...}; flights: {...}; budgetEur: 500 }
  export const SITES: Site[]; export const DAYS: Day[]
  export const BARRIOS, REQUISITOS, APPS, CHECKLIST /* ids c1–c15 */, EQUIPAJE /* ids e1–e21 */, PRESUPUESTO, EMERGENCIAS, TRAYECTOS
  export function mapsUrl(lat: number, lng: number): string
  ```

- [ ] **Step 1: test que falla** `trip.test.ts`:
  - `SITES.length === 30` y los ids son exactamente `s01`…`s30`, nombres en el orden de la tabla del spec.
  - Cada `siteId` usado en `DAYS` existe; cada sitio no opcional aparece en algún día (s28 Kyoto Garden puede ser opcional).
  - `DAYS.map(d => d.date)` = `2026-12-05` … `2026-12-12` (8 días); el día `2026-12-09` es Oxford.
  - `CHECKLIST` ids = `c1`…`c15` y `EQUIPAJE` ids = `e1`…`e21`, con los textos de la app actual (`index.html` raíz) salvo los que el plan nuevo cambie (Sky Garden → "Reservar Sky Garden o Horizon 22").
  - `BARRIOS` incluye "Bayswater / Paddington" marcado `nuestro: true`.
  - `mapsUrl(51.5, -0.12)` = `https://www.google.com/maps/search/?api=1&query=51.5,-0.12`.
- [ ] **Step 2:** `npx vitest run src/lib/trip.test.ts` → FAIL.
- [ ] **Step 3:** Rellenar `trip.ts`. Reparto de días = el bloque del spec. Investigar y verificar en la web al rellenar: coordenadas de cada sitio, local de Hare & Tortoise más cercano (Kensington o Blackfriars), horarios (Portobello jueves solo mañana, Borough Market domingo, Mercato Mayfair, House of MinaLima), tren a Oxford desde Paddington, trayecto Paddington → Liverpool St (Elizabeth line) → Stansted Express y llegada STN → hotel. Textos de requisitos, apps, presupuesto y emergencias: los de la app actual, actualizados (quitar "faltan meses").
- [ ] **Step 4:** test → PASS.
- [ ] **Step 5:** Commit `feat: datos del itinerario definitivo de Londres`.

### Task 3: Almacenamiento, migración y export/import

**Files:**
- Create: `app/src/lib/storage.ts`, `app/src/lib/storage.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export function getCheck(id: string): boolean
  export function setCheck(id: string, value: boolean): void            // escribe '1'/'0'
  export function readJson<T>(suffix: string, fallback: T): T            // JSON corrupto → fallback
  export function writeJson(suffix: string, value: unknown): void
  export function exportData(): string                                   // JSON {trip:'viaje-londres-2026-12-05', version:1, data:{[clave]:valor}}
  export function importData(text: string): { ok: true; count: number } | { ok: false; error: string }
  ```

- [ ] **Step 1: tests que fallan:** con `localStorage` precargado con `viaje-londres-2026-12-05-c3='1'` → `getCheck('c3') === true`; `setCheck('s05', true)` escribe `'1'`; `readJson('-expenses', [])` con `'{roto'` → `[]`; `exportData()` incluye solo claves con el prefijo; `importData(exportData())` en un storage vacío recupera todo; `importData('hola')` y `importData('{"trip":"otro-viaje",...}')` → `{ok:false}` y el storage no cambia.
- [ ] **Step 2:** FAIL → **Step 3:** implementar → **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: almacenamiento compatible con la app anterior y export/import`.

### Task 4: Gastos y "Hoy"

**Files:**
- Create: `app/src/lib/expenses.ts`, `app/src/lib/expenses.test.ts`, `app/src/lib/today.ts`, `app/src/lib/today.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type Currency = 'GBP' | 'EUR'
  type Expense = { desc: string; amount: number; currency: Currency; rate: number /* EUR por 1 GBP */; payer: 'Persona 1'|'Persona 2'; date?: string }
  export function normalizeExpenses(raw: unknown): Expense[]   // heredado {desc,amount,payer} → currency 'EUR', rate 1
  export function toEur(e: Expense): number
  export function balance(list: Expense[]): { totalEur: number; p1: number; p2: number; owes: null | { from: 'Persona 1'|'Persona 2'; to: 'Persona 1'|'Persona 2'; eur: number } }
  type TrackerRow = { dia: string; aloj: string; comida: string; transp: string; activ: string; otros: string }
  export function trackerTotalEur(rows: TrackerRow[]): number        // acepta '12,5' y '' 
  export function parseAmount(s: string): number

  type TodayState = { phase: 'antes'; daysLeft: number } | { phase: 'durante'; dayIndex: number } | { phase: 'despues' }
  export function todayState(now: Date): TodayState                   // calculado en Europe/London
  ```
- Nombres visibles de las personas: `readJson('-names', ['Persona 1','Persona 2'])`; los datos siguen guardando `'Persona 1'|'Persona 2'`.

- [ ] **Step 1: tests que fallan:**
  - `normalizeExpenses([{desc:'cena',amount:30,payer:'Persona 1'}])[0]` → `currency:'EUR', rate:1`.
  - `balance` con P1 30 € y P2 10 € → `owes {from:'Persona 2', to:'Persona 1', eur:10}`; lista vacía → `owes null, totalEur 0`.
  - `toEur({amount:10,currency:'GBP',rate:1.16,...})` = `11.6`.
  - `trackerTotalEur([{dia:'1',aloj:'',comida:'12,5',transp:'8',activ:'x',otros:''}])` = `20.5`.
  - `todayState(new Date('2026-12-01T12:00:00Z'))` → `{phase:'antes', daysLeft:4}`; `'2026-12-05T00:30:00Z'` → `{phase:'durante', dayIndex:0}`; `'2026-12-11T23:59:00Z'` → `dayIndex 6`; `'2026-12-13T09:00:00Z'` → `despues`.
- [ ] **Step 2:** FAIL → **Step 3:** implementar (`Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London'})` para la fecha local) → **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: lógica de gastos en £/€ y de la pantalla Hoy`.

### Task 5: Tiempo y cambio en vivo con caché

**Files:**
- Create: `app/src/lib/live.ts`, `app/src/lib/live.test.ts`, `app/src/lib/live.seed.ts` (valores obtenidos al construir)

**Interfaces:**
- Produces:
  ```ts
  type DayWeather = { date: string; max: number; min: number; rainProb: number; code: number }
  type Cached<T> = { value: T; fetchedAt: string; source: 'red'|'caché'|'build' }
  export async function getWeather(fetchFn?: typeof fetch): Promise<Cached<DayWeather[]>>
  export async function getRate(fetchFn?: typeof fetch): Promise<Cached<number>>   // EUR por 1 GBP
  ```
- Open-Meteo: `https://api.open-meteo.com/v1/forecast?latitude=51.515&longitude=-0.172&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=Europe%2FLondon&start_date=2026-12-05&end_date=2026-12-12`. Frankfurter: `https://api.frankfurter.app/latest?from=GBP&to=EUR`. Caché en `readJson('-live-weather')` / `-live-rate`.

- [ ] **Step 1: tests que fallan:** fetch simulado OK → `source:'red'` y se guarda en caché; fetch que lanza con caché → `source:'caché'` con su `fetchedAt`; fetch que lanza sin caché → `source:'build'` con el valor de `live.seed.ts`; timeout de 5 s cuenta como fallo.
- [ ] **Step 2:** FAIL → **Step 3:** implementar; rellenar `live.seed.ts` con una llamada real hoy → **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: previsión y cambio en vivo con respaldo sin conexión`.

### Task 6: Sistema visual y estructura de navegación

**Files:**
- Create: `app/src/styles/tokens.css`, `app/src/styles/base.css`, `app/src/components/TabBar.tsx`, `app/src/App.test.tsx`
- Modify: `app/src/App.tsx`, `app/src/main.tsx`

**Interfaces:**
- Produces: `type Tab = 'hoy'|'itinerario'|'lista'|'gastos'|'mas'`; navegación por hash (`#/hoy`, …; por defecto `hoy`); `<TabBar active onChange />` fija abajo con `env(safe-area-inset-bottom)`.

- [ ] **Step 1:** Cargar las skills de diseño (`design-taste-frontend` modo app, y `impeccable`) y fijar en `tokens.css`: paleta clara y oscura (`prefers-color-scheme`), un acento, 2 tipografías (archivos `woff2` locales en `public/fonts`, nada de Google Fonts en tiempo de ejecución para que funcione offline), escala tipográfica y espaciado. Decir en una línea la dirección elegida en el commit.
- [ ] **Step 2: test que falla** `App.test.tsx`: renderiza en `#/` → pestaña "Hoy" activa; clic en "Lista" → hash `#/lista` y pantalla Lista visible.
- [ ] **Step 3:** Implementar shell + TabBar con pantallas vacías → **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: sistema visual y navegación`.

### Task 7: Pantallas Hoy, Itinerario y Lista

**Files:**
- Create: `app/src/lib/useChecks.ts`, `app/src/screens/Hoy.tsx`, `Itinerario.tsx`, `Lista.tsx`, `app/src/screens/screens.test.tsx`

**Interfaces:**
- Consumes: `TRIP`, `DAYS`, `SITES`, `mapsUrl` (Task 2); `getCheck/setCheck` (Task 3); `todayState` (Task 4); `getWeather` (Task 5).
- Produces: `useCheck(id: string): [boolean, (v: boolean) => void]` sincronizado entre pantallas (evento `storage` + evento propio).

- [ ] **Step 1: tests que fallan:**
  - Hoy con `now = 2026-12-01` → muestra "Faltan 4 días" y pendientes (ETA, Sky Garden); con `now = 2026-12-08T10:00Z` → título del martes (Kensington).
  - Marcar "Tower Bridge" en Itinerario → en Lista aparece marcado y el contador pasa a `1/30`.
  - Cada sitio tiene un enlace con `href` de `mapsUrl`.
  - El tiempo muestra "sin conexión · actualizado <fecha>" cuando `source !== 'red'`.
- [ ] **Step 2:** FAIL → **Step 3:** implementar. Hoy: plan del día por franjas, tiempo del día, "siguiente" según la hora. Itinerario: días plegables, el de hoy abierto. Lista: 30 sitios con check, agrupables por día → **Step 4:** PASS.
- [ ] **Step 5:** Capturas a 375×812 (claro y oscuro) con el navegador del panel; revisarlas con los criterios de la skill de diseño y corregir.
- [ ] **Step 6:** Commit `feat: pantallas Hoy, Itinerario y Lista`.

### Task 8: Pantallas Gastos y Más

**Files:**
- Create: `app/src/screens/Gastos.tsx`, `app/src/screens/Mas.tsx`, `app/src/screens/gastos-mas.test.tsx`

**Interfaces:**
- Consumes: Task 3 (`readJson/writeJson/exportData/importData`, `getCheck/setCheck`), Task 4 (gastos), Task 5 (`getRate`), Task 2 (contenidos).

- [ ] **Step 1: tests que fallan:**
  - Con `-expenses` heredado (P1 30 €) → se lista "30,00 €" y el balance "Persona 2 debe 15,00 € a Persona 1".
  - Añadir gasto de 10 £ con cambio 1,16 → se guarda `{currency:'GBP', rate:1.16}` y el total pasa a 41,60 €.
  - Cambiar nombres a "Romén" y "X" → el balance usa esos nombres; el dato guardado sigue siendo `'Persona 1'`.
  - Tracker heredado se muestra y su total cuenta en "llevamos X de 500 €".
  - Más: secciones Barrios (con "Bayswater / Paddington" destacado), Requisitos, Apps, Checklist (c1–c15 con estado heredado), Equipaje (e1–e21), Presupuesto, Trayectos, Emergencias, Datos (Exportar / Importar).
  - Importar texto inválido → mensaje de error visible y los datos siguen.
- [ ] **Step 2:** FAIL → **Step 3:** implementar → **Step 4:** PASS.
- [ ] **Step 5:** Capturas 375×812 claro/oscuro, revisar y corregir.
- [ ] **Step 6:** Commit `feat: pantallas Gastos y Más`.

### Task 9: Prueba sin conexión, relevo del service worker y publicación

**Files:**
- Create: `app/e2e/offline.spec.ts`, `app/playwright.config.ts`
- Modify: raíz del repo vía `npm run publish:site`

- [ ] **Step 1: test e2e (WebKit)** sirviendo una copia de la raíz **actual** (`git show HEAD:index.html` etc.) en un servidor local:
  1. Abrir la app vieja, esperar a su SW, marcar `c2` y añadir un gasto.
  2. Sustituir los archivos servidos por `app/dist` publicado, recargar dos veces.
  3. Esperar: se ve la app nueva, `c2` sigue marcado en Más → Checklist, el gasto aparece en Gastos.
  4. `context.setOffline(true)`, recargar → la app abre; navegar a las 5 pestañas sin errores en consola.
- [ ] **Step 2:** `npx playwright test` → PASS (si falla el paso 3, revisar nombre/alcance del SW antes que nada).
- [ ] **Step 3:** `npm run build && npm run publish:site`; abrir la raíz servida en local y dar una última pasada visual.
- [ ] **Step 4:** Commit `feat: nueva app del viaje a Londres` con raíz publicada + `app/` + `docs/`.
- [ ] **Step 5:** **Pedir permiso a Romén antes de `git push`** (publica en GitHub Pages). Tras el push, comprobar `https://romencito44.github.io/viaje-londres/` en el navegador.
