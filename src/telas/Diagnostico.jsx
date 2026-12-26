import { useMemo, useState } from 'preact/hooks';
import { nome } from '../lib/cartas.js';
import { diagnostico, sugestoes, linhaDo, nomeDaLinha } from '../lib/diagnostico.js';
import { Janela, Opcoes, Icone, Pip, Fim, Botao } from './Pecas.jsx';
import { Grade } from './Grade.jsx';
import { LinhaCarta } from './Linha.jsx';
import { CORES } from '../lib/tema.js';
import { hiper } from '../lib/simulacao.js';
import { total } from '../lib/decks.js';

const pct = (x) => Math.round(x * 100) + '%';

// uma casa por meta: a barra em pé enche até a meta
const Casa = ({ a, d, x, aj }) => { const K = x.k === 'K', rot = K ? x.nome : nomeDaLinha(x.k, x.cor, CORES), pc = K ? (x.n ? 1 : 0) : x.meta ? Math.min(1, x.n / x.meta) : 1, falta = x.teto ? x.n - x.meta : x.meta - x.n;
  return <div class="fc lr lb" style="min-width:0"><button class="f" style="width:100%;height:56px;align-items:stretch;text-align:left" title={x.peso !== undefined ? `${x.peso}% dos símbolos` : undefined} aria-label={K ? `Cartas-chave: ${x.n}. Ver cartas` : `${rot}: ${x.n} de ${x.teto ? 'no máximo ' : ''}${x.meta}. Ver cartas`} onClick={() => a.abrir('sugestoes', { d: d.id, tipo: x.k, cor: x.cor })}>
    <span aria-hidden="true" class="x0" style="width:5px;background:var(--raise);display:flex;align-items:flex-end"><span class="cresce" style={`width:5px;height:${pc * 100}%;background:var(--${x.ruim ? 'accent' : 'sel'})`} /></span>
    <span class="fc x1" style="justify-content:center;gap:5px;padding:0 8px"><span class="f mut p12" style="gap:5px;min-width:0">{x.cor && <Pip k={x.cor} t={13} />}<span class="el">{rot}</span></span><span class="f" style="justify-content:space-between;gap:4px"><span style="font-size:15px;white-space:nowrap"><strong>{x.n}</strong>{!K && <span class="mut">/{x.meta}</span>}</span>{K ? <Icone i="chave" t={13} /> : x.ruim ? <strong class="ac p13">{x.teto ? '+' : '−'}{falta}</strong> : <Icone i="certo" t={13} />}</span></span></button>
    {aj && !x.sub && !K && <div class="f lt x0" style="height:44px">{[[-1, '−', 'Menos'], [1, '+', 'Mais']].map(([v, t, r]) => <button key={v} class={`x1 ${v > 0 ? 'll' : ''}`} style="height:100%;font-size:18px" aria-label={`${r} na meta de ${x.nome}`} onClick={() => a.mudaDeck(d.id, { metas: { ...d.metas, [x.k]: Math.max(0, x.meta + v) } })}>{t}</button>)}</div>}</div>; };
