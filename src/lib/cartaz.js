// Imagens 9:16 para compartilhar e PDF com uma imagem por página.
import { nome, endereco, simbolo, carta, imagem } from './cartas.js';
import { itens, total, TAMANHO, identidade } from './decks.js';
import { mao, partida } from './simulacao.js';
import { numeros } from '../telas/Deck.jsx';
import { fimTxt } from '../telas/Simulacao.jsx';

const LG = '"League Gothic", Impact, sans-serif', SM = '"Sometype Mono", monospace', CS = '"Libre Caslon Condensed", Georgia, serif', W = 1080, H = 1920, P = 48;
const fontes = () => Promise.all(['400 90px "League Gothic"', '400 24px "Sometype Mono"', '700 24px "Sometype Mono"', '400 23px "Libre Caslon Condensed"'].map((f) => document.fonts.load(f).catch(() => 0)));
const guarda = new Map();
const foto = (src) => { if (!guarda.has(src)) guarda.set(src, new Promise((ok) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => { guarda.delete(src); ok(null); }; i.src = src; })); return guarda.get(src); };
function base(t) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const tx = (s, x, y, f, z, c, al = 'left', mx) => { g.font = f === 'T' ? `400 ${z}px ${LG}` : f === 'S' ? `400 ${z}px ${CS}` : `${f} ${z}px ${SM}`; g.fillStyle = c; g.textAlign = al; g.fillText(s, x, y, mx); return g.measureText(s).width; };
  box(0, 0, W, H, t.bg); const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, t.a); gr.addColorStop(1, t.b); box(0, 0, W, 12, gr);
  const cobre = (i, x, y, w, h, fy = .25) => { if (!i) { box(x, y, w, h, t.raise); return; } const e = Math.max(w / i.width, h / i.height), sw = w / e, sh = h / e; g.drawImage(i, (i.width - sw) / 2, (i.height - sh) * fy, sw, sh, x, y, w, h); };
  return { cv, g, box, tx, cobre, hl: (y) => box(0, y, W, 2, t.line), vl: (x, y, h) => box(x, y, 2, h, t.line) };
}
const lider = (d) => d.cmd.map((c) => nome(carta(c))).join(' + ') || d.name || 'Deck';

