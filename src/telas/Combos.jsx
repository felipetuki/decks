// Aba "Combos" do deck: os que já estão completos e as cartas que, sozinhas, completam outros.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { db, nome, cabe, naoVale, idioma } from '../lib/cartas.js';
import { itens, identidade } from '../lib/decks.js';
import { lista, passos, procura, resultado, endereco, ZONA } from '../lib/combos.js';
import { ArteCarta, Botao, Icone, Regra, Fim } from './Pecas.jsx';
import { LinhaCarta } from './Linha.jsx';
import { Cab } from './Deck.jsx';

function Passos({ x }) {
  const [p, setP] = useState(null), [mal, setMal] = useState(false), busca = () => { setMal(false); passos(x[0]).then((y) => y ? setP(y) : setMal(true), () => setMal(true)); }; useEffect(busca, [x[0]]);
  if (mal) return <button class="lin" onClick={busca}>Não carregou. Tentar de novo</button>; if (!p) return <div class="barra" role="status" aria-label="Carregando os passos" />;
  const l = (t) => t.split('\n').filter((y) => y.trim());
  return <div class="fc" style="gap:14px;padding:4px 0 6px"><ul class="fc p13" style="gap:4px;margin:0;padding:0;list-style:none">{p.z.map(([k, z]) => z && <li key={k}><strong>{nome(db.todas[k])}</strong> <span class="mut">{[...z].map((y) => ZONA[y]).filter(Boolean).join(' ou ')}</span></li>)}{p.m && <li><strong>Mana</strong> <Regra t={p.m} z={15} /></li>}</ul>
    {l(p.p).length > 0 && <div class="S" lang="en" style="font-size:18px;line-height:1.3"><strong class="p12" style="font-family:'Sometype Mono',monospace">Antes</strong>{l(p.p).map((y, i) => <p key={i}><Regra t={y} z={16} /></p>)}</div>}
    <ol class="S" lang="en" style="margin:0;padding-left:22px;font-size:19px;line-height:1.32">{l(p.s).map((y, i) => <li key={i} style="padding:2px 0"><Regra t={y} z={16} /></li>)}</ol>{p.n && <p class="S mut" lang="en" style="font-size:17px"><Regra t={p.n} z={15} /></p>}
    <a href={endereco(x[0])} target="_blank" rel="noopener" class="f p13" style="gap:6px;min-height:40px">Ver no Commander Spellbook<Icone i="fora" t={12} /></a></div>;
}
function Combo({ a, B, x, falta }) {
  const [ab, setAb] = useState(false), pt = idioma.geral === 'pt', cs = [...new Set(x[1])].map((k) => db.todas[k]), R = x[2].map((k) => resultado(B.n[k], pt)), { m } = a, p = m ? 16 : 20, w = m ? 64 : 84;
  return <article class="lb"><button class="f" style={`width:100%;padding:14px ${p}px;gap:14px;text-align:left;align-items:flex-start`} aria-expanded={ab} onClick={() => setAb(!ab)}><span class="fc x1" style="gap:10px;min-width:0"><span class="f" style="flex-wrap:wrap;gap:6px" aria-hidden="true">{cs.map((c) => <span key={c.id} style={`box-shadow:${c.i === falta ? '0 0 0 2px var(--sel)' : 'none'}`}><ArteCarta c={a.veste(c)} w={w} h={m ? '46px' : '60px'} /></span>)}</span>
      <span style="line-height:1.4">{cs.map((c, i) => <span key={c.id}>{i > 0 && <span class="mut"> + </span>}<span style={c.i === falta ? 'color:var(--sel);font-weight:700' : ''}>{nome(c)}</span></span>)}</span>{x[3]?.length > 0 && <span class="f" style="gap:8px;align-items:flex-start;line-height:1.35"><Icone i="alerta" t={15} /><span>Pede também: {x[3].map((k) => B.t[k]).join(', ')}</span></span>}
      <strong class="ac" style="line-height:1.35">{R.slice(0, ab ? 99 : 3).join(', ')}{!ab && R.length > 3 && ` +${R.length - 3}`}</strong></span><Icone i={ab ? 'cima' : 'baixo'} t={18} /></button>{ab && <div style={`padding:0 ${p}px 16px`}><div class="f" style="flex-wrap:wrap;gap:8px;padding-bottom:12px">{cs.map((c) => <button key={c.id} style="min-height:36px;padding:4px 12px;font-weight:700;box-shadow:inset 0 0 0 1px var(--line2)" onClick={() => a.ver(c)}>{nome(c)}</button>)}</div><Passos x={x} /></div>}</article>;
}
function Falta({ a, d, B, x }) {
  const [ab, setAb] = useState(false), [lim, setLim] = useState(10), c = db.todas[x.k], n = x.l.length;
  return <section><LinhaCarta a={a} c={c} d={d} /><button class={`f lb ${ab ? 'liga' : ''}`} style={`width:100%;height:46px;padding:0 ${a.m ? 16 : 20}px;gap:10px`} aria-expanded={ab} onClick={() => setAb(!ab)}><Icone i="combo" t={18} /><strong class="x1" style="text-align:left">{n === 1 ? 'Completa 1 combo' : `Completa ${n.toLocaleString('pt-BR')} combos`}</strong><Icone i={ab ? 'cima' : 'baixo'} t={18} /></button>{ab && <div style="border-left:4px solid var(--sel)">{x.l.slice(0, lim).map((y) => <Combo key={y[0]} a={a} B={B} x={y} falta={x.k} />)}{n > lim && <button class="lb" style="width:100%;height:48px;font-weight:700" onClick={() => setLim(lim + 20)}>Mais {Math.min(20, n - lim)}</button>}</div>}</section>;
}
export function Combos({ a, d }) {
  const [B, setB] = useState(null), [mal, setMal] = useState(false), [lp, setLp] = useState(20), [lf, setLf] = useState(12), [so, setSo] = useState(false), { m } = a, p = m ? 16 : 20, D = a.state.dados, busca = () => { setMal(false); lista().then(setB, () => setMal(true)); }; useEffect(busca, []);
  const R = useMemo(() => { if (!B) return null; const tem = new Map(), id = identidade(d); itens(d).forEach(({ c, q }) => tem.set(c.i, q)); return procura(B, tem, itens({ cmd: d.cmd, cards: [] }).map((x) => x.c.i), (k) => { const c = db.todas[k]; return cabe(c, id) && !naoVale(c, d.fmt); }); }, [B, d.cards, d.cmd, d.fmt]);
  if (mal) return <div class="cen" style="padding:60px 24px;gap:20px;text-align:center"><p class="T" style="font-size:40px">Os combos não carregaram</p><Botao i="refazer" prin fn={busca}>Tentar</Botao></div>; if (!R) return <div class="barra" role="status" aria-label="Procurando combos" />;
  const falta = so ? R.falta.filter((x) => D.own[db.todas[x.k].id] > 0) : R.falta;
  // os que pedem ainda "uma carta que faça tal coisa" não contam como completos: o site não sabe se o deck tem
  const certos = R.prontos.filter((x) => !x[3]?.length), confere = R.prontos.filter((x) => x[3]?.length), todos = R.prontos.length;
  return <><section><Cab a={a} nome="No deck" q={certos.length} />{certos.slice(0, lp).map((x) => <Combo key={x[0]} a={a} B={B} x={x} />)}{!certos.length && <p class="S lb" style={`padding:28px ${p}px;font-size:22px`}>Nenhum combo completo</p>}</section>
    {certos.length <= lp && confere.length > 0 && <section><Cab a={a} nome="Confira no deck" q={confere.length} /><p class="S lb" style={`padding:12px ${p}px;font-size:18px;line-height:1.3`}>As cartas estão no deck, mas o combo pede mais uma condição.</p>{confere.slice(0, lp - certos.length).map((x) => <Combo key={x[0]} a={a} B={B} x={x} />)}</section>}{todos > lp && <Fim fn={() => setLp(lp + 20)} k={lp} />}
    {R.prontos.length <= lp && <section><Cab a={a} nome="Falta uma carta" q={falta.length}><button class={`p13 ${so ? 'sel' : ''}`} style="margin-left:auto;min-height:36px;padding:0 12px;font-weight:700;box-shadow:inset 0 0 0 1px var(--line2)" aria-pressed={so} onClick={() => { setSo(!so); setLf(12); }}>Que eu tenho</button></Cab>{falta.slice(0, lf).map((x) => <Falta key={x.k} a={a} d={d} B={B} x={x} />)}{!falta.length && <p class="S lb" style={`padding:28px ${p}px;font-size:22px`}>{so ? 'Nenhuma do seu inventário' : 'Nenhuma carta'}</p>}{falta.length > lf && <Fim fn={() => setLf(lf + 12)} k={lf} />}</section>}
    <p class="mut p12" style={`padding:20px ${p}px 80px;line-height:1.5`}>Combos: <a href="https://commanderspellbook.com/" target="_blank" rel="noopener">Commander Spellbook</a>. Os passos e as condições estão em inglês.</p></>;
}
