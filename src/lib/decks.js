// Decks: tamanho, avisos, importar e exportar listas.
import { db, semAcento as norm, nome, grupo, GRUPOS, FUNCOES, maximo, legalEm, cabe, carta, podeLiderar, fazPar } from './cartas.js';
export const TAMANHO = { Commander: 100, Oathbreaker: 60, Brawl: 60 };
export const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export { carta };
export const lideres = (d) => d.cmd.map(carta).filter(Boolean);
export const itens = (d) => [...d.cmd.map((o) => [o, 1]), ...d.cards].map(([o, q]) => ({ c: carta(o), q })).filter((x) => x.c);
export const total = (d) => d.cmd.length + d.cards.reduce((n, x) => n + x[1], 0);
export const identidade = (d) => [...'WUBRG'].filter((k) => lideres(d).some((c) => c.ident.includes(k))).join('');
export const novoDeck = (o = {}) => ({ id: novoId(), name: '', fmt: 'Commander', cmd: [], cards: [], extras: [], talvez: [], chave: [], ver: {}, note: '', art: null, at: Date.now(), ...o });
export const copia = (d) => JSON.parse(JSON.stringify(d));

export function avisos(d) {
  const id = identidade(d), t = [], L = itens(d), ruim = L.filter((x) => ['b', 'n'].includes(legalEm(x.c, d.fmt)) && !x.c.ficha), livre = d.fmt === 'Brawl' && d.cmd.length && !id && new Set(L.filter((x) => x.c.basico && x.c.ident).map((x) => x.c.ident)).size === 1, fora = d.cmd.length ? L.filter((x) => !cabe(x.c, id) && !(livre && x.c.basico)) : [], rep = d.cards.map(([o, q]) => ({ c: carta(o), q })).filter((x) => x.c && x.q > maximo(x.c)), n = total(d) - TAMANHO[d.fmt];
  if (!d.cmd.length) t.push({ t: 'Sem comandante', q: '' }); if (ruim.length) t.push({ t: ruim.length + (ruim.length > 1 ? ' proibidas' : ' proibida'), l: ruim }); if (fora.length) t.push({ t: fora.length + ' de outra cor', l: fora }); if (rep.length) t.push({ t: rep.length + (rep.length > 1 ? ' repetidas' : ' repetida'), l: rep }); if (n > 0) t.push({ t: n + ' a mais' });
  return t.map((x) => ({ t: x.t, dica: (x.l || []).map((y) => nome(y.c)).join(', ') }));
}

// seções que as outras plataformas usam
const SEC = { commander: 'cmd', comandante: 'cmd', commanders: 'cmd', comandantes: 'cmd', oathbreaker: 'cmd', 'signature spell': 'cmd', deck: '', mainboard: '', main: '', maindeck: '', baralho: '', creatures: '', creature: '', criaturas: '', criatura: '', instants: '', instant: '', sorceries: '', sorcery: '', magicas: '', magica: '', artifacts: '', artifact: '', artefatos: '', enchantments: '', enchantment: '', encantamentos: '', planeswalkers: '', planeswalker: '', battles: '', batalhas: '', lands: '', land: '', terrenos: '', outras: '', nonland: '', tokens: '', fichas: '', extras: '', sideboard: 'fora', maybeboard: 'talvez', considering: 'talvez', maybe: 'talvez', talvez: 'talvez', reserva: 'fora', about: 'fora' };
Object.values(FUNCOES).forEach((f) => { SEC[norm(f)] = ''; });

