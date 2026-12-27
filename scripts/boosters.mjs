// Prepara os dados do simulador de boosters, em public/dados/boosters.
// O conteúdo de cada booster (folhas de impressão e pesos) vem de github.com/taw/magic-sealed-data; as cartas, do Scryfall.
// Se algo falhar aqui, o resto do site é publicado do mesmo jeito.
import { createGunzip } from 'node:zlib';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';

const SAIDA = new URL('../public/dados/boosters/', import.meta.url), LOCAL = process.env.DADOS_LOCAIS;
const CAB = { 'User-Agent': 'DecksMTG/1.0 (projeto pessoal)', Accept: '*/*' }, FONTE = 'https://raw.githubusercontent.com/taw/magic-sealed-data/master/sealed_extended_data.json';
const RAR = { common: 0, uncommon: 1, rare: 2, mythic: 3, special: 4, bonus: 4 };
async function pegar(url, n = 1) { const r = await fetch(url, { headers: CAB }).catch((e) => ({ ok: false, status: e.message })); if (r.ok) return r; if (n >= 4) throw new Error(`Falhou (${r.status}): ${url}`); await new Promise((k) => setTimeout(k, n * 4000)); return pegar(url, n + 1); }

// só boosters de verdade: ficam de fora promos, pré-lançamento, decks prontos, Secret Lair e os que só existiram no Arena ou no Magic Online
const TIPOS = /^(|draft|play|collector|set|jumpstart|jumpstart-v2|six|vip|premium|convention|convention-2021|mirran|phyrexian|preview|value|jp|set-jp|collector-jp|collector-special|theme-.+)$/;
const FORA = /^(sld|slc|slz|ss\d)$/;
export const sufixo = (x) => x.code === x.set_code ? '' : x.code.slice(x.set_code.length + 1);
export const vale = (x) => !FORA.test(x.set_code) && (TIPOS.test(sufixo(x)) || x.code === 'ugin-fate') && x.boosters.length > 0;
export const rotulo = (x) => { const t = x.name.startsWith(x.set_name) ? x.name.slice(x.set_name.length).trim() : ''; return t.replace(/^Pack /, '').replace(/ Booster( Pack)?$/, '').replace(/ Booster /, ' ').trim().replace(/^Pack$/, '') || 'Booster'; };

// o que a carta tem de diferente: sem borda, estendida, arte especial, moldura antiga, numerada
export function trato(c) { const e = c.frame_effects || [], p = c.promo_types || [], ano = +(c.released_at || '').slice(0, 4); return p.includes('serialized') ? 'n' : c.border_color === 'borderless' ? 'b' : e.includes('showcase') ? 's' : e.includes('extendedart') ? 'e' : c.frame === '1997' && ano > 2018 ? 'r' : c.full_art && !/Basic/.test(c.type_line || '') ? 'f' : ''; }
export function ficha(c) {
  const f = c.card_faces, u = (c.image_uris || f?.[0]?.image_uris || {}).normal || ''; if (!u) return null;
  return [c.id, Number(u.split('?')[1]) || 0, c.name, RAR[c.rarity] ?? 0, c.set, c.collector_number, c.artist || f?.map((x) => x.artist).filter(Boolean).join(' e ') || '', trato(c), !c.image_uris && f?.[1]?.image_uris ? 1 : 0];
}
// cartas de dois lados ou divididas: a base usa "3a" onde o Scryfall usa "3"
export const semLado = (k) => k.replace(/a$/, '');
// junta os boosters de uma coleção em um arquivo só; folhas iguais entram uma vez
export function compacta(lista, cartas, falta = new Set()) {
  const c = [], pos = new Map(), folhas = [], jaF = new Map(), b = {};
  const carta = (k) => { if (!pos.has(k)) { const x = cartas.get(k) || cartas.get(semLado(k)); if (!x) { falta.add(k); pos.set(k, -1); } else { pos.set(k, c.length); c.push(x); } } return pos.get(k); };
  for (const x of lista) {
    const nf = {}; for (const [n, f] of Object.entries(x.sheets)) {
      const l = f.cards.map((y) => [carta(y.set + ':' + y.number), y.weight, y.etched ? 2 : y.foil ? 1 : 0]).filter((y) => y[0] >= 0); if (!l.length) { nf[n] = -1; continue; }
      const p = l.map((y) => y[1]), e = l.map((y) => y[2]), o = { c: l.map((y) => y[0]), ...(p.some((y) => y !== p[0]) || f.fixed ? { p } : {}), ...(e.some(Boolean) ? { e: e.every((y) => y === e[0]) ? e[0] : e } : {}), ...(f.fixed ? { x: 1 } : {}), ...(f.allow_duplicates ? { r: 1 } : {}) }, k = JSON.stringify(o);
      if (!jaF.has(k)) { jaF.set(k, folhas.length); folhas.push(o); } nf[n] = jaF.get(k);
    }
    const v = x.boosters.map((y) => [y.weight, Object.entries(y.sheets).map(([n, q]) => [nf[n], q]).filter((y) => y[0] >= 0 && y[1] > 0)]).filter((y) => y[1].length); if (v.length) b[x.code] = { n: rotulo(x), v };
  }
  return { c, f: folhas, b };
}