export async function cartaz(a, d) {
  await fontes(); const t = a.tema(), { cv, g, box, tx, cobre, hl, vl } = base(t), N = numeros(d), { med } = a.jogo(d), id = [...identidade(d)], pc = (v) => Math.round(v * 100) + '%', L = d.cmd.map(carta).filter((c) => c && c.img);
  const [artes, simb] = await Promise.all([Promise.all((d.art?.capa ? [d.art.capa] : L).map((c) => { const x = d.art?.capa || d.art?.[c.id] || { i: c.img, v: c.ver }; return foto(endereco(x.i, x.v, 'art_crop')); })), Promise.all(id.map((k) => foto(simbolo(k))))]);
  const pip = (i, x, y, r) => simb[i] ? g.drawImage(simb[i], x - r, y - r, r * 2, r * 2) : tx(id[i], x, y + r * .4, '700', r, t.text, 'center'), tit = (s, x, y) => tx(s.toUpperCase(), x, y, 'T', 74, t.text);
  const pal = lider(d).toUpperCase().split(' '); let z = 230, ln;
  for (; z > 60; z -= 6) { g.font = `400 ${z}px ${LG}`; ln = ['']; pal.forEach((w) => { const c = ln[ln.length - 1], n = c ? c + ' ' + w : w; if (g.measureText(n).width > 600 && c) ln.push(w); else ln[ln.length - 1] = n; }); if (ln.length * z * .94 <= 390 && ln.every((l) => g.measureText(l).width <= 604)) break; }
  const top = 12 + (408 - ln.length * z * .94) / 2; ln.forEach((l, i) => tx(l, P, top + z * .86 + i * z * .94, 'T', z, t.text)); vl(690, 12, 408); const wa = 388 / Math.max(1, artes.length); if (artes.length) artes.forEach((i, k) => cobre(i, 692 + k * wa, 12, wa, 408)); hl(420);
  const fw = Math.max(232, P * 2 + id.length * 74 - 10); id.forEach((k, i) => pip(i, P + 32 + i * 74, 476, 32)); vl(fw, 420, 112); const w1 = tx(String(total(d)), fw + 32, 508, 'T', 92, t.text); const w2 = tx('/' + TAMANHO[d.fmt], fw + 42 + w1, 506, '400', 30, t.muted), xv = fw + 74 + w1 + w2; vl(xv, 420, 112); tx(d.name || d.fmt, 1032, 487, '700', 32, t.text, 'right', 1000 - xv); hl(532);
  tit('Curva', P, 622); tx('média ' + N.media, 1032, 614, '400', 28, t.muted, 'right'); const mx = Math.max(...N.curva.map((b) => b.v), 1); N.curva.forEach((b, i) => { const w = 119, x = P + i * (w + 4.57), h = Math.max(3, b.v / mx * 212); box(x, 902 - h, w, h, t.a); tx(String(b.v), x + w / 2, 888 - h, '700', 28, t.text, 'center'); tx(b.k, x + w / 2, 938, '400', 26, t.muted, 'center'); }); hl(964);
  vl(540, 964, 706); hl(1322); tit('Cores', P, 1052); const pas = Math.min(104, 180 / Math.max(1, N.cores.length)), hb = Math.min(24, pas * .3); N.cores.forEach((c, i) => { const y = 1084 + i * pas; pip(i, P + 26, y + pas * .4, Math.min(26, pas * .38)); [[c.pede, t.a], [c.tem, t.b]].forEach(([v, k], j) => { const yy = y + j * (hb + Math.min(10, pas * .1)); box(120, yy, 300, hb, t.raise); box(120, yy, 300 * v, hb, k); tx(pc(v), 500, yy + hb * .87, '700', Math.min(25, hb + 1), t.text, 'right'); }); });
  [['cartas', t.a, 48], ['terrenos', t.b, 210]].forEach(([s, c, x]) => { box(x, 1286, 18, 18, c); tx(s, x + 28, 1303, '400', 24, t.muted); });
  const bars = (l, x, y, gap) => { const m = Math.max(...l.map((b) => b[1]), 1); l.forEach(([s, v], i) => { tx(s, x, y + i * gap, '400', 24, t.text, 'left', 190); box(x + 200, y - 20 + i * gap, Math.max(3, 200 * v / m), 22, t.b); tx(String(v), x + 444, y + i * gap, '700', 24, t.text, 'right'); }); };
  tit('Funções', 588, 1052); bars(N.funcoes, 588, 1106, 33); tit('Tipos', P, 1410); bars(N.tipos.slice(0, 7), P, 1460, Math.min(42, 200 / Math.max(1, N.tipos.length)));
  tit('Terrenos', 588, 1410); tx('por turno', 1032, 1404, '400', 24, t.muted, 'right'); N.queda.forEach((b, i) => { const x = 588 + i * 56, h = 150 * b.v; box(x, 1630 - h, 52, h, t.a); tx(String(Math.round(b.v * 100)), x + 26, 1620 - h, '700', 21, t.text, 'center'); tx(String(b.k), x + 26, 1657, '400', 21, t.muted, 'center'); }); hl(1670);
  [['Comandante', med.cmd > 15 ? '—' : 'T' + med.cmd, 'mediana'], ['Mana', med.mana5, 'turno 5'], ['Travado', med.travou + '%', 'turno 4'], ['Vivo', med.vivo + '%', 'turno 10']].forEach(([x, b, c], i) => { const q = i * 270; if (i) vl(q, 1670, 180); tx(x, q + 32, 1712, '400', 24, t.text); tx(b, q + 32, 1804, 'T', 96, t.text); tx(c, q + 32, 1836, '400', 22, t.muted); }); hl(1850);
  const ar = d.art?.capa ? d.art.capa.a : L.map((c) => (d.art?.[c.id] || { a: c.artista }).a).filter(Boolean).join(', '); tx(d.fmt, P, 1896, '700', 26, t.text); tx((ar ? 'ilustração: ' + ar + ' · ' : '') + 'estimativa de 500 partidas', 1032, 1896, '400', 20, t.muted, 'right', 760); return cv;
}

