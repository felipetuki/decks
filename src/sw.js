// Deixa o site abrir sem internet: guarda o site, as cartas e as imagens que você já viu.
const VERSAO = '__VERSAO__', SITE = 'site-' + VERSAO, DADOS = 'dados', IMG = 'imagens', LIMITE = 1500, ARQUIVOS = __ARQUIVOS__;
self.addEventListener('install', (e) => e.waitUntil(caches.open(SITE).then((c) => c.addAll(ARQUIVOS.map((x) => new Request(x, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('site-') && k !== SITE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

const daRede = (req, ms) => new Promise((ok, erro) => { const t = setTimeout(() => erro(new Error('demorou')), ms); fetch(req).then((r) => { clearTimeout(t); ok(r); }, (e) => { clearTimeout(t); erro(e); }); });
async function redePrimeiro(req, cache, chave = req) { const c = await caches.open(cache); try { const r = await daRede(req, 6000); if (r.ok) await c.put(chave, r.clone()); return r; } catch (e) { const g = await c.match(chave); if (g) return g; throw e; } }
// cada versão tem a data no endereço; quando chega uma nova, a antiga do mesmo arquivo sai
async function dados(req) { const c = await caches.open(DADOS), g = await c.match(req); if (g) return g; const r = await fetch(req); if (r.ok) { const u = new URL(req.url), copia = r.clone(); await c.put(req, copia).catch(() => {}); const l = await c.keys(); await Promise.all(l.filter((k) => { const x = new URL(k.url); return x.pathname === u.pathname && x.search !== u.search; }).map((k) => c.delete(k))); } return r; }
let soma = 0;
async function imagem(req) {
  const c = await caches.open(IMG), g = await c.match(req.url); if (g) return g;
  let r; try { r = await fetch(req.url, { mode: 'cors', credentials: 'omit' }); } catch { return fetch(req); }
  if (r.ok) { await c.put(req.url, r.clone()).catch(() => {}); if (++soma % 60 === 0) { const l = await c.keys(); await Promise.all(l.slice(0, Math.max(0, l.length - LIMITE)).map((k) => c.delete(k))); } } return r;
}
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return;
  // as imagens do simulador de boosters não ocupam o lugar das dos seus decks
  if (u.hash === '#b') return;
  if (/^(cards|svgs)\.scryfall\.io$/.test(u.hostname)) { if (!u.pathname.startsWith('/png/')) e.respondWith(imagem(q)); return; }
  if (u.origin !== location.origin) return; const base = new URL('./', location.href).pathname; if (!u.pathname.startsWith(base)) return;
  if (q.mode === 'navigate') e.respondWith(redePrimeiro(q, SITE, new URL('./', location.href).href));
  else if (u.pathname.endsWith('/dados/info.json')) e.respondWith(redePrimeiro(q, DADOS, u.origin + u.pathname));
  else if (u.pathname.includes('/dados/')) e.respondWith(dados(q));
  else e.respondWith(caches.match(q, { ignoreVary: true }).then((r) => r || fetch(q)));
});
