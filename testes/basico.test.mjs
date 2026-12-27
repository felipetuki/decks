import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, mkdirSync, mkdtempSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { grava } from './ficticio.mjs';

const raiz = new URL('..', import.meta.url).pathname, pasta = mkdtempSync(join(tmpdir(), 'decks-'));
mkdirSync(pasta + '/scripts'); mkdirSync(pasta + '/public'); cpSync(raiz + 'scripts/cartas.mjs', pasta + '/scripts/cartas.mjs');
await grava(pasta + '/fonte', 300); execFileSync('gzip', [pasta + '/fonte/all_cards.jsonl', pasta + '/fonte/art_tags.jsonl']);
execFileSync('node', [pasta + '/scripts/cartas.mjs'], { env: { ...process.env, DADOS_LOCAIS: pasta + '/fonte' } });
const J = (n) => JSON.parse(readFileSync(`${pasta}/public/dados/${n}.json`)), M = await import('../src/lib/cartas.js'), { db } = M; M.monta(J('cartas'), J('pt'), J('info')); const J2 = { t: J('funcoes'), cache: new Map() }; const RG = JSON.parse(readFileSync(`${pasta}/public/dados/regras/${M.db.porNome.get('blood artist').id.slice(0, 2)}.json`)); rmSync(pasta, { recursive: true });
const D = await import('../src/lib/decks.js'), Q = await import('../src/lib/consulta.js'), S = await import('../src/lib/simulacao.js'), X = await import('../src/lib/dados.js'), C = await import('../src/lib/copiar.js');
const c = (n) => db.porNome.get(M.semAcento(n)), acha = (q, ctx) => { const r = Q.consulta(q, ctx); assert.deepEqual(r.warn, [], q); return db.todas.filter(r.fn).map((x) => x.nome); };

