// Gestos na carta, no celular: tocar abre; segurar e soltar mostra os atalhos; segurar mais seleciona, e arrastar em seguida pega várias.
import { nome, maximo } from '../lib/cartas.js';
import { carta, podeComandar } from '../lib/decks.js';
import { guardada } from '../lib/dados.js';
import { arrasta } from './Selecao.jsx';
import { ArteCarta, Custo, Icone, Passo, Puxador } from './Pecas.jsx';

const ATALHO = 300, SELECAO = 650, FOLGA = 10;
let dedo = null;
// ao soltar o dedo, o navegador ainda manda um clique para o que estiver embaixo; este é ignorado
const engole = (e) => { e.preventDefault(); e.stopPropagation(); livre(); };
const livre = () => { removeEventListener('click', engole, true); removeEventListener('pointerdown', livre, true); };
const prende = () => { addEventListener('click', engole, true); addEventListener('pointerdown', livre, true); };
const solta = () => { if (dedo) { clearTimeout(dedo.t1); clearTimeout(dedo.t2); dedo.alvo.classList.remove('aperta'); } dedo = null; };
export const segura = (a, c) => a.m ? {
  onPointerDown: (e) => {
    solta(); if (!e.isPrimary || e.button) return; const alvo = e.currentTarget, sel = !!a.state.sel;
    const pega = () => { solta(); prende(); navigator.vibrate?.(18); arrasta(a, c.id, alvo); };
    dedo = { x: e.clientX, y: e.clientY, alvo, pronto: false, t1: sel ? 0 : setTimeout(() => { dedo.pronto = true; alvo.classList.add('aperta'); }, ATALHO), t2: setTimeout(pega, sel ? 400 : SELECAO) };
  },
  onPointerMove: (e) => { if (dedo && Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) > FOLGA) solta(); },
  onPointerUp: () => { const abre = dedo?.pronto; solta(); if (abre) { prende(); a.abrir('atalhos', { c: c.id }); } },
  onPointerCancel: solta, onContextMenu: (e) => e.preventDefault()
} : {};

export function Atalhos({ a, j }) {
  const c = carta(j.c), s = a.state, D = s.dados, d = s.page === 'deck' ? a.deck() : null; if (!c) return null;
  const lider = !!d && d.cmd.includes(c.id), q = d ? (d.cards.find((x) => x[0] === c.id) || [0, 0])[1] : 0, talvez = !!d && d.talvez.includes(c.id), extra = !!d && d.extras.includes(c.id), chave = !!d && (d.chave || []).includes(c.id), comum = !c.ficha && !c.propria;
  const faz = (fn) => () => { fn(); a.fechar(); }, vai = (t, o) => () => a.passar(t, { c: c.id, ...o });
  const L = [['info', 'Abrir', vai('ver')], ['marcar', 'Selecionar', () => a.selecionar(c.id)]];
  if (q && !lider) L.push(['lixo', 'Remover do deck', faz(() => a.tirar(d.id, c))]); else if (extra) L.push(['lixo', 'Remover do deck', faz(() => a.tiraExtra(d.id, c.id))]);
  if (d && !c.ficha) {
    if (podeComandar(d, c)) L.push(['coroa', d.fmt === 'Oathbreaker' && /Instant|Sorcery/.test(c.frente) ? 'Assinatura' : d.fmt === 'Oathbreaker' ? 'Oathbreaker' : 'Comandante', faz(() => a.comandar(d.id, c)), lider]);
    if ((q || lider) && !c.basico) L.push(['chave', 'Chave', faz(() => a.chave(d.id, c)), chave]);
    if (!lider && q < maximo(c) && !q) L.push(['mais', 'Pôr no deck', faz(() => a.porNoDeck(d.id, c))]);
    if (!lider && !c.basico) L.push(['talvez', 'Talvez', faz(() => q ? a.paraTalvez(d.id, c) : a.talvez(d.id, c)), talvez]);
  }
  L.push(['salvar', 'Salvar', vai('guardar'), guardada(D, c.id)]);
  if (comum) L.push(['carrinho', 'Comprar', faz(() => a.comprar('compras', [[c.id, 1]])), (D.naLista.compras || []).includes(c.id)]);
  L.push(['deck', d ? 'Outro deck' : 'Pôr em deck', vai('adicionar')]);
  if (comum && !c.basico) L.push(['similar', 'Similares', vai('similares')]);
  if (!c.propria) L.push(['copiar', 'Copiar', faz(() => a.copiarImg(a.veste(c)))]);
  const Conta = (i, t, passo) => <div class="f lb" style="height:52px"><span class="f x1" style="padding-left:16px;gap:12px"><Icone i={i} t={17} /><strong class="p13">{t}</strong></span><div class="x0 ll" style="width:176px">{passo}</div></div>;
  return <><button class="fundo" style="position:absolute;inset:0;z-index:6;cursor:default" aria-label="Fechar" tabIndex={-1} onClick={() => a.fechar()} /><div role="dialog" aria-modal="true" aria-label={'Atalhos de ' + nome(c)} class="rol pe" style="position:absolute;z-index:6;left:0;right:0;bottom:0;max-height:82%;background:var(--bg);border-top:1px solid var(--line2)"><Puxador a={a} />
    <div class="f lb" style="gap:12px;padding:0 16px 10px"><ArteCarta c={a.veste(c)} w={64} h="46px" /><span class="T el x1" style="font-size:26px;line-height:1.15">{nome(c)}</span><Custo c={c} t={16} /></div>
    {d && !c.ficha && !lider && q > 0 && Conta('deck', 'No deck', <Passo v={q} min={0} h={52} l={52} que="no deck" set={(v) => a.mudaQtd(d.id, c, v || 0)} />)}
    {Conta('caixa', 'Inventário', <Passo v={D.own[c.id]} h={52} l={52} set={(v) => a.mudaTenho(c, v)} />)}
    <div class="g" style="grid-template-columns:repeat(4,minmax(0,1fr))">{L.map(([i, t, fn, on]) => <button key={t} class={`fc lr lb ${on ? 'sel' : ''}`} style="height:76px;align-items:center;justify-content:center;gap:9px;min-width:0" aria-pressed={on === undefined ? undefined : on} onClick={fn}><Icone i={i} t={20} /><span class="p12" style="max-width:100%;padding:0 3px;line-height:1.15;text-align:center;overflow:hidden">{t}</span></button>)}</div></div></>;
}