export function Diagnostico({ a, d }) {
  const [aj, setAj] = useState(false), R = diagnostico(d); if (!R || !d.cmd.length) return null; const { m } = a;
  const casas = (l) => <div class="g" style={`grid-template-columns:repeat(${m ? 3 : 6},minmax(0,1fr))`}>{l.map((x) => <Casa key={x.k + (x.cor || '')} a={a} d={d} x={x} aj={aj} />)}</div>;
  return <section style="grid-column:1/-1;min-width:0"><div class="f lb" style="height:48px;padding:0 0 0 12px;gap:14px"><h2 class="T x1" style="font-size:26px">Diagnóstico</h2>{aj && d.metas && <button class="sem" style="height:48px;padding:0 8px;text-decoration:underline" onClick={() => a.mudaDeck(d.id, { metas: null })}>Padrão</button>}<button class={`cen ${aj ? 'liga' : ''}`} style="width:52px;height:48px" aria-label="Ajustar metas" aria-pressed={aj} title="Ajustar" onClick={() => setAj(!aj)}><Icone i="ajuste" t={18} /></button></div>
    {casas(R.geral)}{R.base && <><h3 class="mut p12 lb" style="margin:0;padding:8px 12px;font-weight:400">Terrenos em duas cores</h3>{casas(R.base)}</>}</section>;
}
export function Sugestoes({ a, j }) {
  const d = a.deck(j.d), { m } = a, D = a.state.dados, x = linhaDo(d, j), K = j.tipo === 'K', so = j.tipo === 'virados' || K, [ver, setVer] = useState('deck'), [n, setN] = useState(20), S = useMemo(() => so || ver === 'deck' ? [] : sugestoes(d, { k: j.tipo, cor: j.cor }, D.own), [d.cards, ver]); if (!x) return null;
  const no = x.cartas.slice().sort((p, q) => p.c.mv - q.c.mv || q.q - p.q || nome(p.c).localeCompare(nome(q.c))), falta = x.teto || K ? 0 : Math.max(0, x.meta - x.n), nk = x.cartas.filter((y) => !d.cmd.includes(y.c.id)).reduce((s, y) => s + y.q, 0), chance = nk < x.n ? 1 : 1 - hiper(total(d) - d.cmd.length, nk, Math.min(12, total(d) - d.cmd.length), 0), abre = () => { setVer('sug'); setN(20); };
  return <Janela a={a} m={m} titulo={nomeDaLinha(x.k, x.cor, CORES)} larg={920} topo={<span class="f" style="margin-left:auto;padding:0 16px;gap:12px">{x.ruim && <strong class="ac">{x.teto ? '+' + (x.n - x.meta) : '−' + falta}</strong>}<span><strong>{x.n}</strong>{!K && <span class="mut">/{x.meta}</span>}</span></span>} pe={no.length > 0 && <Botao i="cartas" prin class="x1" style="min-height:56px" fn={() => a.verNoDeck(d.id, j)}>Ver no deck</Botao>}>
    {!so && <div class="lb x0"><Opcoes rot="Mostrar" lista={[['deck', 'No deck'], ['sug', 'Sugestões']]} v={ver} set={(v) => { setVer(v); setN(20); }} /></div>}
    {K && (no.length ? <p class="lb x0" style="padding:16px 20px"><strong class="ac">{pct(chance)}</strong> de ver pelo menos uma até o turno 5</p> : <div style="padding:32px 20px"><p class="T" style="font-size:40px">Nenhuma ainda</p><p class="S mut" style="margin-top:10px;font-size:20px;line-height:1.3">Abra uma carta do deck e toque no ícone de chave.</p></div>)}
    {ver === 'deck' ? <div class="x0" style={`--cols:${m ? 3 : 6};--pad:${m ? 8 : 12}px`}><Grade a={a} itens={no} modo="deck">{Array.from({ length: falta }, (_, i) => <button key={i} class="lr lb sem" style="padding:var(--pad);display:flex;align-items:flex-start;min-width:0" aria-label={`Espaço vazio ${i + 1} de ${falta}. Ver sugestões`} onClick={abre}><span class="vaga"><Icone i="mais" t={22} /></span></button>)}</Grade>{!no.length && !falta && !K && <p class="S" style="padding:32px 20px;font-size:24px">Nada</p>}</div>
      : <>{S.slice(0, n).map((c) => <LinhaCarta key={c.id} a={a} c={c} d={d} />)}{!S.length && <p class="S" style="padding:32px 20px;font-size:24px">Nada</p>}{S.length > n && <Fim fn={() => setN(n + 20)} k={n} />}</>}</Janela>;
}
// mostra que o deck está filtrado por uma linha do diagnóstico
export function Etiqueta({ a, d }) {
  const f = a.state.F.diag, x = f && linhaDo(d, f); if (!x) return null;
  return <div class="f lb" role="status" style={`min-height:52px;padding:8px ${a.m ? 16 : 20}px;gap:12px`}><button class="sel f" style="min-height:36px;padding:4px 12px;gap:8px;font-weight:700" aria-label={'Remover filtro ' + nomeDaLinha(x.k, x.cor, CORES)} onClick={() => a.setState({ F: { ...a.state.F, diag: null } })}>{nomeDaLinha(x.k, x.cor, CORES)} ×</button><span><strong>{x.n}</strong>{x.meta !== null && <span class="mut">/{x.meta}</span>}</span><button class="sem" style="margin-left:auto;min-height:44px;text-decoration:underline" onClick={() => a.abrir('sugestoes', { d: d.id, ...f })}>Abrir</button></div>;
}