test('dados: português, fichas, função e dupla face', () => {
  assert.equal(c('Elfos de Llanowar').nome, 'Llanowar Elves'); assert.equal(c('Delver of Secrets').verso, true); assert.equal(db.todas[c('Garruk Wildspeaker').fichas[0]].nome, 'Beast');
  assert.deepEqual(['Sol Ring', 'Damnation', "Assassin's Trophy", 'Harmonize', 'Forest'].map((n) => c(n).fun), ['A', 'L', 'R', 'C', 'T']);
});
test('links da Liga Magic', () => { assert.match(M.naLiga(c('Sol Ring')), /cards\/card&card=Sol%20Ring$/); assert.match(M.naLiga(c('Delver of Secrets')), /cards\/search&card=Delver%20of%20Secrets$/); });
test('busca com sintaxe', () => {
  assert.deepEqual(acha('!"Sol Ring"'), ['Sol Ring']); assert.deepEqual(acha('t:squirrel t:legendary'), ['Chatterfang, Squirrel General']); assert.ok(acha('id:bg t:legendary').includes('Meren of Clan Nel Toth')); assert.ok(!acha('id:bg').includes('Counterspell'));
  assert.deepEqual(acha('(t:dragon or t:rat) -t:enchantment r>=rare name:s').filter((n) => !/^Card/.test(n)).sort(), ['Relentless Rats', 'Shivan Dragon']); assert.ok(acha('o:/deals \\d+ damage/').includes('Llanowar Wastes')); assert.deepEqual(acha('is:partner'), ['Tymna the Weaver', 'Thrasios, Triton Hero']); assert.deepEqual(acha('banned:oathbreaker'), ['Sol Ring']);
  assert.ok(acha('dragão').includes('Shivan Dragon')); assert.deepEqual(acha('is:gamechanger'), ['Fierce Guardianship']); assert.ok(Q.consulta('cube:x').warn.length);
});
test('limite de cópias e comandantes', () => {
  assert.deepEqual(['Sol Ring', 'Forest', 'Relentless Rats', 'Seven Dwarves'].map((n) => M.maximo(c(n))), [1, 999, 999, 7]);
  assert.ok(M.podeLiderar(c('Meren of Clan Nel Toth'), 'Commander')); assert.ok(!M.podeLiderar(c('Garruk Wildspeaker'), 'Commander')); assert.ok(M.podeLiderar(c('Garruk Wildspeaker'), 'Oathbreaker')); assert.ok(M.fazPar(c('Tymna the Weaver'), c('Thrasios, Triton Hero'), 'Commander')); assert.ok(!M.fazPar(c('Tymna the Weaver'), c('Meren of Clan Nel Toth'), 'Commander'));
});
test('importar e exportar', () => {
  const L = D.lerLista('Commander\n1 Meren of Clan Nel Toth (C15) 49 *CMDR*\n\nDeck\n1x Sol Ring #Rápida #!Favorita\n20 Floresta\n1 Delver of Secrets\n2 Nada Existe\n1 Harmonize [Compra cartas]\nSideboard\n1 Counterspell');
  assert.deepEqual(L.cmd, [c('Meren of Clan Nel Toth').id]); assert.deepEqual(L.itens.map((x) => [x.c.nome.slice(0, 6), x.q]), [['Meren ', 1], ['Sol Ri', 1], ['Forest', 20], ['Delver', 1], ['Harmon', 1]]); assert.deepEqual(L.miss, ['Nada Existe']); assert.deepEqual(L.tags.map((t) => [t.name, t.todos]), [['Rápida', false], ['Favorita', true], ['Compra cartas', false]]);
  const d = D.novoDeck({ name: 'Raiz', cmd: L.cmd, cards: [[c('Sol Ring').id, 1], [c('Forest').id, 10]] }), P = D.plano(d, L.itens, 'soma'), de = (n) => P.find((x) => x.c === c(n)); assert.equal(de('Forest').para, 30); assert.equal(de('Sol Ring').para, 1); assert.ok(de('Meren of Clan Nel Toth').lider); assert.equal(D.plano(d, L.itens, 'troca').find((x) => x.c === c('Forest')).para, 20);
  for (const modo of ['tipo', 'funcao', 'simples']) { const v = D.lerLista(D.escreverLista(d, { modo })); assert.equal(v.itens.reduce((n, x) => n + x.q, 0), 12, modo); assert.deepEqual(v.miss, []); if (modo !== 'simples') { assert.deepEqual(v.cmd, d.cmd); assert.equal(v.titulo, 'Raiz'); } }
});
test('texto copiado', () => {
  const e = c('Llanowar Elves'); assert.equal(C.textoDaCarta(e), 'Llanowar Elves {G}\nCreature — Elf Druid (1/1)\n\n"{T}: Add {G}."'); assert.equal(C.textoDaCarta(e, true), ' *Llanowar Elves {G}* \n _Creature — Elf Druid (1/1)_ \n\n"{T}: Add {G}."');
  M.idioma.geral = 'pt'; assert.equal(C.textoDaCarta(e), 'Elfos de Llanowar {G}\nCriatura — Elfo Druida (1/1)\n\n"{T}: Adicione {G}."'); assert.equal(C.textoDaCarta(c('Harmonize')).split('\n')[0], 'Harmonize {2}{G}{G}'); M.idioma.geral = 'en';
});
test('simulação', () => {
  const d = D.novoDeck({ cmd: [c('Meren of Clan Nel Toth').id], cards: [[c('Forest').id, 20], [c('Swamp').id, 17], ...db.todas.filter((x) => M.cabe(x, 'BG') && !x.ficha && !x.terreno && x.nome !== 'Meren of Clan Nel Toth').slice(0, 62).map((x) => [x.id, 1])] }); assert.equal(D.total(d), 100);
  const B = S.pecas(d), h = S.mao(B, 1, 0), g = S.partida(B, h, 1, 3, 1), m = S.media(B, 3, 1); assert.equal(h.mao.length, 7); assert.equal(h.grim.length, 92); assert.ok(g.T.length >= 5 && g.T.every((x) => x.usou <= x.mana)); assert.ok(m.cmd >= 4 && m.cmd < 9, 'comandante no turno ' + m.cmd); assert.equal(S.mao(B, 1, 2).mao.length, 6);
});
test('planilha: ida, volta e junção', () => {
  const m = c('Meren of Clan Nel Toth').id, s = c('Sol Ring').id, d = { ...X.vazio(), decks: [D.novoDeck({ id: 'a', name: '=Raiz', cmd: [m], cards: [[s, 1]], extras: ['x:Veneno'], note: 'oi', at: 5 })], own: { [s]: 2 }, saved: [s, m], notes: { [s]: 'boa' }, tags: [{ id: 't', name: 'Combo', deck: 'a' }], tagged: { t: [s] } };
  const f = X.achatar(d), ab = X.paraAbas(f); assert.ok(X.iguais(X.deAbas(ab), f)); assert.deepEqual(X.achatar(X.montar(f)), f);
  ab.Cartas.push(['=Raiz', 'forest', '12', '', '', '']); ab['Coleção'].push(['Damnation', '1', '']); const v = X.deAbas(ab); assert.equal(v['c/a/' + c('Forest').id], 12); assert.equal(v['o/' + c('Damnation').id], 1);
  const cel = { ...f, 'o/z': 3 }, pc = { ...f }; delete pc['n/' + s]; const j = X.juntar(f, cel, pc); assert.equal(j['o/z'], 3); assert.equal(j['n/' + s], undefined);
  ab.Cartas.push(['=Raiz', 'Carta Inventada', '1', '', '', '']); const w = X.deAbas(ab); assert.equal(w['c/a/?Carta Inventada'], 1); assert.ok(X.paraAbas(w).Cartas.some((l) => l[1] === 'Carta Inventada' && l[5] === ''));
});