export function lerLista(txt) {
  const out = new Map(), miss = [], tags = new Map(); let titulo = '', sec = '', cat = '', cmd = [], ini = true; const talvez = new Set();
  const acha = (n) => { const k = norm(n).trim(); return db.porNome.get(k) || db.porNome.get(k.split(/\s*\/\/?\s*/)[0]); };
  const tag = (t, todos, id) => { t = t.trim(); if (!t) return; const k = (todos ? '!' : '') + norm(t), x = tags.get(k) || { name: t, todos, cards: [] }; if (!x.cards.includes(id)) x.cards.push(id); tags.set(k, x); };
  const poe = (c, q, lider) => { if (lider && !cmd.includes(c.id) && cmd.length < 2) cmd.push(c.id); const x = out.get(c.id) || { c, q: 0 }; x.q += q; out.set(c.id, x); };
  String(txt).split(/\r?\n/).forEach((raw) => {
    const l = raw.trim(); if (!l) { if (sec === 'cmd' && cmd.length) sec = ''; return; }
    const m = l.match(/^(?:sb:\s*)?(\d+)\s*x?\s+(.+)$/i);
    if (!m) {
      if (/^name\s+/i.test(l)) { titulo = l.replace(/^name\s+/i, ''); return; }
      const h = l.replace(/^(\/\/+|#+)\s*/, '').replace(/^[*_]+|[*_]+$/g, '').replace(/\s*[([]\d+[)\]]\s*:?$/, '').replace(/:$/, '').trim(), k = norm(h);
      if (!h || /\d+ (cartas|cards)/.test(k)) return;
      if (k in SEC) { sec = SEC[k]; cat = ''; } else { const c = /^(\/\/|#)/.test(l) ? null : acha(h); if (c) poe(c, 1, sec === 'cmd'); else if (ini && !out.size && !titulo) titulo = h; else { cat = h; sec = ''; } }
      ini = false; return;
    }
    if (sec === 'fora' || /^sb:/i.test(l)) return;
    const q = +m[1], tg = []; let r = m[2], lider = sec === 'cmd', tv = sec === 'talvez';
    r = r.replace(/\*CMDR\*/i, () => { lider = true; return ''; }).replace(/\*[A-Z]{1,2}\*/g, '');
    r = r.replace(/\s\[([^\]]+)\]/g, (_, g) => { g.split(',').forEach((x) => { const y = x.replace(/\{.*?\}/g, '').trim(); if (/^commander$/i.test(y)) lider = true; else if (/^maybeboard$/i.test(y)) tv = true; else if (/^sideboard$/i.test(y)) lider = null; else if (!(norm(y) in SEC)) tg.push([y, false]); }); return ''; }).replace(/\s\^[^^]*\^/g, '');
    if (lider === null) return;
    const p = r.split(/\s#/); r = p[0]; p.slice(1).forEach((x) => x[0] === '!' ? tg.push([x.slice(1), true]) : tg.push([x, false]));
    r = r.replace(/\s+\([A-Za-z0-9]{2,6}\)(\s+\S+)?\s*$/, '').trim(); const c = acha(r); if (!c) { miss.push(r); return; }
    if (tv) talvez.add(c.id); else poe(c, q, lider); if (cat) tg.push([cat, false]); tg.forEach(([t, a]) => tag(t, a, c.id));
  });
  return { titulo, cmd, talvez: [...talvez].filter((k) => !out.has(k)), itens: [...out.values()], miss: [...new Set(miss)], tags: [...tags.values()] };
}

// o que muda num deck que já existe
export const plano = (d, L, modo) => L.map(({ c, q }) => { if (c.ficha) { const t = d.extras.includes(c.id); return { c, ficha: true, de: t ? 1 : 0, para: 1 }; } if (d.cmd.includes(c.id)) return { c, lider: true, de: 1, para: 1 }; const de = (d.cards.find((x) => x[0] === c.id) || [0, 0])[1], mx = maximo(c); return { c, de, para: Math.min(Math.max(mx, de), modo === 'troca' ? q : mx === 1 ? 1 : de + q) }; });

export function escreverLista(d, { modo = 'tipo', negrito = false, tenho = {}, tagsDe } = {}) {
  const cab = (t, n) => negrito ? `*${t} (${n})*` : modo === 'simples' ? '' : `// ${t} (${n})`, out = [], L = itens(d).slice(d.cmd.length), lin = (x) => `${x.q} ${nome(x.c)}` + (!negrito && modo !== 'simples' && tagsDe ? tagsDe(x.c) : ''), n = (a) => a.reduce((s, x) => s + x.q, 0), por = (a) => a.slice().sort((x, y) => x.c.mv - y.c.mv || nome(x.c).localeCompare(nome(y.c)));
  const poe = (t, a) => { if (!a.length) return; const h = cab(t, n(a)); out.push((h ? h + '\n' : '') + a.map(lin).join('\n')); }, lid = lideres(d).map((c) => ({ c, q: 1 }));
  if (modo === 'simples' && !negrito) return [...lid, ...por(L)].map(lin).join('\n');
  out.push(negrito ? `*${d.name}*\n_${d.fmt}, ${total(d)} cartas_` : `// ${d.name}\n// ${d.fmt}, ${total(d)} cartas`);
  poe('Comandante', lid); if (modo === 'funcao') Object.keys(FUNCOES).forEach((k) => poe(k === 'T' ? 'Terrenos' : FUNCOES[k], por(L.filter((x) => x.c.fun === k)))); else GRUPOS.forEach((g) => poe(g, por(L.filter((x) => grupo(x.c) === g))));
  poe('Extras', d.extras.map(carta).filter(Boolean).map((c) => ({ c, q: tenho[c.id] || 1 }))); poe('Talvez', d.talvez.map(carta).filter(Boolean).map((c) => ({ c, q: 1 }))); return out.join('\n\n');
}

// ---- versão anterior: só uma, tirada quando você volta a mexer depois de um tempo parado
const PAUSA = 3600e3;
export function comAnterior(d, o, agora = Date.now(), ja = false) {
  if (!o.cards && !o.cmd) return o; const ult = d.mex || d.at || 0;
  return { ...o, mex: agora, ...(ja || agora - ult > PAUSA ? { ant: { cmd: d.cmd, cards: d.cards, em: ult } } : {}) };
}
export const comoDeck = (d, v) => ({ ...d, cmd: v.cmd, cards: v.cards, extras: [], talvez: [] });
export function diferenca(a, b) {
  const q = (d) => new Map([...d.cmd.map((k) => [k, 1]), ...d.cards]), x = q(a), y = q(b), r = { soA: [], soB: [], iguais: 0 };
  for (const k of new Set([...x.keys(), ...y.keys()])) { const c = carta(k), n = (x.get(k) || 0) - (y.get(k) || 0); r.iguais += Math.min(x.get(k) || 0, y.get(k) || 0); if (c && n) (n > 0 ? r.soA : r.soB).push({ c, q: Math.abs(n) }); }
  const o = (p, s) => p.c.terreno - s.c.terreno || p.c.mv - s.c.mv || nome(p.c).localeCompare(nome(s.c)); r.soA.sort(o); r.soB.sort(o); return r;
}

// ---- o que falta comprar. dividindo = a mesma carta física passeia entre os decks
export function compras(decks, tenho, dividindo) {
  const m = new Map();
  decks.forEach((d) => itens(d).forEach(({ c, q }) => { if (c.ficha || (c.basico && tenho[c.id] === undefined)) return; const x = m.get(c.id) || { c, precisa: 0, em: [] }; x.precisa = dividindo ? Math.max(x.precisa, q) : x.precisa + q; x.em.push(d); m.set(c.id, x); }));
  const l = [...m.values()].map((x) => ({ ...x, q: x.precisa - (tenho[x.c.id] || 0) })).filter((x) => x.q > 0).sort((a, b) => (b.c.usd || 0) - (a.c.usd || 0) || nome(a.c).localeCompare(nome(b.c)));
  return { l, n: l.reduce((s, x) => s + x.q, 0), usd: l.reduce((s, x) => s + x.q * (x.c.usd || 0), 0), sem: l.filter((x) => !x.c.usd).length };
}
// a carta pode assumir (ou já está em) o comando deste deck?
export function podeComandar(d, c) {
  if (c.propria || c.ficha) return false; if (d.cmd.includes(c.id)) return true; if (!d.cards.some((x) => x[0] === c.id)) return false; const um = carta(d.cmd[0]);
  return podeLiderar(c, d.fmt) || !!(um && fazPar(um, c, d.fmt) && (d.fmt !== 'Oathbreaker' || cabe(c, um.ident)));
}
