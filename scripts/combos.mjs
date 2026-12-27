// Prepara os combos de Commander, do Commander Spellbook (commanderspellbook.com), em public/dados/combos.
// Usa o arquivo completo que eles publicam para isso. Precisa do cartas.json já pronto. Se falhar, o resto do site é publicado igual.
import { createGunzip } from 'node:zlib';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pedacoDe, PEDACOS } from '../src/lib/combos.js';

const DADOS = new URL('../public/dados/', import.meta.url), SAIDA = new URL('combos/', DADOS), LOCAL = process.env.DADOS_LOCAIS, FONTE = 'https://json.commanderspellbook.com/variants.json.gz';

// separa os objetos de "variants" sem pôr o arquivo inteiro na memória
export async function* objetos(pedacos) {
  let dentro = false, buf = '', i = 0, fundo = 0, ini = -1, aspas = false;
  for await (const p of pedacos) {
    buf += p; if (!dentro) { const k = buf.search(/"variants"\s*:\s*\[/); if (k < 0) { buf = buf.slice(-40); continue; } buf = buf.slice(buf.indexOf('[', k) + 1); dentro = true; i = 0; }
    for (; i < buf.length; i++) { const c = buf.charCodeAt(i); if (aspas) { if (c === 92) i++; else if (c === 34) aspas = false; } else if (c === 34) aspas = true; else if (c === 123) { if (fundo++ === 0) ini = i; } else if (c === 125) { if (--fundo === 0) { yield JSON.parse(buf.slice(ini, i + 1)); ini = -1; } } else if (c === 93 && fundo === 0) return; }
    // uma barra bem no fim do pedaço pode ter pulado uma letra do próximo: "i" guarda isso
    const corta = ini < 0 ? Math.min(i, buf.length) : ini; buf = buf.slice(corta); i -= corta; if (ini >= 0) ini = 0;
  }
}
// só o que a tela usa: cartas (pela posição em cartas.json), resultado, o que mais é preciso e quem tem de ser o comandante
export function enxuga(v, pos, nomes, outros) {
  if (v.status !== 'OK' || v.spoiler || !v.uses?.length) return null;
  const c = [], cmd = []; for (const u of v.uses) { const k = pos.get(u.card.oracleId); if (k === undefined) return null; for (let n = 0; n < (u.quantity || 1); n++) c.push(k); if (u.mustBeCommander) cmd.push(k); }
  const idx = (m, t) => { if (!m.has(t)) m.set(t, m.size); return m.get(t); }, ordem = { S: 0, C: 1, H: 2 }, f = v.produces.map((x) => x.feature).filter((x) => x.status in ordem).sort((a, b) => ordem[a.status] - ordem[b.status]).map((x) => idx(nomes, x.name)), t = (v.requires || []).map((x) => idx(outros, (x.quantity > 1 ? x.quantity + '× ' : '') + x.template.name));
  return { pop: v.popularity || 0, l: [v.id, c, f, ...(t.length || cmd.length ? [t] : []), ...(cmd.length ? [cmd] : [])], d: { s: v.description || '', p: [v.easyPrerequisites, v.notablePrerequisites].filter(Boolean).join('\n'), m: v.manaNeeded || '', n: v.notes || '', z: v.uses.map((u) => [pos.get(u.card.oracleId), (u.zoneLocations || []).join('')]) } };
}

async function principal() {
  await rm(SAIDA, { recursive: true, force: true }); await mkdir(SAIDA, { recursive: true });
  const pos = new Map(JSON.parse(await readFile(new URL('cartas.json', DADOS))).map((c, i) => [c.o, i])), nomes = new Map(), outros = new Map(), l = [], ped = Array.from({ length: PEDACOS }, () => ({})); let n = 0;
  let fonte; if (LOCAL) fonte = createReadStream(`${LOCAL}/variants.json`, 'utf8');
  else { const r = await fetch(FONTE, { headers: { 'User-Agent': 'DecksMTG/1.0 (projeto pessoal; github.com/felipetuki/decks)' } }); if (!r.ok) throw new Error('Commander Spellbook: ' + r.status); const [a, b] = r.body.tee(), t = a.getReader(), { value } = await t.read(); t.cancel().catch(() => {}); fonte = Readable.fromWeb(b); if (value[0] === 0x1f && value[1] === 0x8b) { const g = createGunzip(); fonte.on('error', (e) => g.destroy(e)); fonte = fonte.pipe(g); } fonte.setEncoding('utf8'); }
  for await (const v of objetos(fonte)) { n++; const x = enxuga(v, pos, nomes, outros); if (x) { l.push(x); ped[pedacoDe(v.id)][v.id] = x.d; } }
  if (!LOCAL && l.length < 20000) throw new Error('vieram combos de menos: ' + l.length);
  l.sort((a, b) => b.pop - a.pop); const txt = JSON.stringify({ n: [...nomes.keys()], t: [...outros.keys()], v: l.map((x) => x.l) }); await writeFile(new URL('lista.json', SAIDA), txt);
  let soma = 0; for (let i = 0; i < PEDACOS; i++) { const t = JSON.stringify(ped[i]); soma += t.length; await writeFile(new URL(`${i}.json`, SAIDA), t); }
  console.log(l.length, 'combos de', n + ',', (txt.length / 1e6).toFixed(1), 'MB; passos', (soma / 1e6).toFixed(1), 'MB');
  const q = {}; l.forEach((x) => x.l[2].forEach((k) => { q[k] = (q[k] || 0) + 1; })); const N = [...nomes.keys()]; console.log('Resultados: ' + Object.entries(q).sort((a, b) => b[1] - a[1]).slice(0, 90).map(([k, v]) => N[k] + ' ' + v).join(' | '));
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await principal().catch((e) => { console.log('::warning::Combos não atualizados: ' + e.message); if (process.env.EXIGE) throw e; });