test('cartas parecidas', async () => {
  const { similares, comparar } = await import('../src/lib/similares.js'), F = J2; db.funcoes = F; const n = (nm, o) => similares(c(nm), o).filter((x) => !/^Card /.test(x.c.nome)).map((x) => x.c.nome), top = (nm, k, o) => n(nm, o).slice(0, k).sort();
  assert.deepEqual(top("Night's Whisper", 2, { ident: 'BG' }), ['Ancient Craving', 'Sign in Blood']); assert.ok(!n("Night's Whisper", { ident: 'BG' }).includes('Divination')); assert.ok(top('Murder', 3).includes("Hero's Downfall")); assert.equal(n('Cultivate')[0], "Kodama's Reach"); assert.equal(n('Llanowar Elves')[0], 'Elvish Mystic'); assert.ok(top('Lightning Bolt', 2).includes('Shock')); assert.equal(n('Sol Ring')[0], 'Worn Powerstone');
  let r = comparar(c('Divination'), c('Concentrate')); assert.ok(r.forte && !r.barata); assert.deepEqual([r.bom, r.ruim], [['compra 2→3'], ['+1 mana']]); r = comparar(c('Murder'), c('Doom Blade')); assert.ok(r.barata); assert.deepEqual(r.bom, ['−1 mana']); r = comparar(c('Lightning Bolt'), c('Shock')); assert.deepEqual(r.ruim, ['dano 3→2']); assert.ok(comparar(c('Murder'), c('Assassinate')).ruim.includes('mais lenta')); assert.deepEqual(comparar(c('Worn Powerstone'), c('Sol Ring')).bom, ['−2 mana']);
  assert.ok(!n('Harmonize', { fora: [c('Concentrate').id], ident: 'GU' }).includes('Concentrate')); db.funcoes = null;
});

test('símbolo da coleção segue a impressão mostrada', () => {
  const e = c('Shivan Dragon'); let p = M.impressao(e); assert.deepEqual([p.icone, p.rar], ['https://svgs.scryfall.io/sets/mh2.svg', 2]); M.idioma.geral = 'pt'; p = M.impressao(e); assert.deepEqual([p.icone, p.rar, p.nome, p.artista], ['https://svgs.scryfall.io/sets/dmu.svg', 0, 'Coleção Brasileira', 'Artista PT']); assert.equal(M.noScryfall(e), 'https://scryfall.com/card/ptb/9/pt'); assert.equal(M.impressao(c('Harmonize')).rar, 2); M.idioma.geral = 'en';
});

test('versão anterior, diferença, talvez e compras', () => {
  const id = (n) => c(n).id, h = 3600e3, d = D.novoDeck({ cmd: [id('Meren of Clan Nel Toth')], cards: [[id('Forest'), 5], [id('Murder'), 1]], at: 1000 });
  let o = D.comAnterior(d, { cards: [[id('Forest'), 6]] }, 1000 + h / 2); assert.equal(o.ant, undefined); o = D.comAnterior(d, { cards: [[id('Forest'), 6], [id('Harmonize'), 1]] }, 1000 + 2 * h); assert.deepEqual(o.ant.cards, d.cards); assert.equal(o.ant.em, 1000); assert.deepEqual(D.comAnterior(d, { note: 'x' }, 9 * h), { note: 'x' });
  const n = { ...d, ...o }, f = D.diferenca(n, D.comoDeck(n, n.ant)); assert.deepEqual([f.soA.map((x) => [x.c.nome, x.q]), f.soB.map((x) => x.c.nome), f.iguais], [[['Harmonize', 1], ['Forest', 1]], ['Murder'], 6]);
  const L = D.lerLista('1 Sol Ring\n\nMaybeboard\n1 Harmonize\n1 Divination [Maybeboard]'); assert.deepEqual(L.talvez, [id('Harmonize'), id('Divination')]); assert.equal(L.itens.length, 1); assert.deepEqual(D.lerLista(D.escreverLista({ ...d, talvez: L.talvez })).talvez, L.talvez);
  const e = D.novoDeck({ cards: [[id('Murder'), 1], [id('Sol Ring'), 1]] }), k = D.compras([d, e], { [id('Sol Ring')]: 1 }); assert.deepEqual(k.l.map((x) => [x.c.nome, x.q]).sort(), [['Meren of Clan Nel Toth', 1], ['Murder', 2]]); assert.equal(k.usd, 4.5); assert.equal(D.compras([d, e], {}, true).l.find((x) => x.c === c('Murder')).q, 1);
  const g = X.achatar({ ...X.vazio(), decks: [{ ...n, name: 'Raiz', talvez: L.talvez, chave: [id('Murder'), id('Meren of Clan Nel Toth')], metas: { T: 36 } }] }); assert.ok(X.iguais(X.deAbas(X.paraAbas(g)), g)); assert.deepEqual(X.achatar(X.montar(g)), g);
});
test('diagnóstico com a receita de Commander', async () => {
  const G = await import('../src/lib/diagnostico.js'), p = (n) => G.papel(c(n), 'BG'), id = (n) => c(n).id;
  assert.deepEqual(['Forest', 'Command Tower', 'Woodland Cemetery', 'Golgari Guildgate', 'Verdant Catacombs', 'Evolving Wilds', 'Overgrown Tomb', 'Llanowar Wastes', 'Bojuka Bog', "Rogue's Passage"].map(p), ['uma', 'duas', 'duas', 'duas', 'duas', 'duas', 'duas', 'duas', 'util', 'util']);
  assert.deepEqual(['Woodland Cemetery', 'Golgari Guildgate', 'Overgrown Tomb', 'Bojuka Bog', 'Verdant Catacombs'].map((n) => G.virado(c(n))), [false, true, false, true, false]);
  const d = D.novoDeck({ cmd: [id('Meren of Clan Nel Toth')], cards: [[id('Forest'), 10], [id('Swamp'), 10], [id('Bojuka Bog'), 1], [id('Command Tower'), 1], [id('Murder'), 1], [id('Damnation'), 1], [id('Sol Ring'), 1], [id('Harmonize'), 1]] }), r = G.diagnostico(d), v = (l, k) => l.find((x) => x.k === k && !x.sub);
  assert.deepEqual(r.geral.slice(0, 5).map((x) => [x.k, x.n, x.meta]), [['T', 22, 38], ['A', 1, 12], ['C', 1, 12], ['R', 1, 12], ['L', 1, 6]]); assert.deepEqual(['uma', 'duas', 'util', 'virados'].map((k) => v(r.base, k).n), [20, 1, 1, 1]); assert.equal(v(r.base, 'virados').ruim, false); assert.equal(r.base.filter((x) => x.sub).reduce((n, x) => n + x.meta, 0), 20); assert.equal(r.base.find((x) => x.cor === 'B').peso, 63);
  assert.deepEqual(G.linhaDo({ ...d, chave: [id('Murder'), id('Harmonize'), id('Shivan Dragon')] }, { tipo: 'K' }).cartas.map((x) => x.c.nome), ['Murder', 'Harmonize']); assert.equal(G.linhaDo(d, { tipo: 'K' }).n, 0);
  assert.equal(G.diagnostico({ ...d, fmt: 'Oathbreaker' }), null); assert.equal(G.diagnostico({ ...d, metas: { T: 20 } }).geral[0].ruim, false); const s = G.sugestoes(d, { k: 'duas' }).map((x) => x.nome); assert.ok(s.includes('Overgrown Tomb') && !s.includes('Bayou') && !s.includes('Command Tower') && s.at(-1) === 'Golgari Guildgate'); assert.equal(G.sugestoes(d, { k: 'R' }, { [id("Hero's Downfall")]: 1 })[0].nome, "Hero's Downfall"); assert.deepEqual(G.sugestoes(d, { k: 'uma', cor: 'B' }).map((x) => x.nome), ['Swamp']);
});

