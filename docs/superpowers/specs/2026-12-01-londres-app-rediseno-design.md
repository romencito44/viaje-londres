# Rediseño de la app del viaje a Londres (5–12 dic 2026)

## Por qué

La app actual es el dossier que generó la skill `organizar-viaje` en junio: un HTML largo con datos de entonces (clima histórico, cambio de junio, itinerario genérico de 8 días). Romén ha actualizado sus skills de diseño y quiere una app **nueva, más limpia y elegante**, con el **itinerario definitivo** que ha preparado la pareja. La van a usar los dos **desde el móvil durante el viaje**, a menudo sin cobertura (metro).

## Objetivos

- Itinerario definitivo día a día con los 30 sitios de su lista, agrupados por zonas.
- Aspecto limpio y elegante, pensado para el móvil y para usar con una mano por la calle.
- Funciona **sin conexión** una vez abierta (PWA instalable).
- Se publica en la **misma URL** de GitHub Pages (`romencito44.github.io/viaje-londres`), así el acceso que ya tienen en el móvil sigue valiendo.
- Lista para el **sábado 5 de diciembre** por la mañana.

## No objetivos

- No es una plantilla reutilizable para otros viajes (Japón, crucero). Si sale reutilizable, mejor, pero no se diseña para eso.
- Sin servidor, sin cuentas, sin sincronización entre los dos móviles (cada móvil guarda lo suyo, como ahora).

## Anti-objetivos (sería un fracaso aunque funcione)

- Que no cargue en el metro sin cobertura.
- Que se pierdan los checks o gastos que ya hayan apuntado en la app actual.
- Que parezca una plantilla genérica hecha por IA (tarjetas dentro de tarjetas, emojis por todas partes, degradados).
- Que encontrar "qué toca ahora" cueste más de un toque.

## Restricciones

- **Vuelos:** ida sáb 5 dic, Tenerife Sur 11:15 → Stansted 15:40. Vuelta sáb 12 dic, Stansted 13:50 → Tenerife Sur 18:20.
- **Hotel:** Westpoint Hotel, 168-172 Sussex Gardens, London W2 1TP (a ~5 min a pie de Paddington).
- **Viajeros:** pareja. Presupuesto 500 € sin vuelos ni hotel (la app actual ya avisa de que lo realista son ~850-900 €).
- **Datos guardados que hay que conservar** (localStorage, mismo origen):
  - prefijo `viaje-londres-2026-12-05`
  - checks con valor `'1'`/`'0'`: `${prefijo}-c1` … `c15` (checklist pre-viaje) y `${prefijo}-e1` … `e21` (equipaje)
  - `${prefijo}-expenses` (gastos compartidos, JSON; el pagador se guarda como `"Persona 1"`/`"Persona 2"` y el balance nuevo debe seguir leyéndolo)
  - `${prefijo}-tracker` (gastos diarios, JSON)
  - La app nueva lee esas claves; los ítems de checklist/equipaje que sigan existiendo mantienen su id.
- **Publicación:** `gh` no tiene sesión iniciada, así que no se cambia la configuración de Pages. Pages sirve la raíz de la rama del repo como ahora: el código fuente va en `app/` y el build de Vite se escribe en la raíz del repo (`index.html` + `assets/`), sustituyendo al HTML actual. El push usa las credenciales de git que ya hay en el equipo.
- **Móviles: iPhone (los dos).** Se asume el peor caso: la app está instalada en la pantalla de inicio, cuyo almacenamiento en iOS es independiente del de Safari. Por tanto: el manifiesto nuevo conserva `start_url` y `scope` compatibles con el actual (misma ruta, mismo nombre de archivo de entrada), nunca se pide reinstalar, y se añade **exportar/importar datos** (archivo JSON o texto para copiar) en "Más" como red de seguridad. Probar el relevo del service worker en Safari iOS (o WebKit en Playwright como aproximación).
- **Service worker viejo:** el actual es cache-first con `skipWaiting`. El nuevo (mismo scope) lo sustituye; hay que comprobar que un móvil con la versión vieja acaba mostrando la nueva tras una o dos aperturas.

## Enfoques considerados

| Enfoque | A favor | En contra |
|---|---|---|
| A. HTML único como ahora | Sin compilación, cambio mínimo de despliegue | Código en un archivo enorme |
| **B. React + Vite + PWA (elegido)** | Componentes, mantenible, reutilizable para Japón/crucero; `vite-plugin-pwa` da el modo sin conexión | Hay que compilar; algo más de trabajo |
| C. Artefacto de Claude | Rapidísimo de publicar | No funciona sin conexión en el móvil — descartado |

**Elegido B** por Romén, con la condición de que funcione sin conexión.

## Lo que se decidió

- **Stack:** React + Vite + TypeScript, `vite-plugin-pwa` (Workbox, precache de todo el build). Sin backend.
- **Guía de barrios: se mantiene** (Romén lo pidió expresamente), actualizada para marcar Bayswater/Paddington como "vuestro barrio".
- **Itinerario** (propuesto y no corregido por Romén):

```
Sáb 5   Llegada 15:40 Stansted → hotel ~18:30 · luces de Regent St + Oxford St
Dom 6   Westminster: Big Ben (fuera), London Eye (fuera), tienda Shrek (County Hall), St James's Park, Borough Market
Lun 7   La City: St Paul's, Leadenhall Market, St Dunstan in the East, Sky Garden, Tower Bridge → Canary Wharf al anochecer
Mar 8   Kensington: Museo de Historia Natural, café del V&A, Harrods + escalera egipcia, Kyoto Garden (Holland Park) → Winter Wonderland de noche
Mié 9   Excursión a Oxford (tren desde Paddington, ~1 h)
Jue 10  Notting Hill temprano (Portobello abre solo por la mañana el jueves) → Camden
Vie 11  West End: Covent Garden, Cecil Court, House of MinaLima, Chinatown (Bunsik corn dog + Bun House bao de ternera), Lego Store + M&M's World, Forbidden Planet, Outernet, Italian Bear Chocolate, Mercato Mayfair · luces de noche
Sáb 12  Salir del hotel ~10:15 → Elizabeth line a Liverpool St → Stansted Express → vuelo 13:50
```

