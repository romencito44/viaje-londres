// Los iconos están versionados en la raíz del repo; se copian a public/ antes de compilar.
import { existsSync, copyFileSync } from 'node:fs';
for (const f of ['icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png', 'favicon.ico']) {
  if (!existsSync(`public/${f}`)) copyFileSync(`../${f}`, `public/${f}`);
}
