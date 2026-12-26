// Copiar imagem e texto, e salvar arquivos.
import { nome, linha, regras, lingua, imagem } from './cartas.js';

const HIF = / [—–-] /;
export function textoDaCarta(c, formatado = false, face) {
  const l = lingua(c), n = nome(c, l), cu = (c.custo || '').split(' // ')[0], est = c.pow !== undefined ? ` (${c.pow}/${c.tou})` : c.loy !== undefined ? ` (Lealdade ${c.loy})` : c.def !== undefined ? ` (Defesa ${c.def})` : '';
  const a = n + (cu ? ' ' + cu : ''), b = linha(c, l).replace(HIF, ' — ') + est, t = regras(c, l), corpo = t ? '\n\n"' + t + '"' : '';
  return formatado ? ` *${a}* \n _${b}_ ${corpo}` : `${a}\n${b}${corpo}`;
}
export async function copiarTexto(txt) {
  try { await navigator.clipboard.writeText(txt); return true; } catch {
    const e = document.createElement('textarea'); e.value = txt; e.style.cssText = 'position:fixed;opacity:0'; document.body.append(e); e.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} e.remove(); return ok;
  }
}
// a promessa vai direto para o ClipboardItem: o Safari só aceita assim
export async function copiarPng(blob) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); return true; } catch { return false; } }
export const copiarCarta = (c, lado) => copiarPng(fetch(imagem(c, 'png', lado), { mode: 'cors' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }));
export function salvarArquivo(blob, nomeArq) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nomeArq.replace(/[\\/:*?"<>|]/g, ' ').trim(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }
export const canvasPng = (cv) => new Promise((ok, erro) => cv.toBlob((x) => x ? ok(x) : erro(new Error('sem imagem')), 'image/png'));
