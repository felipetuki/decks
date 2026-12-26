// Baixa os dados do Scryfall e gera os arquivos enxutos que o site usa, em public/dados.
// Roda sozinho toda semana pelo GitHub. Para rodar no seu computador: npm run cartas
import { createGunzip } from 'node:zlib';
import { createReadStream, existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { Readable, PassThrough } from 'node:stream';

const SAIDA = new URL('../public/dados/', import.meta.url);
const CAB = { 'User-Agent': 'DecksMTG/1.0 (projeto pessoal)', Accept: '*/*' };
const LOCAL = process.env.DADOS_LOCAIS; // pasta com .jsonl, só para testes
const FORMATOS = ['commander', 'oathbreaker', 'brawl', 'standardbrawl', 'standard', 'pioneer', 'modern', 'legacy', 'vintage', 'pauper', 'duel', 'paupercommander', 'predh', 'premodern', 'historic', 'timeless'];
const LETRA = { legal: 'l', banned: 'b', restricted: 'r', not_legal: 'n' };
const RARIDADE = { common: 0, uncommon: 1, rare: 2, mythic: 3, special: 4, bonus: 4 };

async function pegar(url, tentativa = 1) {
  const r = await fetch(url, { headers: CAB }).catch((e) => ({ ok: false, status: e.message }));
  if (r.ok) return r;
  if (tentativa >= 4) throw new Error(`Falhou (${r.status}): ${url}`);
  await new Promise((ok) => setTimeout(ok, tentativa * 4000));
  return pegar(url, tentativa + 1);
}

// lê um arquivo .jsonl (compactado ou não) linha a linha, sem encher a memória
async function* linhas(lista, tipo) {
  let fonte;
  if (LOCAL) { const f = `${LOCAL}/${tipo}.jsonl`; fonte = createReadStream(existsSync(f) ? f : f + '.gz'); }
  else {
    const item = lista.find((x) => x.type === tipo);
    if (!item) throw new Error(`O Scryfall não oferece mais o arquivo ${tipo}`);
    const url = item.jsonl_download_uri || item.download_uri;
    console.log('Baixando', tipo, Math.round((item.compressed_size || item.size || 0) / 1e6) + ' MB');
    fonte = Readable.fromWeb((await pegar(url)).body);
  }
  const ini = await new Promise((ok, erro) => { fonte.once('error', erro); fonte.once('readable', () => { const b = fonte.read(); ok(b); }); });
  const saida = new PassThrough(), abre = createGunzip(); fonte.on('error', (e) => saida.destroy(e)); saida.on('error', (e) => abre.destroy(e));
  const gz = ini && ini[0] === 0x1f && ini[1] === 0x8b;
  saida.write(ini);
  fonte.pipe(saida);
  const texto = gz ? saida.pipe(abre) : saida;
  let falha; texto.on('error', (e) => { falha = e; });
  for await (const l of createInterface({ input: texto, crlfDelay: Infinity })) {
    const s = l.trim().replace(/,$/, '');
    if (s[0] === '{') yield s;
  }
  if (falha) throw falha;
}

const versao = (c) => { const u = (c.image_uris || c.card_faces?.[0]?.image_uris || {}).normal || ''; return Number(u.split('?')[1]) || 0; };
const campo = (c, k) => c[k] ?? (c.card_faces ? c.card_faces.map((f) => f[k]).filter((x) => x !== undefined && x !== '') : undefined);
const junta = (v, s) => Array.isArray(v) ? v.join(s) : v;

export function serve(c) {
  if (['art_series', 'vanguard', 'planar', 'scheme'].includes(c.layout)) return false;
  if (c.set_type === 'memorabilia' || !c.type_line || /^Card($| )/.test(c.type_line)) return false;
  // só as que existem de verdade em papel: carta exclusiva do Arena não vale nestes formatos
  return !c.games?.length || c.games.includes('paper') || c.legalities?.commander !== 'not_legal' || c.legalities?.vintage !== 'not_legal';
}

export function enxuga(c) {
  const f = c.card_faces, r = { o: c.oracle_id || f?.[0]?.oracle_id, i: c.id, v: versao(c), n: c.name, m: c.mana_cost ?? f?.[0]?.mana_cost ?? '', c: c.cmc ?? f?.[0]?.cmc ?? 0, t: c.type_line, x: c.oracle_text ?? junta(campo(c, 'oracle_text'), '\n//\n') ?? '' };
  const p = c.power ?? f?.[0]?.power, h = c.toughness ?? f?.[0]?.toughness, l = c.loyalty ?? f?.[0]?.loyalty, d = c.defense ?? f?.[0]?.defense;
  if (p !== undefined) { r.p = p; r.h = h; } if (l !== undefined) r.l = l; if (d !== undefined) r.d = d;
  const cor = c.colors ?? f?.[0]?.colors ?? []; if (cor.length) r.C = cor.join('');
  if (c.color_identity?.length) r.I = c.color_identity.join('');
  if (c.produced_mana?.length) r.P = c.produced_mana.join('');
  if (c.keywords?.length) r.k = c.keywords;
  r.r = RARIDADE[c.rarity] ?? 0; r.a = c.artist || junta(campo(c, 'artist'), ' e ') || ''; r.s = c.set; r.N = c.set_name; r.u = c.collector_number; r.D = c.released_at;
  r.L = FORMATOS.map((k) => LETRA[c.legalities?.[k]] || 'n').join('');
  if (c.edhrec_rank) r.e = c.edhrec_rank; if (c.game_changer) r.g = 1; if (c.reserved) r.w = 1;
  for (const [k, q] of [['usd', '$'], ['eur', '€'], ['tix', 'x$']]) if (c.prices?.[k]) r[q] = Number(c.prices[k]);
  if (f?.length > 1) { r.f = f.map((x) => ({ n: x.name, m: x.mana_cost || '', t: x.type_line || '', x: x.oracle_text || '', ...(x.power !== undefined ? { p: x.power, h: x.toughness } : {}), ...(x.loyalty !== undefined ? { l: x.loyalty } : {}) })); if (f[1].image_uris) r.b = 1; }
  if (/token|emblem/.test(c.layout) || /\bToken\b/.test(c.type_line) || c.set_type === 'token') r.K = 1;
  return r;
}

// função da carta no deck: primeiro as tags da comunidade, depois o texto
export function funcaoPorTexto(r) {
  const x = r.x.toLowerCase(), t = r.t;
  if (/\bLand\b/.test(t.split(' // ')[0])) return 'T';
  if (/destroy all|exile all|all creatures get -|each creature gets -|damage to each creature/.test(x)) return 'L';
  if (/search your library for [^.]*\b(land|plains|island|swamp|mountain|forest)\b/.test(x) || (/\{t\}[^.]*: add \{|add (one|two|three|x|\{)/.test(x))) return 'A';
  if (/(destroy|exile) target|target (creature|player)[^.]*gets? -\d|deals \d+ damage to (any target|target)|counter target|return target [^.]* to its owner/.test(x)) return 'R';
  if (/draw (a card|two|three|four|x|cards|that many)|look at the top [^.]*put (one|two|that card|them) [^.]*into your hand/.test(x)) return 'C';
  if (/\bCreature\b/.test(t)) return Number(r.p) >= 5 || r.c >= 6 ? 'F' : 'B';
  return 'S';
}

const pontoImg = { highres_scan: 3, lowres: 2 };

async function principal() {
  await mkdir(SAIDA, { recursive: true });
  const lista = LOCAL ? [] : (await (await pegar('https://api.scryfall.com/bulk-data')).json()).data;
  // cada coleção usa um símbolo, às vezes emprestado de outra (as fichas usam o da coleção principal)
  const sets = LOCAL ? JSON.parse(await readFile(`${LOCAL}/sets.json`)) : await (await pegar('https://api.scryfall.com/sets')).json();
  const colecoes = Object.fromEntries(sets.data.map((x) => [x.code, [x.icon_svg_uri?.match(/\/sets\/([^/]+)\.svg/)?.[1] || 'default', x.name]]));

  const cartas = [], porId = new Map(), fichasDe = [], querFicha = new Set();
  for await (const l of linhas(lista, 'oracle_cards')) {
    const c = JSON.parse(l); if (!serve(c)) continue; const r = enxuga(c); if (!r.o || porId.has(r.o)) continue;
    porId.set(r.o, cartas.length); cartas.push(r);
    const tk = r.K ? [] : (c.all_parts || []).filter((p) => p.component === 'token' || /^Emblem|\bToken\b/.test(p.type_line || '')).map((p) => p.id);
    fichasDe.push(tk); tk.forEach((x) => querFicha.add(x));
  }
  console.log(cartas.length, 'cartas');

  // português, ilustrações e fichas
  const pt = new Map(), arte = new Map(), ficha = new Map();
  for await (const l of linhas(lista, 'all_cards')) {
    const id = l.match(/"id":\s*"([^"]+)"/)?.[1], o = l.match(/"oracle_id":\s*"([^"]+)"/)?.[1]; if (!o) continue;
    const k = porId.get(o); if (k === undefined) continue;
    if (querFicha.has(id)) ficha.set(id, k);
    for (const m of l.matchAll(/"illustration_id":\s*"([^"]+)"/g)) if (!arte.has(m[1])) arte.set(m[1], k);
    if (!/"lang":\s*"pt"/.test(l)) continue;
    const c = JSON.parse(l); if (c.lang !== 'pt') continue;
    const f = c.card_faces, nome = c.printed_name || (f ? f.map((x) => x.printed_name || x.name).join(' // ') : ''), img = pontoImg[c.image_status] || 0;
    const texto = c.printed_text ?? junta(campo(c, 'printed_text'), '\n//\n') ?? '', tipo = c.printed_type_line ?? junta(campo(c, 'printed_type_line'), ' // ') ?? '';
    const nota = img * 1e9 + (texto ? 5e8 : 0) - (c.promo ? 1e8 : 0) + Date.parse(c.released_at) / 1e6;
    if (!nome && !texto) continue;
    const a = pt.get(k); if (!a || nota > a.nota) pt.set(k, { nota, d: [nome === c.name ? 0 : nome, tipo, texto, img ? c.id : 0, img ? versao(c) : 0, c.set, c.collector_number, RARIDADE[c.rarity] ?? 0, c.artist || junta(campo(c, 'artist'), ' e ') || ''] });
  }
  cartas.forEach((r, i) => { const t = [...new Set(fichasDe[i].map((x) => ficha.get(x)).filter((x) => x !== undefined))]; if (t.length) r.T = t; });

  // tags da comunidade
  const tags = async (tipo, chave) => {
    const out = [], ids = new Map();
    for await (const l of linhas(lista, tipo)) { const t = JSON.parse(l); ids.set(t.id, out.length); out.push([t.slug, t.label, t.aliases || [], t.child_ids || [], [...new Set((t.taggings || []).map((x) => chave(x)).filter((x) => x !== undefined))]]); }
    out.forEach((t) => { t[3] = t[3].map((x) => ids.get(x)).filter((x) => x !== undefined); });
    return out;
  };
  const tArte = await tags('art_tags', (x) => arte.get(x.illustration_id)), tFun = await tags('oracle_tags', (x) => porId.get(x.oracle_id));
  const desce = (lst, slugs) => { const s = new Set(), v = new Set(), anda = (i) => { if (v.has(i)) return; v.add(i); lst[i][4].forEach((x) => s.add(x)); lst[i][3].forEach(anda); }; lst.forEach((t, i) => { if (slugs.includes(t[0])) anda(i); }); return s; };
  const F = { L: desce(tFun, ['sweeper', 'board-wipe', 'mass-removal']), A: desce(tFun, ['ramp', 'mana-rock', 'mana-dork']), R: desce(tFun, ['removal', 'spot-removal', 'counterspell']), C: desce(tFun, ['draw', 'card-advantage', 'draw-engine']) };
  cartas.forEach((r, i) => { const x = funcaoPorTexto(r); r.R = x === 'T' ? 'T' : F.L.has(i) || x === 'L' ? 'L' : F.A.has(i) ? 'A' : F.R.has(i) ? 'R' : F.C.has(i) ? 'C' : x; if (x === 'T') return;
    // uma carta pode cumprir mais de uma função; limpeza de mesa não conta também como remoção de alvo
    const m = ['A', 'C', 'R', 'L'].filter((k) => (F[k].has(i) || r.R === k) && !(k === 'R' && r.R === 'L')).join(''); if (m && m !== r.R) r.M = m; });

  // esclarecimentos oficiais, em pedaços pequenos para abrir rápido no celular
  const regras = {}; let nr = 0;
  for await (const l of linhas(lista, 'rulings')) { const x = JSON.parse(l), k = porId.get(x.oracle_id); if (k === undefined || !x.comment) continue; const p = x.oracle_id.slice(0, 2); ((regras[p] ||= {})[x.oracle_id] ||= []).push([x.published_at || '', x.comment, x.source === 'wotc' ? 1 : 0]); cartas[k].q = (cartas[k].q || 0) + 1; nr++; }

  // subtipos em português, aprendidos das cartas que têm um subtipo só
  const voto = {}; pt.forEach(({ d }, k) => { const a = cartas[k].t.split(' // ')[0].split(' — ')[1], b = String(d[1]).split(' // ')[0].split(/ [—–-] /)[1]; if (a && b && !/\s/.test(a.trim())) { const v = (voto[a.trim()] ||= {}); v[b.trim()] = (v[b.trim()] || 0) + 1; } });
  const sub = Object.fromEntries(Object.entries(voto).map(([a, v]) => [a, Object.entries(v).sort((x, y) => y[1] - x[1])[0][0]]));

  const grava = async (nome, v) => { const s = JSON.stringify(v); await writeFile(new URL(nome, SAIDA), s); console.log(nome, (s.length / 1e6).toFixed(1) + ' MB'); };
  await mkdir(new URL('regras/', SAIDA), { recursive: true });
  for (const [p, v] of Object.entries(regras)) await writeFile(new URL(`regras/${p}.json`, SAIDA), JSON.stringify(v));
  console.log(nr, 'esclarecimentos');
  await grava('cartas.json', cartas);
  await grava('pt.json', { sub, c: cartas.map((_, i) => pt.get(i)?.d || 0) });
  await grava('arte.json', tArte); await grava('funcoes.json', tFun);
  await grava('info.json', { data: new Date().toISOString(), cartas: cartas.length, pt: pt.size, colecoes });
  if (!LOCAL && cartas.length < 20000) throw new Error('Vieram cartas de menos; melhor não publicar.');
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await principal();
