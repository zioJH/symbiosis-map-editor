import { createServer } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspectGlb } from '../js/asset-glb.js';
import { normalizeLayout } from '../js/map-layout.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const models = join(root, 'assets', 'models', 'props');
const catalogPath = join(models, 'catalog.json');
const layoutPath = join(root, 'assets', 'map-layout.json');
const backups = join(root, '.asset-editor-backups');
const host = '127.0.0.1';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml' };
const reply = (res, code, value) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(value));
};
const revision = bytes => createHash('sha256').update(bytes).digest('hex');
let writes = Promise.resolve();
function serial(action) {
  const next = writes.then(action);
  writes = next.catch(() => {});
  return next;
}
async function body(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > limit) throw new Error('파일이 용량 제한을 초과했습니다.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
async function saveJson(path, previous, data) {
  await mkdir(backups, { recursive: true });
  const id = randomUUID();
  const temp = join(dirname(path), '.' + id + '.tmp');
  await writeFile(join(backups, id + '-' + path.split(sep).at(-1)), previous);
  await writeFile(temp, JSON.stringify(data, null, 1) + '\n');
  await rename(temp, path);
}
async function saveAsset(query, bytes) {
  inspectGlb(bytes);
  const id = query.get('id');
  const name = query.get('name')?.trim();
  const category = query.get('category');
  const collider = query.get('collider');
  const mode = query.get('mode');
  const bounds = JSON.parse(query.get('bounds'));
  const tris = Number(query.get('tris'));
  if (!id || !/^[a-z][a-z0-9_]{0,63}$/.test(id) || !name || name.length > 80 ||
      !['building','furniture','nature','prop'].includes(category) ||
      !['none','trunk','solid'].includes(collider) || !['add','replace'].includes(mode) ||
      !Array.isArray(bounds) || bounds.length !== 6 || bounds.some(n => !Number.isFinite(n) || Math.abs(n) > 10000) ||
      !Number.isSafeInteger(tris) || tris < 1) throw new Error('에셋 정보가 올바르지 않습니다.');
  const min = bounds.slice(0, 3), max = bounds.slice(3);
  if (max.some((n, i) => n < min[i])) throw new Error('모델 크기를 확인해 주세요.');
  const previous = await readFile(catalogPath);
  if (query.get('revision') !== revision(previous)) throw new Error('목록이 변경되었습니다. 새로고침 후 다시 저장해 주세요.');
  const catalog = JSON.parse(previous);
  const index = catalog.assets.findIndex(asset => asset.id === id);
  if ((mode === 'replace') !== (index >= 0)) throw new Error('에셋 ID가 중복되거나 교체 대상이 없습니다.');
  const file = id + '-' + revision(bytes).slice(0, 20) + '.glb';
  const entry = { ...catalog.assets[index], id, name, category, collider, file, thumb: null,
    size: [max[0] - min[0], max[2] - min[2], max[1] - min[1]], bbox: { min, max }, tris, bytes: bytes.length };
  if (index < 0) catalog.assets.push(entry);
  else catalog.assets[index] = entry;
  try { await writeFile(join(models, file), bytes, { flag: 'wx' }); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
  await saveJson(catalogPath, previous, catalog);
  return entry;
}
const server = createServer(async (req, res) => {
  try {
    const origin = 'http://' + req.headers.host;
    if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin)) return reply(res, 403, { error: '로컬 주소로 열어 주세요.' });
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const url = new URL(req.url, origin);
    if (req.method === 'POST') {
      if (req.headers.origin !== origin) return reply(res, 403, { error: '편집기에서 요청해 주세요.' });
      if (url.pathname === '/__asset') {
        const bytes = await body(req, 32 * 1024 * 1024);
        return reply(res, 200, { ok: true, asset: await serial(() => saveAsset(url.searchParams, bytes)) });
      }
      if (url.pathname === '/__save-layout') {
        const data = JSON.parse(await body(req, 2 * 1024 * 1024));
        if (!Array.isArray(data?.props) || !data.places) throw new Error('맵 배치 형식이 올바르지 않습니다.');
        await serial(async () => saveJson(layoutPath, await readFile(layoutPath), normalizeLayout(data)));
        return reply(res, 200, { ok: true });
      }
      return reply(res, 404, { error: '편집 경로를 찾을 수 없습니다.' });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return reply(res, 405, {});
    if (url.pathname === '/__asset') {
      const bytes = await readFile(catalogPath);
      return reply(res, 200, { assets: JSON.parse(bytes).assets, revision: revision(bytes) });
    }
    const name = decodeURIComponent(url.pathname === '/' ? '/asset-editor.html' : url.pathname);
    const path = resolve(root, '.' + name);
    const type = types[extname(path)];
    if (!path.startsWith(resolve(root) + sep) || !type || name.split(/[\\/]/).some(part => part.startsWith('.'))) return reply(res, 404, {});
    const info = await stat(path);
    if (!info.isFile()) return reply(res, 404, {});
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': info.size });
    if (req.method === 'HEAD') return res.end();
    createReadStream(path).on('error', () => res.destroy()).pipe(res);
  } catch (error) {
    if (!res.headersSent) reply(res, error.code === 'ENOENT' ? 404 : 400, { error: error.message });
    else res.end();
  }
});
server.listen(Number(process.argv[2] ?? 8765), host, () => {
  console.log('에셋 편집기  http://' + host + ':' + server.address().port + '/');
});
