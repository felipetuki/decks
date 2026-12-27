// Banco de cartas: carrega os arquivos de public/dados e dá acesso a nome, texto e imagem em cada idioma.
export const FORMATOS = ['commander', 'oathbreaker', 'brawl', 'standardbrawl', 'standard', 'pioneer', 'modern', 'legacy', 'vintage', 'pauper', 'duel', 'paupercommander', 'predh', 'premodern', 'historic', 'timeless'];
export const FUNCOES = { A: 'Aceleração', C: 'Compra', R: 'Remoção', L: 'Limpeza', B: 'Combate', F: 'Finalizador', S: 'Suporte', T: 'Terreno' };
export const RARIDADES = ['Comum', 'Incomum', 'Rara', 'Mítica', 'Especial'];
const TIPOPT = { Creature: 'Criatura', Artifact: 'Artefato', Enchantment: 'Encantamento', Land: 'Terreno', Instant: 'Mágica Instantânea', Sorcery: 'Feitiço', Planeswalker: 'Planeswalker', Battle: 'Batalha', Token: 'Ficha', Emblem: 'Emblema', Kindred: 'Afim', Legendary: 'Lendária', Basic: 'Básico', Snow: 'Nevada' };
export const CHAVEPT = { Flying: 'Voar', Trample: 'Atropelar', Haste: 'Ímpeto', Vigilance: 'Vigilância', Deathtouch: 'Toque mortífero', Lifelink: 'Vínculo com a vida', 'First strike': 'Iniciativa', 'Double strike': 'Golpe duplo', Reach: 'Alcance', Menace: 'Ameaçar', Hexproof: 'Resistência a magia', Indestructible: 'Indestrutível', Defender: 'Defensor', Flash: 'Lampejo', Ward: 'Salvaguarda', Equip: 'Equipar', Enchant: 'Encantar', Protection: 'Proteção', Kicker: 'Reforço', Cycling: 'Reciclar', Cascade: 'Cascata', Convoke: 'Convocar', Scry: 'Vidência', Mill: 'Triturar', Landfall: 'Aterragem', Prowess: 'Destreza', Transform: 'Transformar', Fight: 'Lutar', Partner: 'Parceiro', Flashback: 'Recapitular', Proliferate: 'Proliferar', Surveil: 'Vigiar', Treasure: 'Tesouro' };

export const semAcento = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'");

export const db = { todas: [], porId: new Map(), porNome: new Map(), arte: null, funcoes: null, sub: {}, info: null, pronto: false };
export const idioma = { geral: 'en' };
export const lingua = (c) => idioma.geral === 'pt' && c.pt ? 'pt' : 'en';

function abre(r, i, p) {
  const c = { i, id: r.o, img: r.i, ver: r.v, nome: r.n, custo: r.m, mv: r.c, tipo: r.t, texto: r.x, pow: r.p, tou: r.h, loy: r.l, def: r.d, cores: r.C || '', ident: r.I || '', gera: r.P || '', chaves: r.k || [], rar: r.r, artista: r.a, set: r.s, setNome: r.N, num: r.u, data: r.D, legal: r.L, rank: r.e || 1e6, gc: !!r.g, reservada: !!r.w, usd: r['$'], eur: r['€'], tix: r['x$'], faces: r.f, verso: !!r.b, fichas: r.T || [], ficha: !!r.K, fun: r.R, funs: r.M || r.R, nregras: r.q || 0 };
  if (p) c.pt = { nome: p[0] || r.n, tipo: p[1], texto: p[2], img: p[3], ver: p[4], set: p[5], num: p[6], rar: p[7], artista: p[8], traduzido: !!p[0] };
  c.frente = c.tipo.split(' // ')[0]; c.terreno = /\bLand\b/.test(c.frente); c.basico = /\bBasic\b/.test(c.frente) && c.terreno;
  return c;
}
// a data no endereço faz o navegador guardar cada versão sem misturar uma com a outra
export const json = async (n) => { const r = await fetch(new URL('./dados/' + n + (db.info ? '?v=' + encodeURIComponent(db.info.data) : ''), document.baseURI)); if (!r.ok) throw new Error(n + ': ' + r.status); return r.json(); };

