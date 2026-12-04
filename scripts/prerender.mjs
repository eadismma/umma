import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = path.resolve('dist');
const { render, SITE_URL } = await import(pathToFileURL(path.resolve('dist-ssr/entry-server.js')).href);

// Leitura do catálogo publicado no Firestore (API REST, só leitura pública).
function decode(v) {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decode);
  if ('mapValue' in v) return fields(v.mapValue.fields || {});
  return null;
}
const fields = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, decode(v)]));

async function readSnapshot() {
  const cfg = JSON.parse(await fs.readFile('firebase-applet-config.json', 'utf8'));
  const base = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId || '(default)'}/documents`;
  const get = async (p) => {
    const res = await fetch(`${base}/${p}${p.includes('?') ? '&' : '?'}key=${cfg.apiKey}`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`${p}: HTTP ${res.status}`);
    return res.json();
  };
  const list = async (name) => {
    const out = [];
    let token = '';
    do {
      const page = await get(`${name}?pageSize=300${token ? `&pageToken=${token}` : ''}`);
      out.push(...(page.documents || []).map((d) => fields(d.fields || {})));
      token = page.nextPageToken || '';
    } while (token);
    return out;
  };
  const [courses, modules, lessons] = await Promise.all(['courses', 'modules', 'lessons'].map(list));
  if (!courses.length) return undefined;
  const settings = await get('settings/platform').then((d) => fields(d.fields || {})).catch(() => undefined);
  return { courses, modules, lessons, settings };
}

let snapshot;
try {
  snapshot = await readSnapshot();
  console.log(snapshot ? 'Catálogo lido do Firestore.' : 'Firestore vazio: uso o catálogo local.');
} catch (error) {
  console.warn(`AVISO: Firestore não lido (${error.message}). Uso o catálogo local.`);
}

const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
if (!template.includes('<!--seo-->') || !template.includes('<div id="app"></div>')) throw new Error('Modelo index.html sem marcadores');
const data = snapshot ? `<script>window.__CATALOG__=${JSON.stringify(snapshot).replace(/</g, '\\u003c')}</script>` : '';
const fill = (head, html) =>
  template.replace('<!--seo-->', () => head).replace('<div id="app"></div>', () => `<div id="app">${html}</div>${data}`);

async function write(url, file) {
  const page = await render(url, snapshot);
  const target = path.join(dist, file);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, fill(page.head, page.html));
  return page;
}

const { slugs } = await write('/', 'index.html');
const urls = ['/catalogo', '/termos', '/privacidade', '/verificar', ...slugs.map((s) => `/curso/${s}`)];
for (const url of urls) await write(url, `${url.slice(1)}.html`);
await write('/pagina-inexistente', '404.html');

// Casca vazia para as áreas privadas e rotas dinâmicas.
await fs.writeFile(path.join(dist, 'app.html'), fill('<title>Dondza Educacional</title>\n  <meta name="robots" content="noindex" data-seo>', ''));

const locs = ['/', ...urls].map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n');
await fs.writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs}\n</urlset>\n`);
console.log(`Geradas ${urls.length + 1} páginas públicas, 404 e sitemap.`);
await fs.rm('dist-ssr', { recursive: true, force: true });
