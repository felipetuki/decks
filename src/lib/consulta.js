// Busca com a sintaxe do Scryfall, rodando no próprio navegador: or, parênteses, -, aspas, !, /regex/ e comparações.
import { semAcento as norm, legalEm, FORMATOS, simbolos, db, tagArte, cartasDaTag, carregaArte, carregaFuncoes, nome, FUNCOES, podeLiderar, tipos, imagem } from './cartas.js';

export const AVANCADA = /[:<>=()"!/]|(^|\s)-\S|(^|\s)(or|ou)(\s|$)/i;
const CORES = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G', branco: 'W', azul: 'U', preto: 'B', vermelho: 'R', verde: 'G', azorius: 'WU', dimir: 'UB', rakdos: 'BR', gruul: 'RG', selesnya: 'GW', orzhov: 'WB', izzet: 'UR', golgari: 'BG', boros: 'RW', simic: 'GU', bant: 'GWU', esper: 'WUB', grixis: 'UBR', jund: 'BRG', naya: 'RGW', abzan: 'WBG', jeskai: 'URW', sultai: 'BGU', mardu: 'RWB', temur: 'GUR', silverquill: 'WB', prismari: 'UR', witherbloom: 'BG', lorehold: 'RW', quandrix: 'GU', chaos: 'UBRG', aggression: 'WBRG', altruism: 'WURG', growth: 'WUBG', artifice: 'WUBR' };
const RAR = { common: 0, comum: 0, c: 0, uncommon: 1, incomum: 1, u: 1, rare: 2, rara: 2, r: 2, mythic: 3, mitica: 3, m: 3, special: 4, especial: 4, bonus: 4 };
const CHAVE = { c: 'cor', color: 'cor', cor: 'cor', id: 'ident', identity: 'ident', identidade: 'ident', ci: 'ident', t: 'tipo', type: 'tipo', tipo: 'tipo', o: 'texto', oracle: 'texto', fo: 'texto', fulloracle: 'texto', texto: 'texto', kw: 'chave', keyword: 'chave', palavra: 'chave', m: 'mana', mana: 'mana', mv: 'mv', cmc: 'mv', manavalue: 'mv', custo: 'mv', pow: 'pow', power: 'pow', poder: 'pow', tou: 'tou', toughness: 'tou', resistencia: 'tou', pt: 'pt', powtou: 'pt', loy: 'loy', loyalty: 'loy', lealdade: 'loy', r: 'rar', rarity: 'rar', raridade: 'rar', a: 'artista', artist: 'artista', artista: 'artista', ilustrador: 'artista', is: 'is', has: 'is', not: 'not', name: 'nome', nome: 'nome', art: 'arte', atag: 'arte', arttag: 'arte', arte: 'arte', function: 'fun', otag: 'fun', oracletag: 'fun', funcao: 'fun', produces: 'gera', produz: 'gera', f: 'formato', format: 'formato', formato: 'formato', legal: 'formato', banned: 'banida', restricted: 'restrita', tag: 'tag', own: 'tenho', tenho: 'tenho', note: 'nota', nota: 'nota', order: 'ordem', ordem: 'ordem', direction: 'dir', s: 'set', e: 'set', set: 'set', edition: 'set', colecao: 'set', cn: 'num', number: 'num', usd: 'usd', eur: 'eur', tix: 'tix', year: 'ano', ano: 'ano', date: 'data', edhrec: 'rank', edhrecrank: 'rank', lang: 'lingua', language: 'lingua', devotion: 'devocao' };
const FORA = 'cheapest in b block g group st cube ft flavor wm watermark border frame stamp game new prints sets paperprints papersets illustrations artists unique display prefer include'.split(' ');
const num = (x) => x === undefined || x === null || x === '' || Number.isNaN(Number(x)) ? null : Number(x);

const nomes = (c) => c._n || (c._n = [norm(c.nome), ...(c.pt && c.pt.traduzido ? [norm(c.pt.nome)] : [])]);
const linhas = (c) => c._t || (c._t = [norm(c.tipo), ...(c.pt && c.pt.tipo ? [norm(c.pt.tipo)] : [])]);
const textos = (c) => c._x || (c._x = [norm(c.texto), ...(c.pt && c.pt.texto ? [norm(c.pt.texto)] : [])]);
export const nomesDe = nomes, linhasDe = linhas, textosDe = textos;

export function consulta(src, ctx = {}) {
  const warn = [], T = [], opt = {}; let i = 0; const s = String(src).replace(/[“”]/g, '"');
  while (i < s.length) {
    const ch = s[i]; if (/\s/.test(ch)) { i++; continue; } if (ch === '(' || ch === ')') { T.push(ch); i++; continue; } if (ch === '-' && /\S/.test(s[i + 1] || ' ')) { T.push('-'); i++; continue; }
    let k = '', op = ':', v = '', tipo = 'palavra'; const m = s.slice(i).match(/^([a-zà-ú]+)(>=|<=|!=|[:=<>])/i); if (m) { k = norm(m[1]); op = m[2]; i += m[0].length; } else if (ch === '!') { tipo = 'exato'; i++; }
    const q = s[i];
    if (q === '"' || (q === "'" && k) || (q === '/' && (k || tipo === 'palavra'))) { let j = i + 1; while (j < s.length && (s[j] !== q || s[j - 1] === '\\')) j++; if (j >= s.length) warn.push(q === '/' ? 'Falta fechar /' : 'Faltam aspas'); v = s.slice(i + 1, j); if (q === '/') tipo = 'regex'; i = j + 1; }
    else { let j = i; while (j < s.length && !/[\s()]/.test(s[j])) j++; v = s.slice(i, j); i = j; }
    const solta = !k && tipo === 'palavra' && q !== '"';
    if (solta && /^(or|ou)$/i.test(v)) T.push('or'); else if (solta && /^and$/i.test(v)) continue; else if (v || k) T.push({ k, op, v, tipo });
  }
  const cmp = (a, op, b) => a !== null && b !== null && (op === '>' ? a > b : op === '<' ? a < b : op === '>=' ? a >= b : op === '<=' ? a <= b : op === '!=' ? a !== b : a === b);
  const conj = (tem, op, quer) => { const t = [...quer].every((k) => tem.includes(k)), d = [...tem].every((k) => quer.includes(k)), e = t && d; return op === '>=' ? t : op === '<=' ? d : op === '=' ? e : op === '!=' ? !e : op === '>' ? t && !e : d && !e; };
  const cor = (n) => CORES[n] || (/^[wubrg]+$/.test(n) ? [...new Set(n.toUpperCase())].join('') : '');
  const valor = (c, w) => w === 'pt' ? (num(c.pow) === null || num(c.tou) === null ? null : num(c.pow) + num(c.tou)) : w === 'mv' ? c.mv : num(c[w]);
  const termo = ({ k, op, v, tipo }) => {
    const n = norm(v); let re = null; if (tipo === 'regex') { try { re = new RegExp(v.replace(/\\\//g, '/'), 'im'); } catch { warn.push('Regex inválida'); return () => true; } }
    if (!k) { if (tipo === 'exato') return (c) => nomes(c).includes(n) || (c.faces || []).some((f) => norm(f.n) === n); if (re) return (c) => re.test(c.nome) || (c.pt && re.test(c.pt.nome)); return (c) => nomes(c).some((x) => (' ' + x).includes(' ' + n) || (n.length > 3 && x.includes(n))) || linhas(c).some((x) => (' ' + x).includes(' ' + n)); }
    if (FORA.includes(k)) { warn.push(k + ': ainda não filtra aqui'); return () => true; }
    const f = CHAVE[k]; if (!f) { warn.push('Não conheço ' + k + ':'); return () => true; } if (!v) { warn.push('Falta o valor de ' + k + ':'); return () => true; }
    const ruim = () => { warn.push('Não entendi ' + k + op + v); return () => true; };
    switch (f) {
      case 'cor': case 'ident': { const g = f === 'cor' ? (c) => c.cores : (c) => c.ident; if (/^\d$/.test(n)) return (c) => cmp(g(c).length, op, +n); if (['c', 'colorless', 'incolor'].includes(n)) return (c) => !g(c).length; if (['m', 'multicolor'].includes(n)) return (c) => g(c).length > 1; const w = cor(n); if (!w) return ruim(); const o = op === ':' ? (f === 'ident' ? '<=' : '>=') : op; return (c) => conj(g(c), o, w); }
      case 'tipo': return (c) => re ? re.test(c.tipo) : linhas(c).some((x) => x.includes(n));
      case 'nome': return (c) => re ? re.test(c.nome) || (c.pt && re.test(c.pt.nome)) : nomes(c).some((x) => x.includes(n));
      case 'texto': return (c) => re ? re.test(c.texto) || (c.pt && re.test(c.pt.texto || '')) : textos(c).some((x, j) => x.includes(n.replace(/~/g, nomes(c)[j] || nomes(c)[0])));
      case 'chave': return (c) => c.chaves.some((x) => norm(x) === n) || (c.pt && textos(c)[1] && (' ' + textos(c)[1]).includes(' ' + n));
      case 'mana': case 'devocao': { const w = (v.toUpperCase().match(/\{[^}]+\}|\d+|[WUBRGCXS]/g) || []).map((x) => x.replace(/[{}]/g, '')); if (!w.length) return ruim(); const q = (a, x) => a.filter((y) => y === x).length, ger = (a) => a.reduce((t, x) => t + (/^\d+$/.test(x) ? +x : 0), 0), tds = [...new Set(w)].filter((x) => !/^\d+$/.test(x)); if (f === 'devocao') return (c) => { const a = simbolos(c.custo).join(''); return tds.every((x) => cmp(a.split(x).length - 1, op === ':' ? '>=' : op, q(w, x))); };
        const inc = (a, b) => [...new Set(b)].filter((x) => !/^\d+$/.test(x)).every((x) => q(a, x) >= q(b, x)) && ger(a) >= ger(b); return (c) => { const a = simbolos(c.custo); if (!a.length) return false; const ge = inc(a, w), le = inc(w, a); return op === ':' || op === '>=' ? ge : op === '=' ? ge && le : op === '!=' ? !(ge && le) : op === '>' ? ge && !le : op === '<' ? le && !ge : le; }; }
      case 'mv': case 'pow': case 'tou': case 'loy': case 'pt': { if (['even', 'par'].includes(n)) return (c) => !c.terreno && valor(c, f) !== null && valor(c, f) % 2 === 0; if (['odd', 'impar'].includes(n)) return (c) => Math.abs(valor(c, f) % 2) === 1; const o = CHAVE[n]; if (['mv', 'pow', 'tou', 'loy'].includes(o)) return (c) => cmp(valor(c, f), op, valor(c, o)); if (num(n) === null) return ruim(); return (c) => cmp(valor(c, f), op, +n); }
      case 'rar': return n in RAR ? (c) => cmp(c.rar, op, RAR[n]) : ruim();
      case 'artista': return (c) => norm(c.artista).includes(n);
      case 'usd': case 'eur': case 'tix': return num(n.replace(',', '.')) === null ? ruim() : (c) => cmp(c[f] ?? null, op, +n.replace(',', '.'));
      case 'rank': return num(n) === null ? ruim() : (c) => c.rank < 1e6 && cmp(c.rank, op, +n);
      case 'ano': return num(n) === null ? ruim() : (c) => cmp(+c.data.slice(0, 4), op, +n);
      case 'data': return (c) => { const a = c.data, b = n; return op === '>' ? a > b : op === '<' ? a < b : op === '>=' ? a >= b : op === '<=' ? a <= b : a.startsWith(b); };
      case 'set': return (c) => c.set === n || norm(c.setNome) === n; case 'num': return (c) => String(c.num) === v;
      case 'formato': case 'banida': case 'restrita': { const F = n === 'edh' ? 'commander' : n; if (!FORMATOS.includes(F)) { warn.push('Formato ' + v + ' não disponível'); return () => true; } return f === 'formato' ? (c) => ['l', 'r'].includes(legalEm(c, F)) : (c) => legalEm(c, F) === (f === 'banida' ? 'b' : 'r'); }
      case 'gera': { const w = n === 'c' ? 'C' : cor(n); return w ? (c) => [...w].every((x) => c.gera.includes(x)) : ruim(); }
      case 'lingua': return n === 'pt' || n === 'portuguese' ? (c) => !!(c.pt && c.pt.traduzido) : () => true;
      case 'arte': { if (!db.arte) { carregaArte().then(ctx.avisa); return () => true; } const t = tagArte(n); if (t === null) { warn.push('Nenhuma ilustração com ' + v); return () => false; } const S = cartasDaTag(db.arte, t); return (c) => S.has(c.i); }
      case 'fun': { const p = Object.keys(FUNCOES).find((x) => norm(FUNCOES[x]) === n); if (p) return (c) => c.fun === p; if (!db.funcoes) { carregaFuncoes().then(ctx.avisa); return () => true; } const t = db.funcoes.slug.get(n.replace(/\s+/g, '-')); if (t === undefined) { warn.push('Não conheço a função ' + v); return () => false; } const S = cartasDaTag(db.funcoes, t); return (c) => S.has(c.i); }
      case 'tag': return (c) => (ctx.tags ? ctx.tags(c) : []).some((x) => norm(x).includes(n)); case 'nota': return (c) => norm(ctx.nota ? ctx.nota(c) : '').includes(n);
      case 'tenho': return num(n) === null ? ruim() : (c) => cmp(ctx.tenho ? ctx.tenho(c) : 0, op, +n);
      case 'is': case 'not': { const I = SAO[n]; if (n === 'saved' || n === 'salva') { const g = (c) => ctx.salva && ctx.salva(c); return f === 'not' ? (c) => !g(c) : g; } if (n === 'chave' || n === 'key') { const g = (c) => !!ctx.chave && ctx.chave(c); return f === 'not' ? (c) => !g(c) : g; } if (!I) { warn.push('is:' + v + ' ainda não filtra aqui'); return () => true; } return f === 'not' ? (c) => !I(c) : I; }
      case 'ordem': opt.ordem = n; return null; case 'dir': opt.dir = n; return null; default: return ruim();
    }
  };
  let p = 0;
  const un = () => { if (T[p] === '-') { p++; const f = un(); return f && ((c) => !f(c)); } if (T[p] === '(') { p++; const f = ou(); if (T[p] === ')') p++; else warn.push('Falta )'); return f; } if (p >= T.length || typeof T[p] === 'string') { p++; return null; } return termo(T[p++]); };
  const e = () => { const fs = []; while (p < T.length && T[p] !== ')' && T[p] !== 'or') { const f = un(); if (f) fs.push(f); } return fs.length === 1 ? fs[0] : (c) => fs.every((f) => f(c)); };
  const ou = () => { const fs = [e()]; while (T[p] === 'or') { p++; fs.push(e()); } return fs.length === 1 ? fs[0] : (c) => fs.some((f) => f(c)); };
  let fn = ou(); while (p < T.length) { if (T[p] === ')') { warn.push('Sobra )'); p++; } const a = fn, b = ou(); fn = (c) => a(c) && b(c); }
  return { fn, warn: [...new Set(warn)], opt };
}
const perm = (c) => !/Instant|Sorcery/.test(c.frente);
const SAO = {
  token: (c) => c.ficha, ficha: (c) => c.ficha, permanent: perm, permanente: perm, spell: (c) => !c.terreno && !c.ficha, magica: (c) => !c.terreno && !c.ficha, commander: (c) => podeLiderar(c, 'Commander'), comandante: (c) => podeLiderar(c, 'Commander'), oathbreaker: (c) => podeLiderar(c, 'Oathbreaker'), brawler: (c) => podeLiderar(c, 'Brawl'),
  historic: (c) => /Legendary|Artifact|Saga/.test(c.tipo), vanilla: (c) => /Creature/.test(c.tipo) && !c.texto, bear: (c) => c.pow === '2' && c.tou === '2' && c.mv === 2, reserved: (c) => c.reservada, gamechanger: (c) => c.gc, split: (c) => /^[^/]+ \/\/ /.test(c.nome) && !c.verso, dfc: (c) => c.verso, transform: (c) => c.verso && /transform/i.test(c.texto), mdfc: (c) => c.verso && !/transform/i.test(c.texto),
  hybrid: (c) => /\{[^}]*\/[^P}]*\}/.test(c.custo), phyrexian: (c) => /\/P\}/.test(c.custo), partner: (c) => c.chaves.includes('Partner'), companion: (c) => c.chaves.includes('Companion'), party: (c) => /Cleric|Rogue|Warrior|Wizard/.test(c.tipo), outlaw: (c) => /Assassin|Mercenary|Pirate|Rogue|Warlock/.test(c.tipo), modal: (c) => /choose (one|two|three|up to)/i.test(c.texto),
  dual: (c) => c.terreno && c.gera.length === 2, fetchland: (c) => c.terreno && /Pay 1 life, Sacrifice [^:]*: Search your library for an? \w+ or \w+ card/i.test(c.texto), shockland: (c) => c.terreno && /pay 2 life\. If you don't, it enters tapped/i.test(c.texto) && / — \w+ \w+/.test(c.tipo), manland: (c) => c.terreno && /becomes an? [^.]*creature/i.test(c.texto), creatureland: (c) => c.terreno && /becomes an? [^.]*creature/i.test(c.texto)
};
const ORD = { name: (c) => nome(c), nome: (c) => nome(c), cmc: (c) => c.mv, mv: (c) => c.mv, power: (c) => num(c.pow) ?? -9, toughness: (c) => num(c.tou) ?? -9, rarity: (c) => c.rar, raridade: (c) => c.rar, color: (c) => c.cores.length + c.cores, artist: (c) => c.artista, usd: (c) => c.usd ?? -1, eur: (c) => c.eur ?? -1, tix: (c) => c.tix ?? -1, set: (c) => c.set, released: (c) => c.data, edhrec: (c) => c.rank };
export function ordena(lst, opt, padrao) { const K = ORD[opt.ordem]; if (!K) return padrao ? lst.slice().sort(padrao) : lst; const cai = ['usd', 'eur', 'tix', 'released', 'power', 'rarity'].includes(opt.ordem) && !opt.dir ? -1 : opt.dir === 'desc' ? -1 : 1; return lst.slice().sort((a, b) => { const x = K(a), y = K(b); return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * cai || a.rank - b.rank; }); }
// quão bem um texto solto combina com a carta: nome em inglês, tipo, nome em português, texto
export function nota(c, q) { const at = (t) => { const x = ' ' + t; return x.startsWith(' ' + q) ? 0 : x.includes(' ' + q) ? 1 : 9; }; const [en, p] = nomes(c), [te, tp] = linhas(c); const r = Math.min(at(en), (' ' + te).includes(' ' + q) ? 2 : 9, p ? at(p) + 2.5 : 9, tp && (' ' + tp).includes(' ' + q) ? 4 : 9); return r < 9 ? r : q.length > 3 && textos(c).some((x) => (' ' + x).includes(' ' + q)) ? 6 : 99; }
export const DICAS = [['Uma ou outra', 't:dragon or t:drake'], ['Agrupar', '(t:elf or t:druid) mv<=3'], ['Excluir', 't:squirrel -c:g'], ['Frase', 'o:"draw a card"'], ['Cor exata', 'c=ur t:legendary'], ['Identidade', 'id:golgari t:instant'], ['Comparar', 'pow>tou mv<=2'], ['Raridade', 'r>=mythic order:usd'], ['Nome exato', '!"Sol Ring"'], ['Regex', 'o:/deals \\d+ damage to each/'], ['Ilustração', 'art:cajado'], ['Inventário', 'own>=1']];
export { imagem, tipos };