export async function cartazPartida(a, d, i, n) {
  await fontes(); const t = a.tema(), s = a.state.sim, { B, med, mao: atual } = a.jogo(d), { cv, g, box, tx, cobre, hl } = base(t); let m = i ? 0 : s.mull, h = i ? mao(B, s.hs + i, 0) : atual; const nt = () => h.mao.filter((x) => x.terreno).length; if (i) while ((nt() < 2 || nt() > 5) && m < 3) h = mao(B, s.hs + i, ++m);
  const G = partida(B, h, s.gs + i, s.opp, s.forca), T = G.T, teto = B.vida * 1.1, fotos = await Promise.all(h.mao.map((x) => foto(imagem(x.c, 'normal'))));
  let z = 128; const nm = lider(d).toUpperCase(); for (; z > 44; z -= 4) { g.font = `400 ${z}px ${LG}`; if (g.measureText(nm).width <= 780) break; } tx(nm, P, 78 + z * .4, 'T', z, t.text); tx(`${i + 1}/${n}`, 1032, 128, 'T', 110, t.a, 'right'); hl(168);
  tx('MÃO', P, 236, 'T', 60, t.text); tx(nt() + ' terrenos' + (m ? ', mulligan ' + m : ''), 1032, 230, '400', 26, t.muted, 'right'); fotos.forEach((f, k) => { const w = 132, x = P + k * (w + 10), hh = w * 680 / 488; g.save(); g.beginPath(); g.roundRect(x, 262, w, hh, 7); g.clip(); cobre(f, x, 262, w, hh, 0); g.restore(); if (!f) tx(nome(h.mao[k].c), x + 8, 330, 'S', 19, t.text, 'left', w - 16); }); hl(474);
  tx('VIDA', P, 542, 'T', 60, t.text); [['partida', t.a, 640], ['média', t.muted, 830]].forEach(([q, c, x]) => { box(x + 60, 518, 34, 5, c); tx(q, x + 106, 528, '400', 24, t.muted); });
  const X = (k) => 96 + 936 / 15 * (k + .5), Y = (v) => 800 - v / teto * 226; [0, B.vida / 2, B.vida].forEach((v) => { box(96, Y(v), 936, 2, t.line); tx(String(v), 80, Y(v) + 8, '400', 22, t.muted, 'right'); });
  const lin = (l, c, w, dd) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dd); g.beginPath(); l.forEach((v, k) => k ? g.lineTo(X(k), Y(v)) : g.moveTo(X(k), Y(v))); g.stroke(); g.setLineDash([]); }; lin(med.vida, t.muted, 3, [8, 8]); lin(T.map((x) => x.vida), t.a, 6, []); T.forEach((x, k) => box(X(k) - 7, Y(x.vida) - 7, 14, 14, t.a));
  const mm = Math.max(...T.map((x) => x.mana), 1); T.forEach((x, k) => { const q = x.mana / mm * 70, w = 936 / 15 - 6, u = x.mana ? x.usou / x.mana : 0; box(X(k) - w / 2, 916 - q, w, q, t.soft); box(X(k) - w / 2, 916 - q * u, w, q * u, t.b); tx(String(x.mana), X(k), 908 - q, '700', 20, t.text, 'center'); }); tx('mana', 80, 914, '400', 20, t.muted, 'right'); hl(934);
  const corta = (v, w, q) => { g.font = `400 ${q}px ${CS}`; if (g.measureText(v).width <= w) return v; while (v.length && g.measureText(v + '…').width > w) v = v.slice(0, -1); return v.replace(/[\s,.;]+$/, '') + '…'; }, R = (1758 - 936) / 15;
  T.forEach((x, k) => { const y = 936 + k * R; if (k) box(P, y, W - 2 * P, 1, t.line); tx(String(x.t), P, y + 43, 'T', 46, t.text); tx(String(x.vida), 146, y + 38, '700', 26, x.vida < (k ? T[k - 1].vida : B.vida) ? t.a : t.muted, 'center'); const eu = x.eu.join('. ').replace(/Conjura o comandante, /g, 'Comandante ').replace(/Conjura /g, '').replace(/Baixa /g, '').replace('Sem terreno para baixar', 'Sem terreno'), el = x.eles.filter((v) => /você|sua|seu|destrói|anula/.test(v)).join('. '); tx(corta(eu, 836, 25), 196, y + (el ? 24 : 35), 'S', 25, t.text); if (el) tx(corta(el, 836, 22), 196, y + 48, 'S', 22, t.muted); }); hl(1760);
  const [e1, e2] = fimTxt(G).split(/: |, com /); tx(e1.toUpperCase(), P, 1833, 'T', 72, t.a); if (G.fim && G.fim !== 'vitória' && e2) tx(e2, 1032, 1822, '400', 24, t.text, 'right', 560); hl(1862); tx(d.name || d.fmt, P, 1901, '700', 24, t.text, 'left', 520); tx('partida simulada, estimativa', 1032, 1901, '400', 22, t.muted, 'right'); return cv;
}

export function pdf(cvs) {
  const o = []; let s = '%PDF-1.4\n'; const add = (x) => { o.push(s.length); s += o.length + ' 0 obj\n' + x + '\nendobj\n'; }, pg = 'q 540 0 0 960 0 0 cm /I Do Q';
  add('<< /Type /Catalog /Pages 2 0 R >>'); add('<< /Type /Pages /Kids [' + cvs.map((_, i) => 3 + i * 3 + ' 0 R').join(' ') + '] /Count ' + cvs.length + ' >>');
  cvs.forEach((cv, i) => { const b = atob(cv.toDataURL('image/jpeg', .93).split(',')[1]); add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 540 960] /Resources << /XObject << /I ${4 + i * 3} 0 R >> >> /Contents ${5 + i * 3} 0 R >>`); add(`<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${b.length} >>\nstream\n${b}\nendstream`); add(`<< /Length ${pg.length} >>\nstream\n${pg}\nendstream`); });
  const x = s.length, n = o.length + 1; s += `xref\n0 ${n}\n0000000000 65535 f \n` + o.map((v) => String(v).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`; const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], { type: 'application/pdf' });
}
export { itens };