test('esclarecimentos vêm em pedaços', () => { const b = c('Blood Artist'); assert.equal(b.nregras, 2); assert.equal(RG[b.id].length, 2); assert.equal(c('Murder').nregras, 0); });

test('desfazer e refazer guardam três passos', () => {
  const id = c('Sol Ring').id, d0 = { ...X.vazio(), decks: [D.novoDeck({ id: 'a', name: 'Raiz' })] }, poe = (d, q) => ({ ...d, decks: d.decks.map((k) => ({ ...k, cards: q ? [[id, q]] : [] })) }), E = [d0]; let h = { atras: [], frente: [] };
  for (const q of [1, 2, 3, 4]) { const n = poe(E.at(-1), q); h = X.anotar(h, X.mudanca(E.at(-1), n)); E.push(n); } assert.equal(h.atras.length, 3);
  let d = E.at(-1); while (h.atras.length) { d = X.aplicarMudanca(d, h.atras.pop().p, 0); } assert.deepEqual(d.decks[0].cards, [[id, 1]]);
  // o que chegou do outro aparelho no meio do caminho continua lá
  const p = X.mudanca(E[1], E[2]), veio = { ...E[2], own: { [id]: 7 } }, v = X.aplicarMudanca(veio, p, 0); assert.deepEqual([v.decks[0].cards, v.own], [[[id, 1]], { [id]: 7 }]); assert.deepEqual(X.aplicarMudanca(v, p, 1).decks[0].cards, [[id, 2]]);
  h = X.anotar({ atras: [], frente: [] }, { 'n/x': [null, 'a'] }, 'n/x', 100); h = X.anotar(h, { 'n/x': ['a', 'ab'] }, 'n/x', 900); assert.deepEqual(h.atras.map((x) => x.p), [{ 'n/x': [null, 'ab'] }]); assert.equal(X.anotar(h, {}), h);
});
test('keywords: todas as das regras de 6/11/2026, sem repetir e com busca', async () => {
  const P = await import('../src/lib/palavras.js'), n = (q, g) => P.procurar(q, g).map((x) => x.en), R702 = 'Deathtouch,Defender,Double strike,Enchant,Equip,First strike,Flash,Flying,Haste,Hexproof,Indestructible,Intimidate,Landwalk,Lifelink,Protection,Reach,Shroud,Trample,Vigilance,Ward,Banding,Rampage,Cumulative upkeep,Flanking,Phasing,Buyback,Shadow,Cycling,Echo,Horsemanship,Fading,Kicker,Flashback,Madness,Fear,Morph,Amplify,Provoke,Storm,Affinity,Entwine,Modular,Sunburst,Bushido,Soulshift,Splice,Offering,Ninjutsu,Epic,Convoke,Dredge,Transmute,Bloodthirst,Haunt,Replicate,Forecast,Graft,Recover,Ripple,Split second,Suspend,Vanishing,Absorb,Aura swap,Delve,Fortify,Frenzy,Gravestorm,Poisonous,Transfigure,Champion,Changeling,Evoke,Hideaway,Prowl,Reinforce,Conspire,Persist,Wither,Retrace,Devour,Exalted,Unearth,Cascade,Annihilator,Level up,Rebound,Umbra armor,Infect,Battle cry,Living weapon,Undying,Miracle,Soulbond,Overload,Scavenge,Unleash,Cipher,Evolve,Extort,Fuse,Bestow,Tribute,Dethrone,Hidden agenda,Outlast,Prowess,Dash,Exploit,Menace,Renown,Awaken,Devoid,Ingest,Myriad,Surge,Skulk,Emerge,Escalate,Melee,Crew,Fabricate,Partner,Undaunted,Improvise,Aftermath,Embalm,Eternalize,Afflict,Ascend,Assist,Jump-start,Mentor,Afterlife,Riot,Spectacle,Escape,Companion,Mutate,Encore,Boast,Foretell,Demonstrate,Daybound,Nightbound,Disturb,Decayed,Cleave,Training,Compleated,Reconfigure,Blitz,Casualty,Enlist,Read ahead,Ravenous,Squad,Space sculptor,Visit,Prototype,Living metal,More Than Meets the Eye,For Mirrodin!,Toxic,Backup,Bargain,Craft,Disguise,Solved,Plot,Saddle,Spree,Freerunning,Gift,Offspring,Impending,Exhaust,Max speed,Start your engines!,Harmonize,Mobilize,Job select,Tiered,Station,Warp,Infinity,Mayhem,Web-slinging,Firebending,Sneak,Increment,Paradigm,Power-up,Teamwork,Storied,Beam me up'.split(',');
  assert.deepEqual(R702.filter((x) => P.palavra(x)?.g !== 'hab'), []); const k = P.PALAVRAS.map((x) => x.k); assert.equal(new Set(k).size, k.length, 'repetidas: ' + k.filter((x, i) => k.indexOf(x) !== i)); assert.ok(P.PALAVRAS.every((x) => x.def && x.def.length < 175), P.PALAVRAS.filter((x) => !x.def || x.def.length >= 175).map((x) => x.en).join()); assert.ok(P.comuns.every(Boolean));
  assert.equal(n('fly')[0], 'Flying'); assert.equal(n('voar')[0], 'Flying'); assert.equal(n('impeto')[0], 'Haste'); assert.equal(n('ward')[0], 'Ward'); assert.ok(n('exilar').length > 5); assert.deepEqual(n('zzz'), []); assert.ok(n('', 'termo').includes('Treasure')); assert.equal(P.palavra('Forestwalk').en, 'Landwalk'); assert.equal(P.palavra('Basic landcycling').en, 'Cycling'); assert.equal(P.palavra('Hexproof from').en, 'Hexproof'); console.log('total', P.PALAVRAS.length);
});

