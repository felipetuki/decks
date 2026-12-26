import { useEffect, useState } from 'preact/hooks';
import { nome, linha, regras, carregaRegras } from '../lib/cartas.js';
import { carta } from '../lib/decks.js';
import { Janela, Carta, Custo, Regra } from './Pecas.jsx';

// a carta, o texto dela e os esclarecimentos oficiais, na mesma tela
export function Regras({ a, j }) {
  const c = carta(j.c), { m } = a, [l, setL] = useState(null), [erro, setErro] = useState(false), busca = () => { setErro(false); carregaRegras(c).then(setL).catch(() => setErro(true)); };
  useEffect(busca, [c.id]); const data = (t) => t ? t.split('-').reverse().join('/') : '', p = m ? 16 : 28;
  const cab = <><h2 class="T" style={`font-size:${m ? 32 : 48}px`}>{nome(c)}</h2><div class="f" style="margin-top:10px;flex-wrap:wrap;gap:8px 12px"><Custo c={c} t={m ? 18 : 22} /><span class="S" style={`font-size:${m ? 17 : 21}px;line-height:1.15`}>{linha(c)}</span></div></>, img = <button class="sem" style="display:block;width:100%" aria-label={'Ver ' + nome(c)} onClick={() => a.fechar()}><Carta c={c} tam="display" cedo /></button>;
  const txt = <div class="S lb fc x0" style={`padding:20px ${p}px;font-size:${m ? 20 : 22}px;line-height:1.3;gap:10px`}>{regras(c).split('\n').filter((x) => x.trim() && x.trim() !== '//').map((t, i) => <p key={i}><Regra t={t} /></p>)}</div>;
  const lista = erro ? <div style={`padding:24px ${p}px`} class="S">Não carregou. <button class="sem" style="text-decoration:underline" onClick={busca}>Tentar</button></div> : !l ? <div class="barra" role="status" aria-label="Carregando" /> : l.map(([dt, t, wotc], i) => <article key={i} class="lb x0" style={`padding:18px ${p}px`}><p class="S" style={`font-size:${m ? 19 : 21}px;line-height:1.35`}><Regra t={t} z={18} /></p><p class="mut p12" style="margin-top:8px">{data(dt)}{!wotc && ', nota do Scryfall'}</p></article>);
  const tit = <div class="f lb x0" style={`height:48px;padding:0 ${p}px;gap:12px;position:sticky;top:0;z-index:1;background:var(--bg)`}><span class="T" style="font-size:28px;line-height:1.1">Regras</span>{l && <strong>{l.length}</strong>}</div>;
  if (m) return <Janela a={a} m titulo="Regras"><div class="g lb x0" style="grid-template-columns:42vw minmax(0,1fr)"><div style="padding:16px" class="lr">{img}</div><div style="padding:16px">{cab}</div></div>{txt}{tit}{lista}</Janela>;
  return <Janela a={a} titulo="Regras" larg={1040}><div class="f" style="align-items:stretch;min-height:0;height:760px;max-height:100%"><div class="lr x0 rol" style="width:372px;padding:28px">{img}</div><div class="x1 rol"><div class="lb" style="padding:24px 28px">{cab}</div>{txt}{tit}{lista}</div></div></Janela>;
}
