// Como as cartas aparecem no deck e na galeria: painel de exibição, lista por nome e grupos lado a lado.
import { useEffect, useRef } from 'preact/hooks';
import { nome, GRUPOS, grupo, naoVale, proibidaEm, DO_SITE } from '../lib/cartas.js';
import { guardada } from '../lib/dados.js';
import { ORDENS } from '../lib/ordem.js';
import { tela, COLUNAS } from '../lib/tema.js';
import { Opcoes, Rotulo, Icone, Custo, Tarja, Fim, BotIcone, Puxador } from './Pecas.jsx';
import { Grade } from './Grade.jsx';
import { segura } from './Atalhos.jsx';
import { Bola, BotaoBola, naCelula } from './Selecao.jsx';
import { Cab } from './Deck.jsx';
import { Marcha } from './Janelas.jsx';

const Linha = ({ a, c, q, modo, onde }) => {
  const D = a.state.dados, d = modo ? a.deck() : null, tem = D.own[c.id], falta = !c.ficha && tem !== undefined && q && tem < q ? q - tem : 0, ruim = d ? naoVale(c, d.fmt) : proibidaEm(c).some((f) => DO_SITE.includes(f)), lider = d && d.cmd.includes(c.id);
  const S = a.state.sel, on = !!S && S.ids.includes(c.id);
  return <div class={`celula linha ${on ? 'pega' : ''}`} data-c={c.id} style="position:relative;min-width:0" {...naCelula(a, c)}><button class="toca f lr lb" aria-pressed={S ? on : undefined} style="position:relative;width:100%;min-width:0;min-height:42px;padding:4px 10px;gap:8px;text-align:left" title={onde || undefined} {...segura(a, c)} onClick={(e) => S || e.shiftKey ? a.marca(c.id, e.shiftKey) : a.ver(c)}><Tarja c={c} />{a.m && S && <Bola on={on} />}{q > 1 && <strong class="x0 p13">{q}</strong>}<span class="el x1 p13" style={ruim ? 'color:var(--proibida)' : lider ? 'font-weight:700' : ''}>{nome(c)}{ruim && <span class="oculto">, proibida</span>}</span>
    {d && d.chave?.includes(c.id) && <span role="img" aria-label="Carta-chave" class="g x0 ac"><Icone i="chave" t={13} /></span>}{guardada(D, c.id) && <span role="img" aria-label="Salva" class="g x0 mut"><Icone i="salvar" t={12} /></span>}{falta > 0 && <span class="ac p12 x0" aria-label={'Faltam ' + falta}>−{falta}</span>}<Custo c={c} t={14} /></button>{!a.m && <BotaoBola a={a} c={c} on={on} />}</div>;
};
// cartas ou nomes, conforme a escolha
export function Itens({ a, itens, modo, onde, mais }) {
  if (modo === 'marcar' || a.vis().modo === 'carta') return <Grade a={a} itens={itens} modo={modo} onde={onde} mais={mais} />;
  return <><div class="g" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))">{itens.map(({ c, q }) => <Linha key={c.id} a={a} c={c} q={q || 0} modo={modo} onde={onde && onde(c)} />)}</div>{mais && <Fim fn={mais} k={itens.length} />}</>;
}
const soma = (l) => l.reduce((n, x) => n + (x.q || 1), 0);
// na seleção, a bolinha do título pega a categoria inteira
const BolaGrupo = ({ a, l, nome: n }) => { const S = a.state.sel, ids = l.map((x) => x.c.id), on = ids.every((x) => S.ids.includes(x)); return <button class="sem cen" style="width:44px;height:44px;margin-left:auto" role="checkbox" aria-checked={on} aria-label={'Selecionar ' + n} onClick={() => { const r = on ? S.ids.filter((x) => !ids.includes(x)) : [...new Set([...S.ids, ...ids])]; if (r.length) a.setState({ sel: { ids: r, anc: S.anc } }); else a.sairSel(); }}><Bola on={on} /></button>; };
export function Pilha({ a, itens, modo, onde, titulo }) {
  const s = a.state, v = a.vis(), marca = modo === 'marcar', cols = a.colunas(), corta = !modo;
  if (v.junto) return <section>{titulo && itens.length > 0 && <Cab a={a} nome={titulo} q={soma(itens)} />}<Itens a={a} itens={corta ? itens.slice(0, s.lim) : itens} modo={modo} onde={onde} mais={corta && itens.length > s.lim ? a.mais : null} /></section>;
  const m = new Map(GRUPOS.map((g) => [g, []])); itens.forEach((x) => { const g = x.c.ficha ? 'Fichas' : grupo(x.c); if (!m.has(g)) m.set(g, []); m.get(g).push(x); });
  const G = [...m].filter((x) => x[1].length), nomes = v.modo === 'nome' && !marca, lado = v.lado && !marca && G.length > 1, n = lado && nomes ? Math.min(G.length, cols) : lado ? Math.max(1, Math.min(G.length, Math.floor(cols / Math.min(Math.max(1, Math.floor(cols / 2)), v.por)))) : 1, por = lado ? Math.floor(cols / n) : cols;
  const bloco = ([g, l]) => { const lim = corta ? s.abre[g] || (nomes ? 12 : por * 3) : l.length; return <section key={g} class={lado ? 'lr' : ''}><Cab a={a} nome={g} q={soma(l).toLocaleString('pt-BR')}>{s.sel && !marca && <BolaGrupo a={a} l={l.slice(0, lim)} nome={g} />}</Cab><Itens a={a} itens={l.slice(0, lim)} modo={modo} onde={onde} />{l.length > lim && <button class="lb p13" style="width:100%;height:48px;font-weight:700" onClick={() => a.setState({ abre: { ...s.abre, [g]: lim + 60 } })}>Mais {(l.length - lim).toLocaleString('pt-BR')}</button>}</section>; };
  if (n < 2) return <>{G.map(bloco)}</>;
  // cada grupo vai para a coluna mais curta, para não sobrar buraco
  const C = Array.from({ length: n }, () => ({ h: 0, l: [] })); G.forEach((x) => { const alvo = C.reduce((p, y) => y.h < p.h - .01 ? y : p); alvo.l.push(x); alvo.h += .4 + (nomes ? x[1].length * .2 : Math.ceil((corta ? Math.min(x[1].length, por * 3) : x[1].length) / por)); });
  return <div class="g lb" style={`grid-template-columns:repeat(${n},minmax(0,1fr));align-items:start;--cols:${por};--hf:${a.larg / n < 200 ? 22 : 28}px;--head:46px`}>{C.map((x, i) => <div key={i} style="min-width:0">{x.l.map(bloco)}</div>)}</div>;
}

