// Dados da pessoa: ficam no navegador e, se ela quiser, numa planilha do Google Drive.
// Para juntar o que foi mudado no celular e no computador, tudo vira uma lista de "chave → valor"
// e comparamos com a última versão que os dois lados tinham em comum.
import { db, semAcento, carta } from './cartas.js';

export const vazio = () => ({ decks: [], own: {}, saved: [], notes: {}, tags: [], tagged: {}, listas: [], naLista: {}, qtd: {}, verLista: {} });
// as duas que sempre existem; as outras ficam em d.listas
export const FIXAS = [{ id: 'compras', name: 'Compras', compra: true }, { id: 'geral', name: 'Salvas' }];
export const listasDe = (d) => [FIXAS[0], ...d.listas.filter((x) => x.compra), FIXAS[1], ...d.listas.filter((x) => !x.compra)].map((x) => ({ ...x, fixa: FIXAS.includes(x), cards: x.id === 'geral' ? d.saved : d.naLista[x.id] || [], ver: d.verLista?.[x.id] || {} }));
export const guardada = (d, id) => d.saved.includes(id) || Object.values(d.naLista).some((l) => l.includes(id));
const LOCAL = 'decks.dados', BASE = 'decks.base', DRIVE = 'decks.drive', PREF = 'decks.pref';
const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const por = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const lerDados = () => { const d = { ...vazio(), ...ler(LOCAL, {}) }; d.decks = d.decks.map((k) => ({ talvez: [], chave: [], ...k })); return d; };
export const gravarDados = (d) => por(LOCAL, d);
export const lerPref = () => ler(PREF, {});
export const gravarPref = (p) => por(PREF, p);
export const conexao = () => ler(DRIVE, null);
export const conectar = (c) => { por(DRIVE, c); por(BASE, null); };

// só vai a versão de carta que ainda está no lugar
const versoesDe = (m, onde, ver, ids) => { if (ver) for (const c of new Set(ids)) if (ver[c]) m['v/' + onde + '/' + c] = ver[c]; };
export function achatar(d) {
  const m = {};
  d.decks.forEach((k) => { m['d/' + k.id] = { nome: k.name, fmt: k.fmt, cmd: k.cmd, nota: k.note || '', arte: k.art || null, criado: k.at || 0, ant: k.ant || null, mex: k.mex || 0, metas: k.metas || null }; (k.chave || []).forEach((c) => { m['k/' + k.id + '/' + c] = 1; }); (k.talvez || []).forEach((c) => { m['m/' + k.id + '/' + c] = 1; }); k.cards.forEach(([c, q]) => { m['c/' + k.id + '/' + c] = q; }); k.extras.forEach((c) => { m['e/' + k.id + '/' + c] = 1; }); versoesDe(m, k.id, k.ver, [...k.cmd, ...k.cards.map((x) => x[0]), ...k.extras, ...(k.talvez || [])]); });
  listasDe(d).forEach((x) => versoesDe(m, x.id, x.ver, x.cards));
  Object.entries(d.own).forEach(([c, q]) => { m['o/' + c] = q; }); d.saved.forEach((c, i) => { m['s/' + c] = d.saved.length - i; }); Object.entries(d.notes).forEach(([c, t]) => { if (t) m['n/' + c] = t; });
  d.tags.forEach((t) => { m['t/' + t.id] = { nome: t.name, deck: t.deck || null }; (d.tagged[t.id] || []).forEach((c) => { m['g/' + t.id + '/' + c] = 1; }); });
  d.listas.forEach((x) => { m['l/' + x.id] = { nome: x.name, ...(x.compra ? { compra: 1 } : {}) }; }); Object.entries(d.qtd).forEach(([k, o]) => Object.entries(o).forEach(([c, q]) => { if (q > 1 && (d.naLista[k] || []).includes(c)) m['q/' + k + '/' + c] = q; })); ['compras', ...d.listas.map((x) => x.id)].forEach((k) => (d.naLista[k] || []).forEach((c, i, l) => { m['i/' + k + '/' + c] = l.length - i; }));
  return m;
}
const resto = (k, n) => k.split('/').slice(n).join('/');
export function montar(m) {
  const d = vazio(), dk = new Map(), tg = new Map(), e = Object.entries(m);
  e.forEach(([k, v]) => { if (k.startsWith('d/')) { const x = { id: resto(k, 1), name: v.nome, fmt: v.fmt, cmd: v.cmd, cards: [], extras: [], talvez: [], chave: [], ver: {}, note: v.nota || '', art: v.arte || null, at: v.criado || 0, ant: v.ant || null, mex: v.mex || 0, metas: v.metas || null }; dk.set(x.id, x); d.decks.push(x); } else if (k.startsWith('t/')) tg.set(resto(k, 1), v); });
  e.forEach(([k, v]) => { const p = k.split('/'); if (p[0] === 'c') dk.get(p[1])?.cards.push([resto(k, 2), v]); else if (p[0] === 'e') dk.get(p[1])?.extras.push(resto(k, 2)); else if (p[0] === 'k') dk.get(p[1])?.chave.push(resto(k, 2)); else if (p[0] === 'v') { const x = dk.get(p[1]); ((x ? x.ver : (d.verLista[p[1]] ||= {})))[resto(k, 2)] = v; } else if (p[0] === 'm') dk.get(p[1])?.talvez.push(resto(k, 2)); else if (p[0] === 'o') d.own[resto(k, 1)] = v; else if (p[0] === 'n') d.notes[resto(k, 1)] = v; });
  tg.forEach((v, id) => { if (v.deck && !dk.has(v.deck)) return; d.tags.push({ id, name: v.nome, deck: v.deck }); d.tagged[id] = e.filter(([k]) => k.startsWith('g/' + id + '/')).map(([k]) => resto(k, 2)); });
  e.forEach(([k, v]) => { if (k.startsWith('l/')) d.listas.push({ id: resto(k, 1), name: v.nome, ...(v.compra ? { compra: true } : {}) }); else if (k.startsWith('q/')) { const x = k.split('/')[1]; (d.qtd[x] ||= {})[resto(k, 2)] = v; } }); d.listas.sort((a, b) => a.id < b.id ? -1 : 1);
  ['compras', ...d.listas.map((x) => x.id)].forEach((id) => { const l = e.filter(([k]) => k.startsWith('i/' + id + '/')).sort((a, b) => b[1] - a[1]).map(([k]) => resto(k, 2)); if (l.length) d.naLista[id] = l; });
  d.saved = e.filter(([k]) => k.startsWith('s/')).sort((a, b) => b[1] - a[1]).map(([k]) => resto(k, 1)); d.decks.sort((a, b) => a.at - b.at); return d;
}
const ig = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const iguais = (a, b) => { const k = new Set([...Object.keys(a), ...Object.keys(b)]); for (const x of k) if (!ig(a[x], b[x])) return false; return true; };
// quem mudou desde a base vence; se os dois mudaram a mesma coisa, vale a deste aparelho
export function juntar(base, meu, outro) { const r = {}; for (const k of new Set([...Object.keys(meu), ...Object.keys(outro)])) { const v = ig(meu[k], base[k]) ? outro[k] : meu[k]; if (v !== undefined) r[k] = v; } return r; }