export async function carrega() {
  db.info = null; const info = await json('info.json'); db.info = info;
  const [cs, pt] = await Promise.all([json('cartas.json'), json('pt.json').catch(() => ({ sub: {}, c: [] }))]);
  monta(cs, pt, info);
}
export function monta(cs, pt, info) {
  db.todas = cs.map((r, i) => abre(r, i, pt.c[i])); db.sub = pt.sub; db.info = info;
  const nome = (t, c) => { const k = semAcento(t); const a = db.porNome.get(k); if (!a || (a.ficha && !c.ficha)) db.porNome.set(k, c); };
  // o nome inteiro vale mais que o de uma face: "Sign in Blood" é a carta, não o verso de outra
  for (const c of db.todas) { db.porId.set(c.id, c); nome(c.nome, c); }
  for (const c of db.todas) if (c.faces?.[0]) nome(c.faces[0].n, c);
  for (const c of db.todas) if (c.pt) nome(c.pt.nome, c);
  for (const c of db.todas) { (c.faces || []).slice(1).forEach((f) => nome(f.n, c)); if (c.pt) c.pt.nome.split(' // ').forEach((x) => nome(x, c)); }
  db.pronto = true;
}
// esclarecimentos oficiais de uma carta: [data, texto, é da Wizards]
const pRegras = new Map();
export const pedacoRegras = (p) => { if (!pRegras.has(p)) pRegras.set(p, json(`regras/${p}.json`).catch((e) => { pRegras.delete(p); throw e; })); return pRegras.get(p); };
export const carregaRegras = async (c) => ((await pedacoRegras(c.id.slice(0, 2)))[c.id] || []).slice().sort((a, b) => b[0].localeCompare(a[0]));
let pArte, pFun;
export const carregaArte = () => (pArte ||= json('arte.json').then((t) => { db.arte = indice(t); }).catch(() => { pArte = null; }));
export const carregaFuncoes = () => (pFun ||= json('funcoes.json').then((t) => { db.funcoes = indice(t); }).catch(() => { pFun = null; }));
function indice(t) { const slug = new Map(); t.forEach((x, i) => { [x[0], x[1], ...x[2]].forEach((n) => { const k = semAcento(n).replace(/\s+/g, '-'); if (!slug.has(k)) slug.set(k, i); }); }); return { t, slug, cache: new Map() }; }
export function cartasDaTag(ix, i) { if (ix.cache.has(i)) return ix.cache.get(i); const s = new Set(), v = new Set(), anda = (k) => { if (v.has(k)) return; v.add(k); ix.t[k][4].forEach((x) => s.add(x)); ix.t[k][3].forEach(anda); }; anda(i); ix.cache.set(i, s); return s; }

