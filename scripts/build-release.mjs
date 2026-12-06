import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const out = new URL('../dist/', import.meta.url);
const manifest = {
  id: './', name: 'ROS Academy Robotics Lab', short_name: 'ROS Academy',
  description: 'Browser-based robotics coursework and simulation.',
  start_url: './', scope: './', display: 'standalone',
  background_color: '#edf5ff', theme_color: '#07111f',
  icons: [192, 512].map(size => ({ src: `app-${size}.svg`, sizes: `${size}x${size}`, type: 'image/svg+xml', purpose: 'any' })),
};
await writeFile(new URL('manifest.webmanifest', out), JSON.stringify(manifest, null, 2));
for (const size of [192, 512]) {
  await writeFile(new URL(`app-${size}.svg`, out), `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 192 192"><rect width="192" height="192" rx="32" fill="#0c2340"/><path d="M96 52v21M68 137h56" stroke="#73e5f5" stroke-width="8" stroke-linecap="round"/><circle cx="96" cy="49" r="7" fill="#73e5f5"/><rect x="50" y="72" width="92" height="56" rx="16" fill="#15bbce"/><circle cx="77" cy="99" r="8" fill="#0c2340"/><circle cx="115" cy="99" r="8" fill="#0c2340"/></svg>`);
}

const essential = (await readdir(out, { recursive: true }))
  .filter(path => /^(?:index\.html|manifest\.webmanifest|app-(?:192|512)\.svg|assets\/[^/]+\.(?:js|css|woff2)|models\/amr\/[^/]+\.(?:webp|glb))$/.test(path)).sort();
const hash = createHash('sha256');
const entries = new Map();
for (const path of essential) {
  const bytes = await readFile(new URL(path, out));
  hash.update(path).update('\0').update(bytes);
  entries.set(path, bytes);
}
const template = await readFile(new URL('./offline-worker.js', import.meta.url), 'utf8');
const version = hash.update(template).digest('hex').slice(0, 20);
const index = entries.get('index.html').toString();
const initial = [...index.matchAll(/(?:src|href)="\/ros-academy\/(assets\/[^"]+\.(?:js|css))"/g)].map(match => match[1]);
const initialGzip = [...new Set(initial)].reduce((sum, file) => sum + gzipSync(entries.get(file)).length, 0);
const budget = 165 * 1024;
if (!initial.some(file => file.endsWith('.js')) || initialGzip > budget) {
  throw new Error(`Initial JS + CSS gzip budget exceeded or no entry found: ${initialGzip}/${budget} bytes.`);
}
hashingCheck();
await writeFile(new URL('sw.js', out), template.replace('__RELEASE__', JSON.stringify(version)).replace('__PRECACHE__', JSON.stringify(essential)));
await writeFile(new URL('release.json', out), JSON.stringify({ version, initialGzip, budget, offlineFiles: essential.length, offlineBytes: [...entries.values()].reduce((sum, file) => sum + file.length, 0) }, null, 2));
console.log(`Release ${version}: ${initialGzip}/${budget} gzip bytes at startup; ${essential.length} offline files`);

function hashingCheck() {
  for (const path of ['index.html', 'models/amr/industrial-amr.glb', 'manifest.webmanifest']) {
    if (!entries.has(path)) throw new Error(`Required offline asset missing: ${path}`);
  }
}