// ---- planilha: abas que dá para ler e editar à mão
const n1 = (id) => { const c = carta(id); return c ? c.nome : String(id).startsWith('?') ? id.slice(1) : ''; };
export function paraAbas(m) {
  const d = montar(m), nd = (id) => (d.decks.find((x) => x.id === id) || {}).name || '', L = (id) => String(id).startsWith('?') ? '' : id;
  return {
    Decks: [['Nome', 'Formato', 'Comandante', 'Cartas-chave', 'Nota', 'id', 'id_comandante', 'arte', 'criado', 'mexido', 'anterior', 'metas', 'versoes'], ...d.decks.map((k) => [k.name, k.fmt, k.cmd.map(n1).join(' + '), k.chave.map(n1).join(' + '), k.note, k.id, k.cmd.join('+'), k.art ? JSON.stringify(k.art) : '', String(k.at), String(k.mex || 0), k.ant ? JSON.stringify(k.ant) : '', k.metas ? JSON.stringify(k.metas) : '', Object.keys(k.ver).length ? JSON.stringify(k.ver) : ''])],
    Cartas: [['Deck', 'Carta', 'Quantidade', 'Onde', 'id_deck', 'id_carta'], ...d.decks.flatMap((k) => [...k.cards.map(([c, q]) => [k.name, n1(c), String(q), '', k.id, L(c)]), ...k.extras.map((c) => [k.name, n1(c), '1', 'extra', k.id, L(c)]), ...k.talvez.map((c) => [k.name, n1(c), '1', 'talvez', k.id, L(c)])])],
    'Coleção': [['Carta', 'Quantidade', 'id_carta'], ...Object.entries(d.own).map(([c, q]) => [n1(c), String(q), L(c)])],
    Salvas: [['Carta', 'Ordem', 'id_carta', 'Lista', 'id_lista', 'Tipo', 'Quantidade', 'versao'], ...listasDe(d).flatMap((x) => x.cards.length ? x.cards.map((c, i) => [n1(c), String(x.cards.length - i), L(c), x.name, x.id, x.compra ? 'compras' : '', x.compra ? String(d.qtd[x.id]?.[c] || 1) : '', x.ver[c] ? JSON.stringify(x.ver[c]) : '']) : x.fixa ? [] : [['', '', '', x.name, x.id, x.compra ? 'compras' : '', '', '']])],
    Notas: [['Carta', 'Nota', 'id_carta'], ...Object.entries(d.notes).map(([c, t]) => [n1(c), t, L(c)])],
    Tags: [['Tag', 'Deck', 'id', 'id_deck'], ...d.tags.map((t) => [t.name, t.deck ? nd(t.deck) : 'Todos', t.id, t.deck || ''])],
    Marcadas: [['Tag', 'Carta', 'id_tag', 'id_carta'], ...d.tags.flatMap((t) => (d.tagged[t.id] || []).map((c) => [t.name, n1(c), t.id, L(c)]))]
  };
}
export function deAbas(abas) {
  const m = {}, linhas = (n) => { const [cab, ...r] = abas[n] || [[]]; return r.filter((x) => x.some((y) => String(y).trim())).map((x) => Object.fromEntries(cab.map((k, i) => [k, String(x[i] ?? '').trim()]))); };
  const num = (x, p) => { const v = parseInt(x, 10); return Number.isFinite(v) ? v : p; }, chave = (t) => semAcento(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sem-nome';
  // vale o código, a não ser que o nome ao lado tenha sido trocado por outra carta
  const id = (nm, cod) => { const c = nm && db.porNome.get(semAcento(nm)); if (cod && (!nm || n1(cod) === nm || !c)) return cod; return c ? c.id : nm ? '?' + nm : cod; };
  const js = (t) => { try { return t ? JSON.parse(t) : null; } catch { return null; } };
  const nomes = {}; linhas('Decks').forEach((r, i) => { const k = r.id || 'mao-' + chave(r.Nome); let cmd = r.id_comandante ? r.id_comandante.split('+') : []; if (r.Comandante && r.Comandante !== cmd.map(n1).join(' + ')) { const c = r.Comandante.split(' + ').map((x) => db.porNome.get(semAcento(x))).filter(Boolean).map((x) => x.id); if (c.length) cmd = c; } const arte = js(r.arte); nomes[semAcento(r.Nome)] = k; m['d/' + k] = { nome: r.Nome || 'Deck', fmt: ['Commander', 'Oathbreaker', 'Brawl'].find((f) => semAcento(f) === semAcento(r.Formato)) || 'Commander', cmd, nota: r.Nota, arte, criado: num(r.criado, i), ant: js(r.anterior), mex: num(r.mexido, 0), metas: js(r.metas) }; Object.entries(js(r.versoes) || {}).forEach(([c, x]) => { m['v/' + k + '/' + c] = x; }); });
  linhas('Decks').forEach((r) => { const k = r.id || nomes[semAcento(r.Nome)]; String(r['Cartas-chave'] || '').split(' + ').filter((x) => x.trim()).forEach((x) => { m['k/' + k + '/' + id(x.trim(), '')] = 1; }); });
  linhas('Cartas').forEach((r) => { const k = r.id_deck || nomes[semAcento(r.Deck)]; if (!k) return; const c = id(r.Carta, r.id_carta), q = num(r.Quantidade, 1); if (!c || q < 1) return; if (/^talvez$/i.test(r.Onde)) m['m/' + k + '/' + c] = 1; else if (r.Onde && !/^deck$/i.test(r.Onde)) m['e/' + k + '/' + c] = 1; else if (!m['d/' + k]?.cmd.includes(c)) m['c/' + k + '/' + c] = (r.id_carta ? 0 : m['c/' + k + '/' + c] || 0) + q; });
  linhas('Coleção').forEach((r) => { const c = id(r.Carta, r.id_carta), q = num(r.Quantidade, null); if (c && q !== null) m['o/' + c] = q; }); linhas('Salvas').forEach((r, i) => { const c = id(r.Carta, r.id_carta), fx = FIXAS.find((x) => semAcento(x.name) === semAcento(r.Lista || 'Salvas')), k = r.id_lista || fx?.id || 'mao-' + chave(r.Lista); if (!FIXAS.some((x) => x.id === k)) m['l/' + k] = { nome: r.Lista || 'Lista', ...(/^compra/i.test(r.Tipo || '') ? { compra: 1 } : {}) }; const vr = js(r.versao); if (c && vr) m['v/' + k + '/' + c] = vr; if (c && num(r.Quantidade, 1) > 1) m['q/' + k + '/' + c] = num(r.Quantidade, 1); if (c) m[(k === 'geral' ? 's/' : 'i/' + k + '/') + c] = num(r.Ordem, 1e4 + i); }); linhas('Notas').forEach((r) => { const c = id(r.Carta, r.id_carta); if (c && r.Nota) m['n/' + c] = r.Nota; });
  const nt = {}; linhas('Tags').forEach((r) => { if (!r.Tag) return; const k = r.id || 'mao-' + chave(r.Tag); nt[semAcento(r.Tag)] = k; m['t/' + k] = { nome: r.Tag, deck: r.id_deck || nomes[semAcento(r.Deck)] || null }; }); linhas('Marcadas').forEach((r) => { const t = r.id_tag || nt[semAcento(r.Tag)], c = id(r.Carta, r.id_carta); if (t && c) m['g/' + t + '/' + c] = 1; });
  return m;
}

export class ErroDrive extends Error {}
async function chamar(con, corpo) {
  let r; try { r = await fetch(con.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ chave: con.chave, ...corpo }), redirect: 'follow' }); } catch { throw new ErroDrive(navigator.onLine === false ? 'Sem internet' : 'O Drive não respondeu'); }
  let j; try { j = await r.json(); } catch { throw new ErroDrive('Link do Drive inválido'); } if (j.erro) throw new ErroDrive(j.erro); return j;
}
// a ordem das linhas não importa
const mesmasAbas = (a, b) => Object.keys(a).every((n) => { const f = (t) => (t || []).map((l) => JSON.stringify(l.map((x) => String(x).trim()).slice(0, a[n][0].length))).filter((l) => /[^\[\]",]/.test(l)).sort().join(); return f(a[n]) === f(b[n]); });
// lê a planilha, junta com o que está aqui e grava de volta. "meu" e "aplicar" conversam com a tela.
let ocupado = null;
export function sincronizar(meu, aplicar) { return (ocupado ||= rodada(meu, aplicar).finally(() => { ocupado = null; })); }
async function rodada(meu, aplicar) {
  const con = conexao(); if (!con) return 'desligado';
  for (let i = 0; i < 4; i++) {
    const R = await chamar(con, { acao: 'ler' }), outro = deAbas(R.abas || {}); let base = ler(BASE, {}); if (!Object.keys(outro).length) base = {};
    const local = achatar(meu()), novo = juntar(base, local, outro); if (!iguais(novo, local)) aplicar(montar(novo));
    const limpo = achatar(montar(novo)), abas = paraAbas(limpo); if (mesmasAbas(abas, R.abas || {})) { por(BASE, limpo); return 'igual'; }
    const W = await chamar(con, { acao: 'gravar', rev: R.rev, abas }); if (W.conflito) continue; por(BASE, limpo); return 'gravado';
  }
  throw new ErroDrive('A planilha está mudando agora. Tento de novo daqui a pouco');
}
export const testar = (con) => chamar(con, { acao: 'ler' });

// ---- desfazer e refazer: guarda só o que mudou, para não atropelar o que chegou do outro aparelho
const HIST = 'decks.historico', PASSOS = 3;
export const lerHistorico = () => { const h = ler(HIST, null); return h && Array.isArray(h.atras) && Array.isArray(h.frente) ? h : { atras: [], frente: [] }; };
export const gravarHistorico = (h) => por(HIST, h);
export function mudanca(antes, depois) { const a = achatar(antes), b = achatar(depois), p = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!ig(a[k], b[k])) p[k] = [a[k] ?? null, b[k] ?? null]; return p; }
// junta à última quando é a mesma coisa sendo digitada ou contada
export function anotar(h, p, grupo, agora = Date.now()) {
  if (!Object.keys(p).length) return h; const u = h.atras[h.atras.length - 1];
  if (grupo && u && u.grupo === grupo && agora - u.em < 2500 && !h.frente.length) { const q = { ...u.p }; for (const k in p) q[k] = [k in q ? q[k][0] : p[k][0], p[k][1]]; return { atras: [...h.atras.slice(0, -1), { p: q, grupo, em: agora }], frente: [] }; }
  return { atras: [...h.atras, { p, grupo, em: agora }].slice(-PASSOS), frente: [] };
}
export function aplicarMudanca(d, p, lado) { const m = achatar(d); for (const k in p) { if (p[k][lado] === null) delete m[k]; else m[k] = p[k][lado]; } return montar(m); }
