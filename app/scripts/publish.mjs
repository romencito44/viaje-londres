// Copia el build (app/dist) a la raíz del repo, que es lo que sirve GitHub Pages.
import { rm, cp, readdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const MANAGED = (name) =>
  name === 'assets' || name === 'fonts' || name === 'index.html' || name === 'service-worker.js' ||
  name === 'manifest.json' || name === 'favicon.ico' || /^icon-.*\.png$/.test(name) || /^workbox-.*\.js$/.test(name);

export async function publish(distDir, rootDir) {
  for (const name of await readdir(rootDir)) {
    if (MANAGED(name)) await rm(join(rootDir, name), { recursive: true, force: true });
  }
  for (const name of await readdir(distDir)) {
    await cp(join(distDir, name), join(rootDir, name), { recursive: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const here = dirname(fileURLToPath(import.meta.url));
  await publish(resolve(here, '../dist'), resolve(here, '../..'));
  console.log('Publicado en la raíz del repo.');
}
