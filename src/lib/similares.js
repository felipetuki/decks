// Cartas parecidas: compara as tags de função da comunidade e as palavras do texto, e diz o que muda.
// É um ponto de partida: não sabe o plano do deck nem enxerga sinergia.
import { db, cartasDaTag, semAcento, tipos, legalEm, cabe } from './cartas.js';

const VAZIAS = new Set('a an the of to in on at and or then that this it its you your may is are be for from with as if each until end turn'.split(' '));
const semLembrete = (t) => t.replace(/\([^)]*\)/g, ' ');
const curto = (c) => c.nome.split(' // ')[0];
function palavras(c) {
  if (c._s) return c._s; let t = semLembrete(c.texto); [curto(c), curto(c).split(',')[0]].forEach((n) => { t = t.split(n).join('~'); });
  return (c._s = ' ' + semAcento(t).replace(/[^a-z0-9~+\-/{}]+/g, ' ').trim() + ' ');
}
const N = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }, num = (x) => N[x] || Number(x) || 0;
const maior = (t, re) => Math.max(0, ...[...t.matchAll(re)].map((m) => num(m[1])));
// o que dá para medir no texto
export function medidas(c) {
  const t = semAcento(semLembrete(c.texto)), corpo = /Creature/.test(c.frente) && +c.pow >= 0 && +c.tou >= 0 ? +c.pow + +c.tou : 0;
  return { compra: maior(t, /draws? (a|two|three|four|five|six|seven|\d+) (?:additional )?cards?/g), dano: maior(t, /deals (\d+) damage/g), fichas: maior(t, /creates? (a|two|three|four|five|six|seven|\d+) [^.]*tokens?/g), terrenos: /search your library for/.test(t) && /land|forest|plains|island|swamp|mountain/.test(t) ? Math.max(1, maior(t, /for (?:up to )?(a|two|three|four|\d+) /g)) : 0, vida: maior(t, /gain (\d+) life/g), mana: maior(t.replace(/add ((?:\{[wubrgc]\})+)/g, (_, m) => 'add ' + m.length / 3 + ' m'), /add (\d+|one|two|three) m/g), corpo };
}
const ROTULO = { compra: ['compra', 'compra'], dano: ['dano', 'dano'], fichas: ['ficha', 'fichas'], terrenos: ['terreno', 'terrenos'], vida: ['vida', 'vida'], mana: ['mana gerado', 'mana gerado'] };
// alvo da mágica: que tipos pega e se tem condição ("with flying", "power 2 or less", "nonblack")
function alvo(c) {
  const f = [...semAcento(semLembrete(c.texto)).matchAll(/target ([^.;:\n]*)/g)].map((m) => m[1]), t = new Set();
  f.forEach((x) => { const y = x.split(/ (?:with|without|unless|if|to|gets?|deals?|until|and|you) /)[0].replace(/non[a-z]+/g, ''); (y.match(/creature|artifact|enchantment|planeswalker|land|permanent|spell|player|opponent|card/g) || []).forEach((k) => t.add(k)); });
  if (t.has('permanent')) ['creature', 'artifact', 'enchantment', 'planeswalker'].forEach((k) => t.add(k));
  return { t, preso: f.length > 0 && f.every((x) => /^(?:(?!nonland)non[a-z]+|tapped|untapped|attacking|blocking|legendary|monocolored|multicolored)\b/.test(x) || /^[a-z, ]*\b(?:creature|permanent|artifact|enchantment|planeswalker|spell)s? (?:with(?:out)?|that|of) /.test(x)) };
}
const temX = (c) => /\{X\}/.test(c.custo || '');
const rapida = (c) => /Instant/.test(c.frente) || c.chaves.includes('Flash');

