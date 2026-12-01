import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { publish } from './publish.mjs';

test('publish replaces site files in root and keeps unrelated files', async () => {
  const root = mkdtempSync(join(tmpdir(), 'pub-'));
  writeFileSync(join(root, 'index.html'), 'OLD');
  writeFileSync(join(root, 'service-worker.js'), 'OLDSW');
  mkdirSync(join(root, 'assets'));
  writeFileSync(join(root, 'assets', 'old.js'), 'x');
  mkdirSync(join(root, 'docs'));
  writeFileSync(join(root, 'docs', 'x.md'), 'doc');
  writeFileSync(join(root, 'viaje-londres-2026-12-05.html'), 'dossier');
  const dist = join(root, 'distfake');
  mkdirSync(join(dist, 'assets'), { recursive: true });
  writeFileSync(join(dist, 'index.html'), 'NEW');
  writeFileSync(join(dist, 'service-worker.js'), 'NEWSW');
  writeFileSync(join(dist, 'assets', 'new.js'), 'y');

  await publish(dist, root);

  assert.equal(existsSync(join(root, 'assets', 'old.js')), false);
  assert.equal(readFileSync(join(root, 'assets', 'new.js'), 'utf8'), 'y');
  assert.equal(readFileSync(join(root, 'index.html'), 'utf8'), 'NEW');
  assert.equal(readFileSync(join(root, 'service-worker.js'), 'utf8'), 'NEWSW');
  assert.equal(readFileSync(join(root, 'docs', 'x.md'), 'utf8'), 'doc');
  assert.equal(readFileSync(join(root, 'viaje-londres-2026-12-05.html'), 'utf8'), 'dossier');
});