async function* linhas(tipo) {
  let fonte; if (LOCAL) fonte = createReadStream(`${LOCAL}/${tipo}.jsonl`);
  else { const it = (await (await pegar('https://api.scryfall.com/bulk-data')).json()).data.find((x) => x.type === tipo); if (!it) throw new Error('O Scryfall não oferece ' + tipo); console.log('Baixando', tipo); fonte = Readable.fromWeb((await pegar(it.jsonl_download_uri || it.download_uri)).body); }
  const it = fonte[Symbol.asyncIterator](), ini = await it.next(), tudo = Readable.from((async function* () { yield ini.value; for (;;) { const x = await it.next(); if (x.done) return; yield x.value; } })()), gz = ini.value[0] === 0x1f && ini.value[1] === 0x8b, g = createGunzip();
  if (gz) tudo.on('error', (e) => g.destroy(e));
  for await (const l of createInterface({ input: gz ? tudo.pipe(g) : tudo, crlfDelay: Infinity })) { const s = l.trim().replace(/,$/, ''); if (s[0] === '{') yield s; }
}

async function principal() {
  await rm(SAIDA, { recursive: true, force: true }); await mkdir(SAIDA, { recursive: true });
  const bruto = LOCAL ? JSON.parse(await readFile(`${LOCAL}/sealed.json`)) : await (await pegar(FONTE)).json(), lista = bruto.filter(vale), quer = new Set(lista.flatMap((x) => Object.values(x.sheets).flatMap((f) => f.cards.flatMap((c) => { const k = c.set + ':' + c.number; return [k, semLado(k)]; }))));
  const sets = new Map((LOCAL ? JSON.parse(await readFile(`${LOCAL}/sets.json`)) : await (await pegar('https://api.scryfall.com/sets')).json()).data.map((x) => [x.code, x]));
  console.log(lista.length, 'boosters,', quer.size, 'cartas diferentes');
  const cartas = new Map(), brilho = new Map();
  for await (const l of linhas('default_cards')) { const s = l.match(/"set":\s*"([^"]+)"/)?.[1], n = l.match(/"collector_number":\s*("[^"]+")/)?.[1]; if (!s || !n || !quer.has(s + ':' + JSON.parse(n))) continue; const c = JSON.parse(l), k = c.set + ':' + c.collector_number, f = ficha(c); if (!f || (cartas.has(k) && c.lang !== 'en')) continue; cartas.set(k, f); brilho.set(c.id, (/Planeswalker/.test(c.type_line) ? 3 : /Legendary Creature/.test(c.type_line) ? 2 : /Creature/.test(c.type_line) ? 1 : 0) + (RAR[c.rarity] || 0) * 2); }
  const porSet = new Map(); lista.forEach((x) => { porSet.has(x.set_code) ? porSet.get(x.set_code).push(x) : porSet.set(x.set_code, [x]); });
  const falta = new Set(), indice = []; let total = 0;
  for (const [s, l] of porSet) {
    const o = compacta(l, cartas, falta), i = sets.get(s), cod = Object.keys(o.b); if (!cod.length) { console.log('Sem cartas:', s); continue; }
    // a embalagem de cada tipo mostra a arte de uma carta forte da própria coleção
    const fortes = o.c.filter((c) => c[4] === s && !c[7]).sort((a, b) => (brilho.get(b[0]) || 0) - (brilho.get(a[0]) || 0)), cor = fortes.length ? fortes : o.c;
    const txt = JSON.stringify(o); total += txt.length; await writeFile(new URL(`${s}.json`, SAIDA), txt);
    indice.push({ s, n: i?.name || l[0].set_name, d: i?.released_at || '', i: i?.icon_svg_uri?.match(/\/sets\/([^/]+)\.svg/)?.[1] || 'default', q: o.c.length, b: cod.map((k, n) => { const x = cor[n % Math.min(cor.length, 8)], b = o.b[k], p = b.v.reduce((t, y) => t + y[0], 0); return [k, b.n, Math.round(b.v.reduce((t, y) => t + y[0] * y[1].reduce((q, z) => q + z[1], 0), 0) / p), x[0], x[1], x[6]]; }) });
  }
  indice.sort((a, b) => a.d < b.d ? 1 : -1); await writeFile(new URL('indice.json', SAIDA), JSON.stringify(indice));
  console.log(indice.length, 'coleções,', indice.reduce((t, x) => t + x.b.length, 0), 'boosters,', (total / 1e6).toFixed(1) + ' MB; cartas não achadas:', falta.size, [...falta].slice(0, 60).join(' '));
  const pf = {}; falta.forEach((k) => { const s = k.split(':')[0]; pf[s] = (pf[s] || 0) + 1; }); console.log(JSON.stringify(pf));
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await principal().catch((e) => { console.log('::warning::Boosters não atualizados: ' + e.message); if (process.env.EXIGE) throw e; });
