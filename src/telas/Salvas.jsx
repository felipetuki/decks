// Compras, Salvas e as coleções que a pessoa criou.
import { useState } from 'preact/hooks';
import { carta } from '../lib/decks.js';
import { listasDe } from '../lib/dados.js';
import { comparador } from '../lib/ordem.js';
import { Botao, Icone } from './Pecas.jsx';
import { Carrinho } from './Compras.jsx';
import { NovaColecao } from './Janelas.jsx';
import { Pilha, BotaoExibir } from './Exibir.jsx';

export function Salvas({ a }) {
  const { m } = a, s = a.state, p = m ? 16 : 24, LS = listasDe(s.dados), atual = LS.find((x) => x.id === s.colecao) || LS[1], [mata, setMata] = useState(''), v = a.vis(), k = comparador(v);
  let l = atual.cards.map(carta).filter(Boolean); if (v.ordem !== 'uso') l.sort(k); else if (v.desc) l.reverse();
  const duplo = !m && atual.compra, nova = <div class="f lb" style="align-items:stretch"><NovaColecao a={a} compra={atual.compra} p={p} /></div>,
    renomeia = !atual.fixa && <div class="f lb"><input key={atual.id} class="x1" style={`height:44px;padding:0 ${p}px`} defaultValue={atual.name} aria-label="Nome da coleção" maxLength={60} onChange={(e) => { if (e.target.value.trim()) a.nomeLista(atual.id, e.target.value); else e.target.value = atual.name; }} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} /><button class={`ll x0 p13 ${mata === atual.id ? 'liga' : ''}`} style="height:44px;padding:0 16px;font-weight:700" onClick={() => mata === atual.id ? a.matarLista(atual.id) : setMata(atual.id)}>{mata === atual.id ? 'Confirmar' : 'Excluir'}</button></div>;
  return <><main class={`x1 entra ${duplo ? 'fc' : 'rol'}`} style="min-height:0" key="salvas"><h1 class="oculto">Salvas</h1><div class="f lb x0" role="group" aria-label="Coleções" style="flex-wrap:wrap">{LS.map((x) => <button key={x.id} class={`f lr ${x === atual ? 'liga' : ''}`} aria-pressed={x === atual} style={`height:64px;padding:0 ${p}px;gap:10px;max-width:100%`} onClick={() => { setMata(''); a.setState({ colecao: x.id, lim: 60, abre: {} }); }}><Icone i={x.compra ? 'carrinho' : 'salvar'} t={17} /><span class="T el" style={`font-size:${m ? 28 : 34}px;line-height:1.1`}>{x.name}</span><span class="p13">{x.cards.length}</span></button>)}{!m && !atual.compra && <BotaoExibir a={a} class="ll" style="margin-left:auto;height:64px" />}</div>
    {!duplo && nova}
    {!atual.compra && l.length > 0 && <Botao i="carrinho" class="lb" style="width:100%;min-height:46px" fn={() => a.comprar('compras', l.map((c) => [c.id, 1]))}>Adicionar todas a Compras</Botao>}
    {!duplo && renomeia}
    {atual.compra ? <Carrinho key={atual.id} a={a} x={atual} topo={duplo && <>{renomeia}{nova}</>} /> : l.length ? <Pilha a={a} itens={l.map((c) => ({ c }))} /> : <p class="S mut" style={`padding:32px ${p}px;font-size:22px;line-height:1.3`}>Nenhuma carta. Toque no marcador de uma carta para pôr aqui.</p>}{!duplo && <div style="height:80px" />}</main>
    {m && !atual.compra && <div class="lt x0"><BotaoExibir a={a} style="width:100%;min-height:56px" /></div>}</>;
}