// "cajado" vira "staff": palavras comuns das ilustrações
export const ARTEPT = { cajado: 'staff', machado: 'axe', espada: 'sword', dragao: 'dragon', montanha: 'mountain', arvore: 'tree', floresta: 'forest', agua: 'water', mar: 'ocean', oceano: 'ocean', fogo: 'fire', raio: 'lightning', lua: 'moon', sol: 'sun', caveira: 'skull', cranio: 'skull', escudo: 'shield', arco: 'bow', flecha: 'arrow', lanca: 'spear', faca: 'knife', adaga: 'dagger', martelo: 'hammer', livro: 'book', gato: 'cat', cachorro: 'dog', cavalo: 'horse', passaro: 'bird', cobra: 'snake', aranha: 'spider', esquilo: 'squirrel', lobo: 'wolf', urso: 'bear', peixe: 'fish', castelo: 'castle', torre: 'tower', ponte: 'bridge', navio: 'ship', barco: 'boat', asas: 'wings', chifres: 'horns', coroa: 'crown', mascara: 'mask', capuz: 'hood', capa: 'cape', corrente: 'chain', correntes: 'chain', sangue: 'blood', neve: 'snow', gelo: 'ice', cachoeira: 'waterfall', flor: 'flower', flores: 'flower', cogumelo: 'mushroom', borboleta: 'butterfly', olho: 'eye', mao: 'hand', crianca: 'child', bebe: 'baby', beijo: 'kiss', danca: 'dance', dancando: 'dancing', comendo: 'eating', 'comido-vivo': 'eaten-alive', dormindo: 'sleeping', voando: 'flying', chuva: 'rain', tempestade: 'storm', noite: 'night', estrela: 'star', estrelas: 'stars', espelho: 'mirror', porta: 'door', escada: 'stairs', ruinas: 'ruins', deserto: 'desert', caverna: 'cave', sorriso: 'smile', cicatriz: 'scar', tatuagem: 'tattoo', barba: 'beard', oculos: 'glasses', guerreiro: 'warrior', mago: 'wizard', vampiro: 'vampire', zumbi: 'zombie', anjo: 'angel', demonio: 'demon', goblin: 'goblin', elfo: 'elf' };
export function tagArte(q) { if (!db.arte) return null; const k = semAcento(q).trim().replace(/\s+/g, '-'); for (const x of [k, ARTEPT[k], k.replace(/s$/, ''), ARTEPT[k.replace(/s$/, '')]]) if (x && db.arte.slug.has(x)) return db.arte.slug.get(x); return null; }

// ---- textos conforme o idioma
export const nome = (c, l = lingua(c)) => l === 'pt' && c.pt ? c.pt.nome : c.nome;
export const linha = (c, l = lingua(c)) => l === 'pt' && c.pt && c.pt.tipo ? c.pt.tipo : c.tipo;
export const regras = (c, l = lingua(c)) => l === 'pt' && c.pt && c.pt.texto ? c.pt.texto : c.texto;
export const subPt = (s) => idioma.geral === 'pt' ? db.sub[s] || s : s;
export const tipoPt = (t) => TIPOPT[t] || t;
const EXT = { png: 'png', grid: 'webp', display: 'webp', art: 'webp' };
export const endereco = (i, v, tam = 'grid', lado = 'front') => `https://cards.scryfall.io/${tam}/${lado}/${i[0]}/${i[1]}/${i}.${EXT[tam] || 'jpg'}${v ? '?' + v : ''}`;
export const imagem = (c, tam = 'grid', lado = 'front') => { if (!c.img) return ''; const l = lingua(c) === 'pt' && c.pt.img; return endereco(l ? c.pt.img : c.img, l ? c.pt.ver : c.ver, tam, lado); };
export const semImagemPt = (c) => idioma.geral === 'pt' && !(c.pt && c.pt.img);
export const simbolo = (k) => `https://svgs.scryfall.io/card-symbols/${encodeURIComponent(k.replace(/\//g, ''))}.svg`;
export const pecas = (t) => String(t || '').split(/(\{[^}]+\})/).filter(Boolean).map((x) => { const k = x[0] === '{' ? x.slice(1, -1) : ''; return { pip: !!k, txt: !k, k, t: x, src: k ? simbolo(k) : '', name: k }; });
export const custo = (c) => pecas((c.custo || '').split(' // ')[0]).filter((x) => x.pip);
export const simbolos = (t) => (String(t).match(/\{[^}]+\}/g) || []).map((x) => x.slice(1, -1));
export const estat = (c) => { if (c.pow !== undefined) return ['', `${c.pow}/${c.tou}`]; if (c.loy !== undefined) return ['Lealdade', String(c.loy)]; if (c.def !== undefined) return ['Defesa', String(c.def)]; return null; };

