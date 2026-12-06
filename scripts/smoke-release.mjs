const base = new URL(process.argv[2] ?? 'https://yakhrevan.github.io/ros-academy/');
const expected = process.argv[3];
if (!['http:', 'https:'].includes(base.protocol) || base.pathname !== '/ros-academy/' ||
    base.search || base.hash || base.username || base.password) throw Error('Expected the ROS Academy base URL.');

async function checked(path, type) {
  const url = new URL(path, base);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) throw Error('Asset outside Academy base.');
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(12_000) });
  if (!response.ok || !type.test(response.headers.get('content-type') ?? '')) {
    throw Error(`${url.pathname}: unexpected response ${response.status} ${response.headers.get('content-type')}`);
  }
  return response;
}

async function smoke() {
  const release = await (await checked('release.json', /json/)).json();
  if (!/^[\da-f]{20}$/.test(release.version) || (expected && release.version !== expected) ||
    !Number.isInteger(release.initialGzip) || !Number.isInteger(release.budget) ||
    release.initialGzip > release.budget || release.offlineFiles < 8) throw Error('Release metadata does not match expected build.');
  const html = await (await checked('index.html', /text\/html/)).text();
  const asset = html.match(/src="\/ros-academy\/(assets\/[^"]+\.js)"/)?.[1];
  if (!asset) throw Error('No hashed app entry.');
  const [worker, manifest, model] = await Promise.all([
    checked('sw.js', /javascript/), checked('manifest.webmanifest', /json/), checked('models/amr/industrial-amr.glb', /gltf|octet-stream/)
  ]);
  if (!(await worker.text()).includes(release.version)) throw Error('Worker does not match release.');
  const m = await manifest.json();
  if (m.scope !== './' || m.start_url !== './' || m.icons.length < 2) throw Error('Manifest is not installable at the Academy base.');
  for (const icon of m.icons) await (await checked(icon.src, /image\/svg\+xml/)).arrayBuffer();
  const magic = new DataView(await model.arrayBuffer()).getUint32(0, true);
  if (magic !== 0x46546c67) throw Error('Invalid AMR GLB header.');
  await (await checked(asset, /javascript/)).arrayBuffer();
  console.log(`Release ${release.version} verified: shell, entry, worker, manifest, icons and AMR model.`);
}

for (let attempt = 1; ; attempt++) {
  try { await smoke(); break; }
  catch (error) {
    if (attempt === 4) throw error;
    await new Promise(resolve => setTimeout(resolve, 3500));
  }
}