test('Brawl oficial: 60 cartas do Standard', () => {
  const id = (n) => c(n).id, d = D.novoDeck({ fmt: 'Brawl', cmd: [id('Garruk Wildspeaker')], cards: [[id('Forest'), 59]] }); assert.equal(D.TAMANHO.Brawl, 60); assert.deepEqual(D.avisos(d), []); assert.ok(M.podeLiderar(c('Garruk Wildspeaker'), 'Brawl'));
  const x = { ...c('Sol Ring'), legal: 'lblnllllll' }; assert.deepEqual([M.legalEm(x, 'Brawl'), M.legalEm(x, 'brawl')], ['n', 'l']); assert.deepEqual([S.pecas(d, 1).vida, S.pecas(d, 3).vida, S.pecas(d).dano21, S.pecas({ ...d, fmt: 'Commander' }).dano21], [25, 30, false, true]);
});

test('proibida: só onde foi banida, e restrita à parte', () => {
  const x = c('Sol Ring'); assert.deepEqual([M.proibidaEm(x), M.restritaEm(x)], [['Oathbreaker', 'Legacy'], ['Vintage']]); assert.deepEqual(['Commander', 'Oathbreaker', 'Brawl'].map((f) => M.naoVale(x, f)), [false, true, true]); assert.deepEqual(M.proibidaEm(c('Counterspell')), ['Commander']); assert.deepEqual(M.proibidaEm(c('Murder')), []); assert.equal(M.naoVale(c('Beast'), 'Brawl'), false);
});
test('nome de carta ganha do nome de uma face; parecidas respeitam o alvo', async () => {
  const base = { x: '', t: 'Instant', m: '{1}{B}{B}', c: 3, C: 'B', I: 'B', L: 'l'.repeat(16), r: 0, R: 'R' }, k = (n, o) => ({ ...base, o: 'id-' + n, n, ...o });
  const antes = { ...db }; db.porNome = new Map(); db.porId = new Map(); db.funcoes = null;
  M.monta([k('Frente // Verso', { f: [{ n: 'Frente' }, { n: 'Verso' }] }), k('Verso'), k('Mata', { x: 'Destroy target creature.' }), k('Derruba', { x: 'Destroy target creature with flying.', c: 2 }), k('Rasga', { x: 'Destroy target creature.', c: 2, t: 'Sorcery' }), k('Enferruja', { x: 'Destroy target artifact.' }), k('Vezes', { x: 'Destroy target creature with mana value X.', m: '{X}{B}', c: 1 })], { sub: {}, c: [] }, {});
  assert.equal(c('Verso').nome, 'Verso'); assert.equal(c('Frente').nome, 'Frente // Verso');
  const { similares } = await import('../src/lib/similares.js'), r = similares(c('Mata')), n = r.map((x) => x.c.nome);
  assert.equal(n[0], 'Rasga'); assert.ok(!n.includes('Enferruja') || n.indexOf('Enferruja') > n.indexOf('Derruba')); assert.deepEqual(r.find((x) => x.c.nome === 'Derruba').ruim, ['alvo restrito']); assert.ok(!r.find((x) => x.c.nome === 'Vezes')?.barata);
  Object.assign(db, antes);
});
test('coleções de salvas vão e voltam da planilha', () => {
  const s = c('Sol Ring').id, h = c('Harmonize').id, d = { ...X.vazio(), saved: [s, h], listas: [{ id: 'abc', name: 'Trocas' }, { id: 'abd', name: 'Vazia', compra: true }], naLista: { compras: [h], abc: [h, s] }, qtd: { compras: { [h]: 3 } } };
  const v = X.montar(X.deAbas(X.paraAbas(X.achatar(d)))); assert.deepEqual([v.saved, v.listas, v.naLista, v.qtd], [d.saved, d.listas, d.naLista, d.qtd]);
  assert.deepEqual(X.montar(X.deAbas({ Salvas: [['Carta', 'Ordem', 'id_carta'], ['Sol Ring', '1', s]] })).saved, [s]);
  const m = X.montar(X.deAbas({ Salvas: [['Carta', 'Lista'], ['Sol Ring', 'compras'], ['Harmonize', 'Minha lista']] })); assert.deepEqual([m.naLista.compras, m.listas[0].name], [[s], 'Minha lista']);
  assert.deepEqual(D.compras([D.novoDeck({ cards: [[s, 1], [h, 1]] })], { [h]: 1 }).l.map((x) => [x.c.id, x.q]), [[s, 1]]);
});
test('toda keyword tem explicação nos dois idiomas', async () => {
  const P = await import('../src/lib/palavras.js'), { EM_INGLES } = await import('../src/lib/palavras-en.js'), en = EM_INGLES.trim().split('\n').map((l) => l.split('|'));
  assert.deepEqual(P.PALAVRAS.filter((x) => !en.some((y) => y[0] === x.en)).map((x) => x.en), []); assert.equal(en.length, P.PALAVRAS.length); assert.ok(en.every((y) => y.length === 2 && y[1].length > 8));
  const f = P.palavra('Flying'); assert.match(P.explica(f, 'en'), /^Can be blocked/); assert.match(P.explica(f, 'pt'), /^Só pode/); assert.equal(P.nomeDe(f, 'pt'), 'Voar'); assert.ok(P.procurar('graveyard').length > 20 && P.procurar('cemitério').length > 20);
});
test('quem pode ser comandante', () => {
  const k = (tipo, texto = '', o = {}) => ({ nome: 'X', frente: tipo, tipo, texto, chaves: [], ...o }), P = (t, x, o, f = 'Commander') => M.podeLiderar(k(t, x, o), f);
  assert.ok(P('Legendary Creature — Elf')); assert.ok(P('Legendary Artifact — Vehicle', '', { pow: '3' })); assert.ok(P('Legendary Planeswalker — Teferi', 'Teferi can be your commander.')); assert.ok(P('Legendary Planeswalker — Grist', "As long as Grist isn't on the battlefield, it's a 1/1 Insect creature in addition to its other types."));
  for (const t of ['Creature — Elf', 'Legendary Planeswalker — Jace', 'Legendary Enchantment', 'Legendary Enchantment — Background', 'Legendary Artifact', 'Legendary Artifact — Spacecraft', 'Legendary Land', 'Legendary Sorcery']) assert.ok(!P(t), t);
  assert.ok(!P('Legendary Creature', '', { ficha: true })); assert.ok(P('Legendary Planeswalker — Jace', '', {}, 'Brawl')); assert.ok(!P('Legendary Creature', '', {}, 'Oathbreaker'));
  const c1 = (x, n = 'A') => k('Legendary Creature', x, { nome: n, chaves: ['Partner'] }), par = (a, b) => M.fazPar(a, b, 'Commander');
  assert.ok(par(c1('Partner (You can have two commanders if both have partner.)'), c1('Partner'))); assert.ok(!par(c1('Partner'), c1('Partner with B'))); assert.ok(par(c1('Partner with B'), c1('Partner with A', 'B'))); assert.ok(par(c1('Partner—Survivors (x)'), c1('Partner—Survivors'))); assert.ok(!par(c1('Partner—Survivors'), c1('Partner'))); assert.ok(!par(k('Legendary Creature'), k('Legendary Creature')));
});