// ---- páginas da carta em outros sites
// a impressão que está na tela: a portuguesa pode ser de outra coleção, com outra arte e raridade
export const impressao = (c) => { const p = lingua(c) === 'pt' && c.pt.img && c.pt.set ? c.pt : c, col = db.info?.colecoes?.[p.set]; return { set: p.set, num: p.num, rar: p.rar, artista: p.artista, nome: col?.[1] || c.setNome, icone: p.set ? `https://svgs.scryfall.io/sets/${col?.[0] || p.set}.svg` : '', lang: p === c ? '' : '/pt' }; };
// a mesma carta com a imagem e os dados de outra impressão
export const comVersao = (c, x) => { const o = { img: x.i, ver: x.v, set: x.s, num: x.u, rar: x.r < 0 ? 4 : x.r, artista: x.a }; return { ...c, ...o, usd: x.p || 0, eur: 0, setNome: x.n, pt: c.pt && { ...c.pt, ...o } }; };
// a versão escolhida para um deck ou uma coleção: guardada em "ver", com a imagem, a coleção e o artista
export const guardaVersao = (x) => ({ i: x.i, v: x.v, a: x.a, s: x.s, n: x.n, u: x.u, r: x.r });
export const vestir = (c, x) => x ? comVersao(c, x) : c;
export const arteDe = (d, c) => d.art?.[c.id] || d.ver?.[c.id] || { i: c.img, v: c.ver, a: c.artista };
export const noScryfall = (c) => { const p = impressao(c); return `https://scryfall.com/card/${p.set}/${encodeURIComponent(p.num)}${p.lang}`; };
// página da carta na Liga Magic. As de duas faces vão pela busca, com o nome da frente
export const naLiga = (c) => { const n = c.nome.split(' // '); return `https://www.ligamagic.com.br/?view=cards/${n.length > 1 ? 'search' : 'card'}&card=${encodeURIComponent(n[0])}`; };
export const noEdhrec = (c) => 'https://edhrec.com/route/?cc=' + encodeURIComponent(c.nome.split(' // ')[0]);

