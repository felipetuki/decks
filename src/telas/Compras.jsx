import { useState } from 'preact/hooks';
import { nome } from '../lib/cartas.js';
import { compras } from '../lib/decks.js';
import { copiarTexto, salvarArquivo } from '../lib/copiar.js';
import { Janela, Botao, Opcoes, ArteCarta, Icone } from './Pecas.jsx';

export const dinheiro = (v) => 'US$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function Compras({ a }) {
  const { m } = a, D = a.state.dados, [fora, setFora] = useState([]), [modo, setModo] = useState('soma'), decks = D.decks.filter((d) => !fora.includes(d.id)), R = compras(decks, D.own, modo === 'divide'), txt = R.l.map((x) => `${x.q} ${nome(x.c, 'en')}`).join('\n');
  return <Janela a={a} m={m} titulo="Compras" larg={760} pe={<><Botao i="texto" prin class="x1" disabled={!R.l.length} fn={async () => (await copiarTexto(txt) ? a.dizer('Copiado') : a.erro('Cópia bloqueada'))}>Copiar</Botao><Botao i="baixar" class="x1 ll" disabled={!R.l.length} fn={() => { salvarArquivo(new Blob([txt], { type: 'text/plain;charset=utf-8' }), 'compras.txt'); a.dizer('Salvo'); }}>TXT</Botao></>}>
    <div class="f lb x0" role="group" aria-label="Decks" style="flex-wrap:wrap;padding:12px 20px;gap:6px">{D.decks.map((d) => { const on = !fora.includes(d.id); return <button key={d.id} class={on ? 'sel' : 'mut'} style="min-height:36px;padding:4px 12px;font-weight:700;box-shadow:inset 0 0 0 1px var(--line2)" aria-pressed={on} onClick={() => setFora(on ? [...fora, d.id] : fora.filter((x) => x !== d.id))}>{d.name || 'Deck'}</button>; })}{!D.decks.length && <span class="mut">Nenhum deck</span>}</div>
    <div class="lb x0"><Opcoes rot="Como contar" lista={[['soma', 'Separado'], ['divide', 'Dividido']]} v={modo} set={setModo} /><p class="mut p12 lt" style="padding:10px 20px">{modo === 'soma' ? 'Uma cópia para cada deck' : 'A mesma cópia serve para todos os decks'}</p></div>
    <div class="f lb x0" role="status" style="padding:18px 20px;gap:4px 20px;flex-wrap:wrap;align-items:baseline"><span class="T" style="font-size:52px">{dinheiro(R.usd)}</span><span><strong>{R.n}</strong> {R.n === 1 ? 'carta' : 'cartas'}</span>{R.sem > 0 && <span class="mut">{R.sem} sem preço</span>}</div>
    {R.l.map((x) => <div key={x.c.id} class="f lb x0" style="min-height:64px;align-items:stretch"><button class="f x1" style="gap:14px;text-align:left;align-items:stretch" aria-label={'Ver ' + nome(x.c)} onClick={() => a.ver(x.c)}><ArteCarta c={x.c} w={m ? 64 : 88} h="auto" /><strong style="min-width:24px;align-self:center;text-align:right">{x.q}</strong><span class="x1 fc" style="justify-content:center;gap:2px;padding:8px 0"><span class="el">{nome(x.c)}</span><span class="mut p12 el">{x.em.map((d) => d.name || 'Deck').join(', ')}</span></span><span style="align-self:center;padding:0 14px" class="p13">{x.c.usd ? dinheiro(x.c.usd * x.q) : '—'}</span></button><button class="ll cen x0" style="width:52px" aria-label={'Já tenho ' + nome(x.c)} title="Tenho" onClick={() => a.jaTenho(x.c, x.precisa)}><Icone i="certo" t={18} /></button></div>)}
    {!R.l.length && D.decks.length > 0 && <p class="S" style="padding:32px 20px;font-size:24px">Nada falta</p>}</Janela>;
}