test('versão escolhida vale por deck e por coleção, e volta igual da planilha', () => {
  const { vazio, achatar, montar, paraAbas, deAbas } = X;
  const x = { i: 'ab1', v: 7, a: 'Fulano', s: 'cmr', n: 'Legends', u: '12', r: 2 }, d = { ...vazio(), saved: ['c1'], naLista: { compras: ['c2'] }, verLista: { geral: { c1: x, sumiu: x }, compras: { c2: x } }, decks: [{ id: 'k1', name: 'A', fmt: 'Commander', cmd: ['c0'], cards: [['c1', 1]], extras: [], talvez: [], chave: [], ver: { c0: x, c1: x, fora: x }, at: 1 }] };
  const m = achatar(d); assert.deepEqual(Object.keys(m).filter((k) => k[0] === 'v').sort(), ['v/compras/c2', 'v/geral/c1', 'v/k1/c0', 'v/k1/c1']);
  const v = montar(m); assert.deepEqual(v.decks[0].ver, { c0: x, c1: x }); assert.deepEqual(v.verLista, { geral: { c1: x }, compras: { c2: x } });
  const w = deAbas(paraAbas(m)); for (const k in m) if (k[0] === 'v') assert.deepEqual(w[k], x, k);
});

test('boosters: gera, sorteia sem repetir, respeita os pesos e guarda à parte', async () => {
  const G = await import('../scripts/boosters.mjs'), B = await import('../src/lib/boosters.js');
  const k = (s, n, w, f = false) => ({ set: s, number: String(n), weight: w, foil: f }), cartas = new Map([...Array(20)].map((_, i) => ['x:' + (i + 1), ['id' + i, 1, 'C' + i, i < 10 ? 0 : i < 16 ? 1 : i < 19 ? 2 : 3, 'x', String(i + 1), '', i === 19 ? 'b' : '', 0]]));
  const um = { name: 'Xis Play Booster', code: 'x-play', set_code: 'x', set_name: 'Xis', boosters: [{ sheets: { c: 7, u: 3, r: 1 }, weight: 3 }, { sheets: { c: 6, u: 3, r: 1, f: 1 }, weight: 1 }], sheets: { c: { cards: [...Array(10)].map((_, i) => k('x', i + 1, 1)) }, u: { cards: [...Array(6)].map((_, i) => k('x', i + 11, 1)) }, r: { cards: [k('x', 17, 2), k('x', 18, 2), k('x', 19, 2), k('x', '20a', 1), k('x', 99, 5)] }, f: { cards: [k('x', 20, 1, true)] } } };
  assert.ok(G.vale(um)); assert.ok(!G.vale({ ...um, code: 'x-prerelease' })); assert.ok(!G.vale({ ...um, code: 'x-arena' })); assert.equal(G.rotulo(um), 'Play'); assert.equal(G.rotulo({ ...um, name: 'Xis Theme Booster Black' }), 'Theme Black');
  const falta = new Set(), S = JSON.parse(JSON.stringify(G.compacta([um], cartas, falta))); assert.deepEqual([...falta], ['x:99']);
  let sem = 7, mit = 0, foil = 0; const rnd = () => (sem = sem * 16807 % 2147483647) / 2147483647, N = 20000; for (let i = 0; i < N; i++) { const p = B.abre(S, 'x-play', rnd); assert.equal(p.length, 11); const nf = p.filter((c) => !c.f); assert.equal(new Set(nf.map((c) => c.n)).size, nf.length); if (p.some((c) => c.r === 3)) mit++; if (p.some((c) => c.f)) foil++; }
  const ch = Object.fromEntries(B.chances(S, 'x-play').map((x) => [x.nome, x])); assert.ok(Math.abs(foil / N - .25) < .015); assert.ok(Math.abs(mit / N - ch['Mítica'].um) < .015, mit / N + ' ' + ch['Mítica'].um); assert.ok(Math.abs(ch['Mítica'].um - (.75 / 7 + .25)) < 1e-9); assert.equal(ch.Rara.nome, 'Rara');
  const c = B.daLista(cartas.get('x:1')), [V, muda] = B.guarda({ cartas: new Map(), conta: {} }, 'x-play', [[{ ...c, f: 0 }, { ...c, f: 1 }, { ...c, f: 0 }]]); assert.equal(V.cartas.get('id0').q, 2); assert.equal(V.cartas.get('id0*').q, 1); assert.equal(muda.size, 2); assert.equal(V.conta['x-play'], 1); assert.equal(B.emTexto(1 / 7), '14%'); assert.equal(B.emTexto(1 / 40), '1 a cada 40');
});