- **La lista de 30 sitios** (literal de Romén; los ids son fijos desde la primera publicación porque el check de cada sitio se comparte entre Itinerario y Lista y se guarda como `${prefijo}-s01` … `s30`):

| id | Sitio (nota del usuario) |
|---|---|
| s01 | London Eye (por fuera) |
| s02 | Big Ben (por fuera) |
| s03 | Tower Bridge |
| s04 | Camden Town |
| s05 | Covent Garden (luces de Navidad) |
| s06 | Regent Street (luces de Navidad) |
| s07 | Oxford Street |
| s08 | Chinatown (corn dog en Bunsik y bao de ternera en Bun House) |
| s09 | St Paul's Cathedral |
| s10 | St James's Park |
| s11 | Leadenhall Market (mercado victoriano, Harry Potter) |
| s12 | Cecil Court (callejón Diagon) |
| s13 | Outernet (museo moderno) |
| s14 | Winter Wonderland |
| s15 | Lego Store y M&M's World |
| s16 | Notting Hill (Portobello Road temprano) |
| s17 | Cafetería del Victoria and Albert Museum |
| s18 | Harrods |
| s19 | Museo de Historia Natural |
| s20 | Sky Garden |
| s21 | Canary Wharf |
| s22 | Tienda de Shrek |
| s23 | Borough Market |
| s24 | Mercato Mayfair |
| s25 | Forbidden Planet (tienda friki) |
| s26 | Harrods: escalera egipcia |
| s27 | House of MinaLima |
| s28 | Kyoto Garden, Holland Park (opcional) |
| s29 | St Dunstan in the East (iglesia convertida en jardín) |
| s30 | Italian Bear Chocolate, Soho (la tarta y el chocolate) |

  Fuera del contador de 30: Hare & Tortoise (para comer) y Oxford (día de excursión), que aparecen en el itinerario.
- **Moneda de los gastos (decisión del constructor):** cada gasto nuevo se apunta en £ por defecto (con opción €) y se guarda con importe, moneda y cambio del día; los totales y el "llevamos X de 500 €" se muestran en €. Los gastos antiguos se leen como €.
- **Hare & Tortoise:** se coloca en el día que tenga un local cerca (candidatos: Kensington el martes, Blackfriars el lunes; verificar direcciones).
- **Notas del usuario que se conservan:** Portobello temprano; Covent Garden y Regent St por las luces de Navidad; "Outermet" = Outernet; Kyoto Garden con interrogación (opcional).
- **Avisos que deben verse:** Sky Garden requiere reserva gratuita (probablemente agotada a estas alturas → alternativa Horizon 22). ETA y pasaporte obligatorios.

## Contenido y estructura

Navegación inferior fija con 4-5 destinos (dirección propuesta, el detalle es del constructor):

1. **Hoy** — se abre por defecto. Durante el viaje muestra el día en curso (fecha real del móvil, hora de Londres) con su plan por momentos del día, tiempo previsto y lo siguiente que toca. Antes del viaje muestra cuenta atrás + pendientes (ETA, Sky Garden, checklist). Después del viaje, el resumen.
2. **Itinerario** — los 8 días. Cada sitio con check de "visto", nota corta y enlace a Google Maps (coordenadas exactas).
3. **Lista** — los 30 sitios de su lista con su check (los mismos checks que en el itinerario: un solo estado por sitio), para ver de un vistazo cuántos llevan.
4. **Gastos** — gastos diarios + gastos compartidos (balance por persona) + cambio EUR→GBP.
5. **Más** — guía de barrios, requisitos de entrada, apps, checklist pre-viaje, equipaje, presupuesto, emergencias, trayectos aeropuerto↔hotel.

## Datos externos

- **Tiempo:** previsión real por día (Open-Meteo, sin clave). Se incrusta en el build y, si hay conexión, se refresca al abrir; sin conexión muestra la última guardada con su fecha.
- **Cambio EUR/GBP:** igual (p. ej. Frankfurter/ECB), con el valor del día del build como respaldo.
- **Sitios:** coordenadas y horarios verificados al construir (Shrek's Adventure gift shop en County Hall, Portobello jueves solo mañana, Borough Market domingo, etc.).

## Dirección visual

Tipo de producto: app de acompañamiento de viaje en el móvil, de consulta rápida en la calle con frío y prisa. Dirección: **limpia y editorial** — fondo claro con modo oscuro automático, una sola tipografía display con carácter para los títulos de día y una sans muy legible para el resto, un único acento, mucho aire, jerarquía por tipografía y espaciado en vez de cajas. Nada de Kanagawa. Se aplica con las skills de diseño actualizadas (design-taste-frontend / impeccable) y se revisa con capturas en móvil (375 px) antes de dar por bueno.

## Lo que queda al constructor

- Paleta exacta, tipografías y componentes.
- Reparto de cada día en mañana/comida/tarde/noche y horas orientativas.
- Biblioteca de rutas/estado (o ninguna).
- Cómo migrar los ítems de checklist/equipaje que cambien o desaparezcan.
- Iconos de la PWA (se pueden reutilizar los actuales o hacer nuevos acordes al diseño).
