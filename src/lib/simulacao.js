// Simulação: primeira mão, partida de 15 turnos e a média de muitas partidas. É uma estimativa: lê custo, cor, tipo, função e poder, não o texto inteiro.
import { simbolos, nome } from './cartas.js';
import { lideres, itens } from './decks.js';
const rng = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const semente = (n) => (n * 48271 + 12345) % 4294967296;
const mistura = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PAL = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, a: 1, x: 2 };
const lida = new Map();
export function peca(c) {
  if (lida.has(c.id)) return lida.get(c.id); const x = c.texto.toLowerCase(), t = c.frente, n = Number(c.pow);
  const cor = simbolos(c.custo.split(' // ')[0]).filter((k) => /^[WUBRG]$/.test(k)), cr = /Creature/.test(t), compra = x.match(/draw (a|two|three|four|five|six|seven|x) cards?/);
  const p = { c, terreno: c.terreno, gera: c.gera, virado: c.terreno && /enters (the battlefield )?tapped(?! unless)/.test(x), mv: Math.max(0, Math.round(c.mv)) + (c.custo.includes('{X}') ? 2 : 0), cor, criatura: cr, perm: !/Instant|Sorcery/.test(t), pow: Number.isFinite(n) ? n : cr ? 2 : 0, fun: c.fun, mana: c.fun === 'A' ? (/\{t\}: add \{c\}\{c\}/.test(x) ? 2 : 1) : 0, compra: compra ? (/whenever|at the beginning/.test(x) ? 1 : PAL[compra[1]] || 1) : c.fun === 'C' ? 1 : 0 };
  lida.set(c.id, p); return p;
}
export const VIDA = { Commander: 40, Oathbreaker: 20, Brawl: 30 };
// no Brawl, a dois a vida é 25, e dano de comandante não elimina
export const pecas = (d, opp = 3) => ({ vida: d.fmt === 'Brawl' && opp === 1 ? 25 : VIDA[d.fmt] || 40, dano21: d.fmt !== 'Brawl', cmd: lideres(d).filter((c) => !/Instant|Sorcery/.test(c.frente)).map(peca), grim: itens(d).slice(d.cmd.length).flatMap(({ c, q }) => Array(q).fill(peca(c))) });
export function mao(B, sem, mull) {
  const g = mistura(B.grim.slice(), rng(semente(sem * 101 + mull * 7 + 1))), h = g.splice(0, 7), dev = Math.max(0, mull - 1);
  for (let i = 0; i < Math.min(dev, 6) && h.length; i++) { const L = h.filter((x) => x.terreno).length, k = h.map((x, j) => [j, L > 4 ? (x.terreno ? 99 : 0) : x.terreno ? -1 : x.mv]).sort((a, b) => b[1] - a[1])[0][0]; g.push(...h.splice(k, 1)); }
  return { mao: h, grim: g };
}
export const OPONENTES = [['Téo', 'agressivo'], ['Nara', 'trituração'], ['Ivo', 'controle']];
export function partida(B, ini, gs, nOp, forca) {
  const r = rng(semente(gs * 37 + 5)), grim = mistura(ini.grim.slice(), r), h = ini.mao.slice(), T = [], N = (p) => nome(p.c), cmds = B.cmd.map((p) => ({ p, taxa: 0, on: false }));
  let vida = B.vida, terr = [], pedras = 0, mesa = [], tCmd = 0, anula = null, moidas = 0, dc = {}, fim = '';
  const F = OPONENTES.slice(0, nOp).map(([n, k]) => ({ n, k, vida: B.vida, mao: 7, terr: 0, ped: 0, mesa: [], taxa: 0, on: false }));
  const compra = (n) => { for (let i = 0; i < n; i++) { if (!grim.length) { fim = fim || 'sem cartas no grimório'; return; } h.push(grim.shift()); } };
  const morre = (v) => { const k = cmds.find((x) => x.p === v); if (k) { k.on = false; k.taxa += 2; } };
  for (let t = 1; t <= 15 && !fim; t++) {
    const eu = [], eles = []; compra(1); if (fim) { T.push({ t, vida, mana: terr.length + pedras, usou: 0, eu: ['Tenta comprar e não há cartas'], eles, terr: terr.length }); break; }
    const ls = h.filter((x) => x.terreno); let novo = null;
    if (ls.length) { const tem = terr.map((x) => x.gera).join(''); novo = ls.find((x) => [...x.gera].some((k) => k !== 'C' && !tem.includes(k)) && !(t > 1 && x.virado)) || ls.find((x) => !x.virado) || ls[0]; h.splice(h.indexOf(novo), 1); terr.push(novo); eu.push('Baixa ' + N(novo)); } else eu.push('Sem terreno para baixar');
    const mana = terr.length + pedras - (novo && novo.virado ? 1 : 0); let m = mana;
    const ok = (p, ex = 0) => p.mv + ex <= m && p.cor.every((k) => terr.some((l) => l.gera.includes(k)) || pedras > 1), atk = mesa.slice();
    for (let g = 0; g < 9; g++) {
      const k = cmds.find((x) => !x.on && ok(x.p, x.taxa)); if (k) { m -= k.p.mv + k.taxa; k.on = true; tCmd = tCmd || t; mesa.push(k.p); eu.push('Conjura o comandante, ' + N(k.p)); continue; }
      const alvo = F.some((f) => f.vida > 0 && f.mesa.length), pode = h.filter((x) => !x.terreno && ok(x) && !(x.fun === 'R' && !x.perm && !alvo) && !(x.fun === 'L' && F.reduce((n, f) => n + f.mesa.length, 0) < mesa.length + 3)); if (!pode.length) break;
      const w = (x) => x.mv + (x.fun === 'A' ? (t < 5 ? 10 : -3) : 0), c = pode.sort((a, b) => w(b) - w(a))[0]; h.splice(h.indexOf(c), 1); m -= c.mv;
      if (anula) { eu.push(anula + ' anula ' + N(c)); anula = null; continue; } eu.push('Conjura ' + N(c)); if (c.criatura) mesa.push(c);
      if (c.fun === 'A') { if (c.perm) pedras += c.mana; else { const i = grim.findIndex((x) => x.terreno); if (i >= 0) terr.push(grim.splice(i, 1)[0]); } }
      if (c.compra) compra(Math.min(c.compra, 7));
      if (c.fun === 'L') { F.forEach((f) => { f.mesa.forEach((b) => { if (b.com) { f.on = false; f.taxa += 2; } }); f.mesa = []; }); mesa.filter((x) => x !== c).forEach(morre); mesa = mesa.filter((x) => x === c); eu[eu.length - 1] += ' e limpa a mesa'; }
      else if (c.fun === 'R') { const x = F.filter((f) => f.vida > 0).flatMap((f) => f.mesa.map((b) => [f, b])).sort((u, v) => v[1].p - u[1].p)[0]; if (x) { const [f, b] = x; f.mesa.splice(f.mesa.indexOf(b), 1); if (b.com) { f.on = false; f.taxa += 2; } eu[eu.length - 1] += ' e tira ' + (b.com ? 'o comandante' : 'a criatura ' + b.p + '/' + b.p) + ' de ' + f.n; } }
    }
    const vivos = F.filter((f) => f.vida > 0), A = atk.filter((c) => mesa.includes(c));
    if (vivos.length && A.length) { const f = vivos.slice().sort((a, b) => a.mesa.length - b.mesa.length || a.vida - b.vida)[0], pb = Math.min(0.75, f.mesa.length * 0.13), d = A.reduce((n, c) => n + (r() < 0.75 && r() > pb ? Math.max(0, c.pow) : 0), 0); if (d > 0) { f.vida -= d; eu.push('Ataca ' + f.n + ' e causa ' + d + ' de dano'); if (f.vida <= 0) eu.push(f.n + ' está fora do jogo'); } }
    // oponentes: terreno, mana do turno, conjurações na curva, e só ataca quem já estava na mesa
    F.filter((f) => f.vida > 0).forEach((f) => {
      if (fim) return; const diz = [], riv = F.filter((x) => x !== f && x.vida > 0), emMim = () => !riv.length || r() < [0.22, 0.32, 0.48][forca];
      f.mao++; if (r() < (t < 4 ? 0.95 : t < 7 ? 0.75 : 0.45)) { f.terr++; f.mao--; } if (t > 3 && r() < 0.25) f.mao++; if (t > 1 && t < 6 && f.terr > 1 && r() < 0.2) { f.ped++; f.mao--; }
      f.mesa = f.mesa.filter((b) => b.com || r() > 0.14); const prontas = f.mesa.slice(), cc = f.k === 'agressivo' ? 4 : 5, novas = []; let mm = f.terr + f.ped;
      for (let g = 0; g < 3 && mm > 0; g++) {
        if (!f.on && mm >= cc + f.taxa) { mm -= cc + f.taxa; f.on = true; f.mesa.push({ p: cc, com: true }); diz.push('conjura o comandante ' + cc + '/' + cc); continue; } if (f.mao < 1) break; f.mao--;
        const x = r(), od = { agressivo: [0.8, 0.2, 0, 0], 'trituração': [0.35, 0.15, 0.5, 0], controle: [0.4, 0.3, 0, 0.3] }[f.k];
        if (mm >= 5 && f.k === 'controle' && mesa.length > 3 && r() < 0.45) { mm -= 5; diz.push('limpa a mesa, e você perde ' + mesa.length + ' criaturas'); mesa.forEach(morre); mesa = []; f.mesa = f.mesa.filter((b) => b.com); continue; }
        if (mm >= 2 && x > 1 - od[3]) { if (emMim() && !anula) { anula = f.n; diz.push('guarda mana para anular algo seu'); } break; }
        if (mm >= 2 && od[2] && x > 1 - od[2]) { const c = Math.min(mm, 2 + Math.floor(r() * 4)); mm -= c; if (emMim()) { const n = Math.min(grim.length, c + Math.floor(r() * 2)); grim.splice(0, n); moidas += n; diz.push('tritura ' + n + ' cartas suas'); } continue; }
        if (mm >= 2 && x > 1 - od[2] - od[1] - od[3]) { mm -= Math.min(mm, 3); if (mesa.length && emMim()) { const v = mesa.slice().sort((a, b) => b.mv - a.mv)[0]; mesa.splice(mesa.indexOf(v), 1); morre(v); diz.push('destrói ' + N(v)); } continue; }
        const c = Math.max(1, Math.min(7, mm - Math.floor(r() * 2))), p = c === 1 ? 1 : c - (r() < 0.45 ? 1 : 0); mm -= c; f.mesa.push({ p }); novas.push(p + '/' + p);
      }
      if (novas.length) diz.unshift('conjura ' + (novas.length > 1 ? 'criaturas ' : 'uma criatura ') + novas.join(' e '));
      const at = prontas.filter((b) => f.mesa.includes(b) && r() < (f.k === 'agressivo' ? 0.7 : 0.42) * [0.75, 1, 1.25][forca]);
      if (at.length) {
        if (emMim()) { const pb = Math.min(0.7, mesa.length * 0.15), ac = at.filter(() => r() > pb), n = ac.reduce((a, b) => a + b.p, 0), com = ac.find((b) => b.com), w = at.length === 1 ? (at[0].com ? 'o comandante' : 'uma criatura ' + at[0].p + '/' + at[0].p) : at.length + ' criaturas';
          if (n) { vida = Math.max(0, vida - n); diz.push('ataca você com ' + w + ' e causa ' + n + ' de dano' + (com ? at.length > 1 ? ', ' + com.p + ' do comandante' : ' de comandante' : '')); } else diz.push('ataca você com ' + w + ', e você bloqueia');
          if (com) { dc[f.n] = (dc[f.n] || 0) + com.p; if (B.dano21 && dc[f.n] >= 21) fim = '21 de dano do comandante de ' + f.n; } if (!vida) fim = fim || 'vida zerada por ' + f.n; }
        else { const q = riv[Math.floor(r() * riv.length)], n = at.reduce((a, b) => a + (r() < 0.55 ? b.p : 0), 0); if (n) { q.vida -= n; diz.push(q.vida > 0 ? 'ataca ' + q.n : 'elimina ' + q.n); } }
      }
      if (diz.length) eles.push(f.n + ' ' + (diz.length > 1 ? diz.slice(0, -1).join(', ') + ' e ' : '') + diz[diz.length - 1]);
    });
    if (h.length > 7) { h.sort((a, b) => a.mv - b.mv); h.length = 7; }
    T.push({ t, vida, mana, usou: mana - m, eu, eles, terr: terr.length }); if (!fim && F.every((f) => f.vida <= 0)) fim = 'vitória';
  }
  return { T, fim, tCmd, moidas };
}
export function media(B, nOp, forca, N = 500) {
  const G = []; for (let i = 0; i < N; i++) { let k = 0, h = mao(B, 9000 + i, 0); const n = () => h.mao.filter((x) => x.terreno).length; while ((n() < 2 || n() > 5) && k < 2) h = mao(B, 9000 + i, ++k); G.push(partida(B, h, 700 + i, nOp, forca)); }
  const em = (g, t) => g.T[t - 1], ct = G.map((g) => g.tCmd || 99).sort((a, b) => a - b)[Math.floor(N / 2)], vivo = (g, t) => g.fim === 'vitória' || !g.fim || g.T.length > t;
  return { vida: Array.from({ length: 15 }, (_, i) => G.reduce((n, g) => n + (em(g, i + 1) ? em(g, i + 1).vida : g.fim === 'vitória' ? g.T[g.T.length - 1].vida : 0), 0) / N), cmd: ct, travou: Math.round(G.filter((g) => em(g, 4) && em(g, 4).terr < 3).length / N * 100), vivo: Math.round(G.filter((g) => vivo(g, 10)).length / N * 100), mana5: (G.reduce((n, g) => n + (em(g, 5) ? em(g, 5).mana : 0), 0) / N).toFixed(1).replace('.', ',') };
}
const comb = (n, k) => { if (k < 0 || k > n) return 0; let x = 1; for (let i = 0; i < k; i++) x = x * (n - i) / (i + 1); return x; };
export const hiper = (N, K, n, k) => comb(N, n) ? comb(K, k) * comb(N - K, n - k) / comb(N, n) : 0;