test('filtros: cada marca restringe mais, e a carta precisa ter todas', async () => {
  const { filtra, alterna } = await import('../src/lib/filtro.js'), c = (tipo, cores, o = {}) => ({ tipo, cores, ident: cores, terreno: false, mv: 2, rar: 2, chaves: [], fun: 'B', funs: 'B', setNome: 'A', ...o });
  const F = (o, sel) => ({ cor: [], custo: [], rar: [], inv: [], marca: [], ...o, sel: { tipo: [], sub: [], fun: [], tags: [], chave: [], set: [], arte: [], ...sel } }), x = { tags: [], artes: [], tem: () => 0, salva: () => true, nota: () => false, chave: () => false };
  const ok = (f, k) => filtra(f, x).every((r) => r(k, 1)), len = c('Legendary Creature — Elf Druid', 'WBR'), cri = c('Creature — Elf Warrior', 'R'), inst = c('Legendary Instant', 'WB');
  const cl = F({}, { tipo: ['Creature', 'Legendary'] }); assert.deepEqual([len, cri, inst].map((k) => ok(cl, k)), [true, false, false]);
  const rbw = F({ cor: ['R', 'B', 'W'] }); assert.deepEqual([len, cri, inst].map((k) => ok(rbw, k)), [true, false, false]); assert.ok(ok(F({ cor: ['R'] }), cri)); assert.ok(ok(F({ cor: ['C'] }), c('Artifact', '')));
  assert.deepEqual([len, cri].map((k) => ok(F({}, { sub: ['Elf', 'Druid'] }), k)), [true, false]); assert.ok(ok(F({ rar: [2, 3], custo: ['2', '3'] }), len)); assert.ok(ok(F({}, { set: ['A', 'B'] }), len)); assert.ok(!ok(F({ marca: ['salvas', 'notas'] }), len));
  assert.ok(ok(F({}, { fun: ['A', 'C'] }), c('Sorcery', 'G', { fun: 'A', funs: 'AC' }))); assert.ok(!ok(F({}, { fun: ['A', 'C'] }), c('Sorcery', 'G', { fun: 'A', funs: 'A' })));
  assert.deepEqual(alterna(['R', 'B'], 'C', 'cor'), ['C']); assert.deepEqual(alterna(['C'], 'R', 'cor'), ['R']); assert.deepEqual(alterna(['tenho'], 'faltam', 'inv', false), ['faltam']); assert.deepEqual(alterna(['tenho'], 'faltam', 'inv', true), ['tenho', 'faltam']);
});

