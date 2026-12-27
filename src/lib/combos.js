// Combos do deck: compara a lista com os do Commander Spellbook, aqui mesmo no aparelho.
export const PEDACOS = 512;
export const pedacoDe = (id) => { let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return h % PEDACOS; };
const daBase = (n) => import('./cartas.js').then((x) => x.json('combos/' + n + '.json'));
let pLista; const pPassos = new Map();
export const lista = () => (pLista ||= daBase('lista').then((x) => { if (!x.v?.length) throw new Error('vazia'); return x; }).catch((e) => { pLista = null; throw e; }));
export const passos = (id) => { const k = pedacoDe(id); if (!pPassos.has(k)) pPassos.set(k, daBase(k).catch((e) => { pPassos.delete(k); throw e; })); return pPassos.get(k).then((x) => x[id]); };
export const endereco = (id) => 'https://commanderspellbook.com/combo/' + encodeURIComponent(id) + '/';

// tem: Map posição da carta → cópias no deck. cmd: posições dos comandantes. pode(posição): a carta cabe no deck?
export function procura({ v }, tem, cmd, pode) {
  const prontos = [], falta = new Map();
  for (const x of v) {
    let f = -1, ruim = false; const c = x[1];
    for (let i = 0; i < c.length; i++) { const k = c[i]; let preciso = 1; for (let j = 0; j < i; j++) if (c[j] === k) preciso++; if ((tem.get(k) || 0) < preciso) { if (f >= 0) { ruim = true; break; } f = k; } }
    if (ruim || (x[4] && !x[4].every((k) => cmd.includes(k)))) continue;
    if (f < 0) prontos.push(x); else if (pode(f)) falta.has(f) ? falta.get(f).push(x) : falta.set(f, [x]);
  }
  // a carta que libera mais combos vem primeiro
  return { prontos, falta: [...falta].map(([k, l]) => ({ k, l })).sort((a, b) => b.l.length - a.l.length) };
}

// os resultados mais comuns em português; os outros ficam como no original
const PT = { 'Infinite colored mana': 'Mana colorida infinita', 'Infinite colorless mana': 'Mana incolor infinita', 'Infinite mana': 'Mana infinita', 'Infinite damage': 'Dano infinito', 'Infinite combat damage': 'Dano de combate infinito', 'Infinite lifegain': 'Vida infinita', 'Infinite lifeloss': 'Perda de vida infinita', 'Infinite card draw': 'Compra infinita', 'Infinite draw triggers': 'Gatilhos de compra infinitos', 'Infinite turns': 'Turnos infinitos', 'Infinite combat phases': 'Combates infinitos', 'Infinite mill': 'Mill infinito', 'Infinite self-mill': 'Mill próprio infinito', 'Infinite ETB': 'Entradas em campo infinitas', 'Infinite LTB': 'Saídas de campo infinitas', 'Infinite death triggers': 'Gatilhos de morte infinitos', 'Infinite sacrifice triggers': 'Gatilhos de sacrifício infinitos', 'Infinite storm count': 'Storm infinito', 'Infinite magecraft triggers': 'Magecraft infinito', 'Infinite landfall triggers': 'Aterragem infinita', 'Infinite lifegain triggers': 'Gatilhos de ganho de vida infinitos', 'Infinite creature tokens': 'Fichas de criatura infinitas', 'Infinite creature tokens with haste': 'Fichas de criatura com ímpeto infinitas', 'Infinite tokens': 'Fichas infinitas', 'Infinite Treasure tokens': 'Tesouros infinitos', 'Infinite untap of creatures you control': 'Desvirar suas criaturas sem limite', 'Infinite looting': 'Comprar e descartar sem limite', 'Infinite rummaging': 'Descartar e comprar sem limite', 'Infinite blinking': 'Blink infinito', 'Infinite power': 'Poder infinito', 'Infinitely large creature': 'Criatura infinitamente grande', 'Infinitely large creature until end of turn': 'Criatura infinita até o fim do turno', 'Infinite +1/+1 counters on creatures you control': 'Marcadores +1/+1 infinitos nas suas criaturas', 'Win the game': 'Vence o jogo', 'Lock': 'Trava o jogo', 'Exile your library': 'Exila o próprio grimório', 'Draw the game': 'Empata o jogo', 'Each opponent loses the game': 'Todos os oponentes perdem', 'Target opponent loses the game': 'Um oponente perde', 'Target player loses the game': 'Um jogador perde' };
export const resultado = (t, pt) => !pt ? t : PT[t] || (t.startsWith('Near-infinite ') && PT['Infinite ' + t.slice(14)] ? PT['Infinite ' + t.slice(14)].replace(/ infinit\w+$/, '') + ', quase sem limite' : t);
export const ZONA = { H: 'na mão', B: 'em campo', C: 'na zona de comando', E: 'no exílio', G: 'no cemitério', L: 'no grimório' };