// ---- regras de construção
// o Brawl do site é o oficial, de 60 cartas do Standard; no Scryfall ele se chama standardbrawl
export const legalEm = (c, f) => { const i = FORMATOS.indexOf(f === 'Brawl' ? 'standardbrawl' : f.toLowerCase()); return i < 0 ? 'l' : c.legal[i]; };
const NOMEF = { commander: 'Commander', oathbreaker: 'Oathbreaker', standardbrawl: 'Brawl', standard: 'Standard', pioneer: 'Pioneer', modern: 'Modern', legacy: 'Legacy', vintage: 'Vintage', pauper: 'Pauper', duel: 'Duel Commander', paupercommander: 'Pauper Commander', predh: 'PreDH', premodern: 'Premodern', historic: 'Historic', timeless: 'Timeless', brawl: 'Brawl do Arena' };
const comLetra = (c, x) => Object.keys(NOMEF).filter((f) => c.legal[FORMATOS.indexOf(f)] === x).map((f) => NOMEF[f]);
// banida de verdade; carta que só não saiu em nenhuma coleção do formato não entra na lista
export const proibidaEm = (c) => comLetra(c, 'b');
export const restritaEm = (c) => comLetra(c, 'r').filter((f) => f === 'Vintage' || f === 'Timeless');
export const DO_SITE = ['Commander', 'Oathbreaker', 'Brawl'];
export const naoVale = (c, fmt) => !c.ficha && ['b', 'n'].includes(legalEm(c, fmt));
const NUM = { seven: 7, nine: 9 };
export const maximo = (c) => { if (c.basico) return 999; const m = c.texto.match(/A deck can have (any number of|up to (\w+)) cards named/i); return !m ? 1 : m[2] ? NUM[m[2].toLowerCase()] || 9 : 999; };
// Commander: criatura lendária; Veículo ou Espaçonave lendários com poder e resistência; carta que diz que pode ser
// comandante; ou lendária que é criatura fora do campo (Grist). Brawl aceita planeswalker lendário. Oathbreaker pede planeswalker
export const podeLiderar = (c, fmt) => {
  if (c.ficha) return false; const t = c.frente; if (fmt === 'Oathbreaker') return /Planeswalker/.test(t); if (/can be your commander/i.test(c.texto)) return true; if (!/Legendary/.test(t)) return false;
  return /Creature/.test(t) || (/Vehicle|Spacecraft/.test(t) && c.pow !== undefined) || (fmt === 'Brawl' && /Planeswalker/.test(t)) || /isn't on the battlefield, it's a[^.]* creature/i.test(c.texto);
};
// que tipo de Parceiro a carta tem: o comum (''), o de grupo ("Survivors") ou nenhum (null). "Partner with" é outra regra
const parceiro = (x) => { const g = x.texto.match(/^Partner\s?[—–-]\s?([^(\n]+)/m); if (g) return g[1].trim().toLowerCase(); if (/^Friends forever/im.test(x.texto)) return 'friends forever'; return /^Partner(?! with)/m.test(x.texto) || (x.chaves.includes('Partner') && !/Partner with/.test(x.texto)) ? '' : null; };
export const fazPar = (a, b, fmt) => {
  if (fmt === 'Oathbreaker') return /Instant|Sorcery/.test(b.frente) || /Instant|Sorcery/.test(a.frente); const pa = parceiro(a), w = (x, y) => x.texto.includes('Partner with ' + y.nome), bg = (x, y) => /Choose a Background/i.test(x.texto) && /Background/.test(y.tipo), dr = (x, y) => /Doctor's companion/i.test(x.texto) && /Time Lord Doctor/.test(y.tipo);
  return (pa !== null && pa === parceiro(b)) || w(a, b) || w(b, a) || bg(a, b) || bg(b, a) || dr(a, b) || dr(b, a);
};
export const grupo = (c) => { const t = c.frente; if (c.ficha) return 'Extras'; if (/Creature/.test(t)) return 'Criaturas'; if (/Planeswalker/.test(t)) return 'Planeswalkers'; if (/Battle/.test(t)) return 'Batalhas'; if (/Land/.test(t)) return 'Terrenos'; if (/Instant|Sorcery/.test(t)) return 'Mágicas'; if (/Artifact/.test(t)) return 'Artefatos'; if (/Enchantment/.test(t)) return 'Encantamentos'; return 'Outras'; };
export const GRUPOS = ['Criaturas', 'Mágicas', 'Artefatos', 'Encantamentos', 'Planeswalkers', 'Batalhas', 'Terrenos', 'Outras'];
export const tipos = (c) => (c.tipo.replace(/ \/\/ /g, ' ').split(' ').filter((x) => TIPOPT[x]));
export const subtipos = (c) => c.subs || (c.subs = [...new Set(c.tipo.split(' // ').flatMap((x) => (x.split(' — ')[1] || '').split(' ')).filter(Boolean))]);
export const cabe = (c, ident) => [...c.ident].every((k) => ident.includes(k));

// extra que a pessoa inventou: "x:Marcador de veneno"
const proprias = new Map();
export function carta(id) {
  const c = db.porId.get(id); if (c || !String(id).startsWith('x:')) return c;
  if (!proprias.has(id)) proprias.set(id, { i: -1, id, img: '', ver: 0, nome: id.slice(2), custo: '', mv: 0, tipo: 'Extra', frente: 'Extra', texto: '', cores: '', ident: '', gera: '', chaves: [], rar: 0, artista: '', set: '', setNome: '', num: '', data: '', legal: '', rank: 1e6, fichas: [], ficha: true, propria: true, fun: 'S', funs: '', nregras: 0 });
  return proprias.get(id);
}