test('combos: lê o arquivo aos pedaços, acha os completos e o que falta', async () => {
  const G = await import('../scripts/combos.mjs'), K = await import('../src/lib/combos.js'), v = (id, uses, o = {}) => ({ id, status: 'OK', spoiler: false, uses: uses.map((u) => ({ card: { oracleId: u.replace('*', '') }, quantity: 1, mustBeCommander: u.endsWith('*'), zoneLocations: ['B'] })), produces: [{ feature: { name: 'Infinite mana', status: 'S' } }, { feature: { name: 'x', status: 'HU' } }], requires: [], popularity: 1, description: 'Diz "}" e \\ e [ ok', ...o });
  const doc = JSON.stringify({ timestamp: 'a', variants: [v('1', ['a', 'b']), v('2', ['a', 'c'], { requires: [{ quantity: 1, template: { name: 'T' } }] }), v('3', ['c', 'd']), v('4', ['a*', 'b']), v('5', ['a', 'zz']), v('6', ['a', 'b'], { status: 'D' }), v('7', ['a', 'd'])], aliases: [{ id: 'nao' }] });
  for (const t of [1, 3, 7, 50, 1e6]) { const l = []; for await (const x of G.objetos((async function* () { for (let i = 0; i < doc.length; i += t) yield doc.slice(i, i + t); })())) l.push(x); assert.deepEqual(l.map((x) => x.id), ['1', '2', '3', '4', '5', '6', '7'], 'pedaço ' + t); assert.equal(l[0].description, 'Diz "}" e \\ e [ ok'); }
  const pos = new Map([['a', 0], ['b', 1], ['c', 2], ['d', 3]]), n = new Map(), o = new Map(), l = JSON.parse(doc).variants.map((x) => G.enxuga(x, pos, n, o)).filter(Boolean).map((x) => x.l); assert.equal(l.length, 5); assert.deepEqual([...n.keys()], ['Infinite mana']); assert.deepEqual(l[1], ['2', [0, 2], [0], [0]]);
  const r = K.procura({ v: l }, new Map([[0, 1], [1, 1]]), [], (k) => k !== 3); assert.deepEqual(r.prontos.map((x) => x[0]), ['1']); assert.deepEqual(r.falta.map((x) => [x.k, x.l.map((y) => y[0])]), [[2, ['2']]]);
  assert.deepEqual(K.procura({ v: l }, new Map([[0, 1], [1, 1]]), [0], () => true).prontos.map((x) => x[0]), ['1', '4']); assert.equal(K.resultado('Infinite mana', true), 'Mana infinita'); assert.equal(K.resultado('Infinite mana', false), 'Infinite mana'); assert.equal(K.resultado('Near-infinite mana', true), 'Mana, quase sem limite');
});