export function comparar(a, b) {
  const x = medidas(a), y = medidas(b), dm = temX(a) !== temX(b) ? 0 : b.mv - a.mv, bom = [], ruim = [];
  if (dm < 0) bom.push(`${dm} mana`.replace('-', '−')); else if (dm > 0) ruim.push(`+${dm} mana`);
  let ganho = 0, perda = 0; for (const k in ROTULO) { if (!x[k] || x[k] === y[k]) continue; const t = `${ROTULO[k][y[k] === 1 ? 0 : 1]} ${x[k]}→${y[k]}`; if (y[k] > x[k]) { ganho++; bom.push(t); } else { perda++; ruim.push(t); } }
  if (x.corpo && y.corpo && x.corpo !== y.corpo) { const t = `${a.pow}/${a.tou}→${b.pow}/${b.tou}`; if (y.corpo > x.corpo) { ganho++; bom.push(t); } else { perda++; ruim.push(t); } }
  if (!a.terreno && rapida(a) !== rapida(b)) { if (rapida(b)) { ganho++; bom.push('instantânea'); } else { perda++; ruim.push('mais lenta'); } }
  const p = alvo(a), q = alvo(b); if (p.t.size && q.t.size && !p.preso && q.preso) { perda++; ruim.push('alvo restrito'); }
  return { bom, ruim, barata: dm < 0, forte: ganho > 0 && !perda };
}

// feições do texto: palavras e pares de palavras, as raras pesam mais
function feicoes(c) { const p = palavras(c).trim().split(' ').filter(Boolean), s = new Set(); p.forEach((w, i) => { if (!VAZIAS.has(w)) s.add(' ' + w + ' '); if (p[i + 1] && !(VAZIAS.has(w) && VAZIAS.has(p[i + 1]))) s.add(' ' + w + ' ' + p[i + 1] + ' '); }); return [...s].slice(0, 70); }
function tagsDaCarta(i) { const ix = db.funcoes; if (!ix) return []; if (!ix.pais) { ix.pais = ix.t.map(() => []); ix.t.forEach((t, k) => t[3].forEach((f) => ix.pais[f].push(k))); } const v = new Set(), sobe = (k) => { if (v.has(k)) return; v.add(k); ix.pais[k].forEach(sobe); }; ix.t.forEach((t, k) => { if (t[4].includes(i)) sobe(k); }); return [...v].map((k) => cartasDaTag(ix, k)); }

export function similares(c, { ident = c.ident, fmt = 'Commander', fora = [] } = {}) {
  const T = db.todas, total = T.length, fora_ = new Set([c.id, ...fora]), fs = feicoes(c), conta = new Uint32Array(fs.length), tem = [], al = alvo(c), tp = tipos(c), classe = tp.filter((x) => !['Legendary', 'Basic', 'Snow'].includes(x)), n0 = palavras(c).split(' ').length;
  const pode = T.filter((x) => !x.ficha && !fora_.has(x.id) && cabe(x, ident) && x.terreno === c.terreno && !x.basico && ['l', 'r'].includes(legalEm(x, fmt)));
  T.forEach((x) => { if (x.ficha) return; const t = palavras(x); for (let k = 0; k < fs.length; k++) if (t.includes(fs[k])) conta[k]++; });
  const peso = fs.map((_, k) => Math.log(1 + total / (1 + conta[k]))), pt = peso.reduce((a, b) => a + b, 0) || 1, tags = tagsDaCarta(c.i).filter((s) => s.size > 1 && s.size < total / 3).map((s) => [s, Math.log(total / s.size)]), pg = tags.reduce((a, b) => a + b[1], 0);
  for (const x of pode) {
    const t = palavras(x); let a = 0, g = 0; for (let k = 0; k < fs.length; k++) if (t.includes(fs[k])) a += peso[k]; for (const [s, p] of tags) if (s.has(x.i)) g += p;
    const n = t.split(' ').length, tx = fs.length ? a / pt * Math.sqrt(Math.min(n, n0) / Math.max(n, n0)) : 0, igual = classe.some((k) => x.frente.includes(k)), v = (pg ? .55 * g / pg + .45 * tx : tx) * (igual ? 1 : .85) * (x.fun === c.fun ? 1 : .8);
    if (v <= .27) continue;
    // na ordem contam também o alvo, a distância de custo e quanto a carta é jogada
    const ax = alvo(x), outro = al.t.size && ax.t.size && ![...al.t].some((k) => ax.t.has(k)), dm = temX(c) !== temX(x) ? 1 : Math.abs(x.mv - c.mv);
    tem.push([v * (outro ? .5 : 1) * (!al.preso && ax.preso ? .82 : 1) * (1 - .06 * Math.min(dm, 5)) * (1.2 - .4 * Math.min(1, Math.log10(1 + x.rank) / 4.5)), x]);
  }
  return tem.sort((a, b) => b[0] - a[0] || a[1].rank - b[1].rank).slice(0, 60).map(([v, x]) => ({ c: x, v, ...comparar(c, x) }));
}