export const BotaoExibir = ({ a, class: k = '', ...r }) => <button class={`bt ${k}`} aria-haspopup="dialog" onClick={() => a.abrir('exibir')} {...r}><Icone i="exibir" />Exibir</button>;
export function Exibir({ a }) {
  const { m } = a, s = a.state, v = a.vis(), set = (o) => a.setVis(o), [min, max] = COLUNAS[tela(s.larg)], cols = a.colunas(), ref = useRef(); useEffect(() => { const antes = document.activeElement; ref.current?.focus({ preventScroll: true }); return () => antes?.isConnected && antes.focus?.({ preventScroll: true }); }, []);
  const ords = ORDENS.filter((x) => s.page === 'deck' ? x[0] !== 'uso' : x[0] !== 'chave'), pores = [1, 2, 3, 4].filter((x) => x <= Math.max(1, Math.floor(cols / 2)));
  return <><button class="sem" style="position:absolute;inset:0;z-index:4;cursor:default" aria-label="Fechar" tabIndex={-1} onClick={() => a.fechar()} /><div ref={ref} tabIndex={-1} role="dialog" aria-label="Exibir" class="rol pe" style={`position:absolute;z-index:4;outline:0;background:var(--bg);border:1px solid var(--line2);${m ? 'left:0;right:0;bottom:0;max-height:64%;border-width:1px 0 0' : 'right:0;top:57px;width:380px;max-height:calc(100% - 57px);border-width:0 0 1px 1px'}`}>{m && <Puxador a={a} />}
    <div class="f lb" style="position:sticky;top:0;z-index:3;height:48px;background:var(--bg)">{m && <BotIcone i="fechar" rot="Fechar" class="lr" l={48} h={48} fn={() => a.fechar()} />}<h2 class="T x1" style="font-size:26px;padding-left:20px">Exibir</h2><button class="sem p13" style="height:48px;padding:0 14px;text-decoration:underline" onClick={() => a.setVis(null)}>Padrão</button>{!m && <BotIcone i="fechar" rot="Fechar" class="ll" l={48} h={48} fn={() => a.fechar()} />}</div>
    <Rotulo>Ordenar por</Rotulo><div class="lt"><Opcoes rot="Ordenar por" col={3} h={44} lista={ords.map(([k, n]) => [k, n])} v={v.ordem} set={(ordem) => set({ ordem })} /></div><div class="lt lb"><Opcoes rot="Direção" h={44} lista={[[false, 'Crescente', 'M12 20V4M6 10l6-6 6 6'], [true, 'Decrescente', 'M12 4v16M6 14l6 6 6-6']]} v={v.desc} set={(desc) => set({ desc })} /></div>
    <Rotulo>Mostrar</Rotulo><div class="lt lb"><Opcoes rot="Mostrar" h={44} lista={[['carta', 'Cartas', 'arte'], ['nome', 'Nomes', 'M4 6h16M4 12h16M4 18h16']]} v={v.modo} set={(modo) => set({ modo })} /></div>
    <Rotulo>Categorias</Rotulo><div class="lt lb"><Opcoes rot="Categorias" h={44} lista={[['junto', 'Sem'], ['linhas', 'Em linhas'], ['lado', 'Lado a lado']]} v={v.junto ? 'junto' : v.lado ? 'lado' : 'linhas'} set={(x) => set({ junto: x === 'junto', lado: x === 'lado' })} /></div>
    {!v.junto && v.lado && v.modo === 'carta' && (pores.length > 1 ? <><Rotulo>Cartas por linha em cada categoria</Rotulo><div class="lt lb"><Opcoes rot="Cartas por linha em cada categoria" h={44} lista={pores.map((x) => [x, String(x)])} v={Math.min(v.por, pores[pores.length - 1])} set={(por) => set({ por })} /></div></> : cols < 2 && <p class="mut p12" style="padding:12px 20px">Aumente as colunas para caber mais de uma categoria.</p>)}
    {(v.modo === 'carta' || (v.lado && !v.junto)) && <><Rotulo>Colunas</Rotulo><Marcha a={a} rot="Colunas de cartas" diz={(n) => n + (n === 1 ? ' coluna' : ' colunas')} lista={Array.from({ length: max - min + 1 }, (_, i) => min + i)} v={cols} set={(n) => a.setColunas(n)} /></>}</div></>;
}
