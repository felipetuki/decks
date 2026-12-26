// Compara o deck com uma receita de Commander. São pontos de partida, não regras: cada número pode ser ajustado no deck.
import { db, simbolos, cabe, legalEm } from './cartas.js';
import { itens, identidade } from './decks.js';

export const RECEITA = { T: 38, A: 12, C: 12, R: 12, L: 6 };
// só para decks de duas cores: a divisão dos 38 terrenos, com no máximo 6 entrando virados
export const BASE2 = { uma: 20, duas: 10, util: 8, virados: 6 };
const NOME = { T: 'Terrenos', A: 'Aceleração', C: 'Compra', R: 'Remoção', L: 'Limpeza', uma: 'Uma cor', duas: 'Duas cores', util: 'Utilidade', virados: 'Virados', K: 'Cartas-chave' };
const TIPO = { W: 'plains', U: 'island', B: 'swamp', R: 'mountain', G: 'forest' };

const limpo = (c) => c.texto.toLowerCase().replace(/\([^)]*\)/g, ' ');
// entra virado sempre; "a menos que" e "se não pagar" não contam
export const virado = (c) => c.terreno && c.texto.toLowerCase().split('\n').some((l) => /enters (the battlefield )?tapped/.test(l) && !/unless|if you don't|if you do not/.test(l));
export function coresDoTerreno(c, ident) {
  const t = limpo(c), busca = t.match(/search your library for [^.]*/)?.[0] || '';
  return [...ident].filter((k) => c.gera.includes(k) || /basic land/.test(busca) || busca.includes(TIPO[k]));
}
const temUtilidade = (c) => limpo(c).split('\n').some((l) => { const s = l.replace(/^[^:]*:\s*add [^.]*\.?/, '').replace(/activate only[^.]*\.?/g, '').replace(/[^.]*enters (the battlefield )?tapped[^.]*\.?/, '').replace(/as [^,]*enters, [^.]*\.?/, '').replace(/(this land|~|[^.]*) deals 1 damage to you\.?/, '').replace(/[^.]*search your library for [^.]*(land|plains|island|swamp|mountain|forest)[^.]*\.?/, '').trim(); return s.length > 3; });
export function papel(c, ident) { const n = coresDoTerreno(c, ident).length; return n > 1 ? 'duas' : !c.basico && (!n || temUtilidade(c)) ? 'util' : 'uma'; }

export const nomeDaLinha = (k, cor, cores) => cor ? 'Só ' + cores[cor].toLowerCase() : NOME[k];
export const linhaDo = (d, { tipo, cor }) => { const R = diagnostico(d); return R && [...R.geral, ...(R.base || [])].find((x) => x.k === tipo && x.cor === cor); };
export function diagnostico(d, L = itens(d)) {
  if (d.fmt !== 'Commander') return null;
  const ident = identidade(d), M = { ...RECEITA, ...BASE2, ...d.metas }, soma = (l) => l.reduce((n, x) => n + x.q, 0), ter = L.filter((x) => x.c.terreno);
  const linha = (k, l, meta = M[k], o = {}) => { const n = soma(l), teto = k === 'virados'; return { k, nome: NOME[k], n, meta, teto, dif: n - meta, ruim: teto ? n > meta : n < meta, cartas: l, ...o }; };
  const geral = [linha('T', ter), ...['A', 'C', 'R', 'L'].map((k) => linha(k, L.filter((x) => !x.c.terreno && x.c.funs.includes(k)))), { k: 'K', nome: NOME.K, n: soma(L.filter((x) => (d.chave || []).includes(x.c.id))), meta: null, ruim: false, cartas: L.filter((x) => (d.chave || []).includes(x.c.id)) }]; if (ident.length !== 2) return { geral, base: null, ident };
  const de = (k) => ter.filter((x) => papel(x.c, ident) === k), uma = de('uma'), pede = (k) => L.reduce((n, x) => n + (x.c.terreno ? 0 : x.q * simbolos(x.c.custo).filter((s) => s.split('/').includes(k)).length), 0), p = [...ident].map(pede), tot = p[0] + p[1];
  const a = tot ? Math.round(M.uma * p[0] / tot) : Math.round(M.uma / 2), metas = [a, M.uma - a];
  return { geral, ident, base: [linha('uma', uma), ...[...ident].map((k, i) => linha('uma', uma.filter((x) => coresDoTerreno(x.c, ident)[0] === k), metas[i], { cor: k, sub: true, peso: tot ? Math.round(p[i] / tot * 100) : 50 })), linha('duas', de('duas')), linha('util', de('util')), linha('virados', ter.filter((x) => virado(x.c)))] };
}

// cartas que resolvem: as que a pessoa tem primeiro, depois as mais usadas
export function sugestoes(d, { k, cor }, tenho = {}) {
  const ident = identidade(d), no = new Set([...d.cmd, ...d.cards.map((x) => x[0])]), n = ident.length;
  const serve = { T: (c) => c.terreno && (n < 2 || papel(c, ident) !== 'uma'), uma: (c) => c.basico && (cor ? c.gera === cor : cabe(c, ident)), duas: (c) => c.terreno && !c.reservada && papel(c, ident) === 'duas', util: (c) => c.terreno && papel(c, ident) === 'util' }[k] || ((c) => !c.terreno && c.funs.includes(k));
  return db.todas.filter((c) => !c.ficha && (c.basico || !no.has(c.id)) && cabe(c, ident) && ['l', 'r'].includes(legalEm(c, d.fmt)) && serve(c)).sort((a, b) => (tenho[b.id] > 0) - (tenho[a.id] > 0) || (k === 'duas' ? virado(a) - virado(b) : 0) || a.rank - b.rank).slice(0, 120);
}
