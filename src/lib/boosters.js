// Simulador de boosters: sorteio, chances e a coleção virtual. Não lê nem grava nada dos decks.
import { json } from './cartas.js';

let pIndice; const pSets = new Map();
export const indice = () => (pIndice ||= json('boosters/indice.json').catch((e) => { pIndice = null; throw e; }));
export const colecao = (s) => { if (!pSets.has(s)) pSets.set(s, json(`boosters/${s}.json`).catch((e) => { pSets.delete(s); throw e; })); return pSets.get(s); };

export const RARO = ['Comum', 'Incomum', 'Rara', 'Mítica', 'Especial'], TRATO = { b: 'Sem borda', s: 'Showcase', e: 'Arte estendida', r: 'Moldura antiga', f: 'Arte inteira', n: 'Numerada' };
export const daLista = ([i, v, n, r, s, u, a, t, b]) => ({ i, v, n, r, s, u, a, t, b });
const peso = (f, k) => f.p ? f.p[k] : 1, brilha = (f, k) => Array.isArray(f.e) ? f.e[k] : f.e || 0;
const sorteia = (ps, total, rnd) => { let x = rnd() * total; for (let i = 0; i < ps.length; i++) { x -= ps[i]; if (x < 0) return i; } return ps.length - 1; };

// uma folha dá n cartas, sem repetir o nome; as fixas (Jumpstart) dão todas, na quantidade marcada
function daFolha(S, f, n, rnd) {
  if (f.x) return f.c.flatMap((c, k) => Array.from({ length: peso(f, k) }, () => [c, brilha(f, k)]));
  const ps = f.c.map((_, k) => peso(f, k)), sai = []; let total = ps.reduce((a, b) => a + b, 0);
  for (let i = 0; i < n && total > 0; i++) { const k = sorteia(ps, total, rnd), c = f.c[k]; sai.push([c, brilha(f, k)]); if (!f.r) { const nm = S.c[c][2]; f.c.forEach((d, j) => { if (ps[j] && S.c[d][2] === nm) ps[j] = 0; }); total = ps.reduce((a, b) => a + b, 0); } }
  return sai;
}
// valor só para a ordem de aparecer: a melhor fica por último
export const forca = (c) => (c.r === 4 ? 2.5 : c.r) * 4 + (c.t ? 2 : 0) + (c.t === 'n' ? 20 : 0) + (c.f ? 1 : 0);
export function abre(S, b, rnd = Math.random) {
  const v = S.b[b].v, i = sorteia(v.map((x) => x[0]), v.reduce((t, x) => t + x[0], 0), rnd);
  return v[i][1].flatMap(([f, n]) => daFolha(S, S.f[f], n, rnd)).map(([c, f]) => ({ ...daLista(S.c[c]), f })).sort((x, y) => forca(x) - forca(y));
}
// média por booster e chance de vir pelo menos uma
export function chances(S, b) {
  const v = S.b[b].v, T = v.reduce((t, x) => t + x[0], 0), casos = [...RARO.map((n, r) => [n, (c) => c[3] === r]), ['Foil', (c, f) => f > 0], ['Arte diferente', (c) => !!c[7]]];
  const pf = new Map(), parte = (f, q) => { const k = f + '/' + casos.indexOf(q); if (!pf.has(k)) { const F = S.f[f]; let a = 0, t = 0; F.c.forEach((c, i) => { const p = peso(F, i); t += p; if (q[1](S.c[c], brilha(F, i))) a += p; }); pf.set(k, [a / t, a]); } return pf.get(k); };
  return casos.map((q) => { let media = 0, nada = 0; v.forEach(([w, l]) => { let z = 1; l.forEach(([f, n]) => { const [p, a] = parte(f, q); if (S.f[f].x) { media += w / T * a; if (a) z = 0; } else { media += w / T * n * p; z *= (1 - p) ** n; } }); nada += w / T * z; }); return { nome: q[0], media, um: 1 - nada }; }).filter((x) => x.media > 0);
}
export const emTexto = (p) => p >= .995 ? 'sempre' : p >= .1 ? Math.round(p * 100) + '%' : '1 a cada ' + Math.round(1 / p).toLocaleString('pt-BR');

// ---- a coleção virtual fica num banco separado do navegador, longe dos decks e da planilha
const abreBanco = () => new Promise((ok, erro) => { const q = indexedDB.open('decks-boosters', 1); q.onupgradeneeded = () => { q.result.createObjectStore('cartas'); q.result.createObjectStore('conta'); }; q.onsuccess = () => ok(q.result); q.onerror = () => erro(q.error); });
let pBanco; const banco = () => (pBanco ||= abreBanco());
const tudo = (d, n) => new Promise((ok, erro) => { const s = d.transaction(n).objectStore(n), k = s.getAllKeys(), v = s.getAll(); v.onsuccess = () => ok(k.result.map((x, i) => [x, v.result[i]])); v.onerror = () => erro(v.error); });
export const chaveDe = (c) => c.i + (c.f ? '*' : '');
export async function lerVirtual() { try { const d = await banco(); return { cartas: new Map(await tudo(d, 'cartas')), conta: Object.fromEntries(await tudo(d, 'conta')), ok: true }; } catch { return { cartas: new Map(), conta: {}, ok: false }; } }
// põe as cartas na coleção que está na memória e devolve só o que mudou, para gravar
export function guarda(V, b, pacotes, agora = Date.now()) {
  const cartas = new Map(V.cartas), conta = { ...V.conta, [b]: (V.conta[b] || 0) + pacotes.length }, muda = new Map();
  pacotes.flat().forEach((c, n) => { const k = chaveDe(c), ja = cartas.get(k), x = ja ? { ...ja, q: ja.q + 1, em: agora + n } : { ...c, nova: undefined, q: 1, em: agora + n }; cartas.set(k, x); muda.set(k, x); });
  return [{ ...V, cartas, conta }, muda];
}
export async function gravaVirtual(b, n, muda) { const d = await banco(), t = d.transaction(['cartas', 'conta'], 'readwrite'), s = t.objectStore('cartas'); muda.forEach((x, k) => s.put(x, k)); t.objectStore('conta').put(n, b); return new Promise((ok, erro) => { t.oncomplete = ok; t.onerror = t.onabort = () => erro(t.error); }); }
export async function zeraVirtual() { const d = await banco(), t = d.transaction(['cartas', 'conta'], 'readwrite'); t.objectStore('cartas').clear(); t.objectStore('conta').clear(); return new Promise((ok, erro) => { t.oncomplete = ok; t.onerror = () => erro(t.error); }); }
