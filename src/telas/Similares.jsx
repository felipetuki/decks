import { useMemo, useState, useEffect } from 'preact/hooks';
import { nome, db, carregaFuncoes } from '../lib/cartas.js';
import { carta, identidade } from '../lib/decks.js';
import { similares } from '../lib/similares.js';
import { Janela, Opcoes, ArteCarta, Custo, Fim } from './Pecas.jsx';
import { LinhaCarta } from './Linha.jsx';

export function Similares({ a, j }) {
  const c = carta(j.c), { m } = a, s = a.state, d = s.page === 'deck' ? a.deck() : null, noDeck = d && d.cards.some((x) => x[0] === c.id), D = s.dados, [ver, setVer] = useState('todas'), [pronta, setPronta] = useState(false), [n, setN] = useState(16);
  useEffect(() => { let vivo = true; const vai = () => setTimeout(() => vivo && setPronta(true), 30); (db.funcoes ? Promise.resolve() : carregaFuncoes()).then(vai, vai); return () => { vivo = false; }; }, []);
  const l = useMemo(() => pronta ? similares(c, d ? { fmt: d.fmt, ident: d.cmd.length ? identidade(d) : c.ident, fora: [...d.cmd, ...d.cards.map((x) => x[0])] } : {}) : [], [pronta, c.id]), F = { todas: () => true, baratas: (x) => x.barata, fortes: (x) => x.forte, tenho: (x) => D.own[x.c.id] > 0 }, vis = l.filter(F[ver]);
  return <Janela a={a} m={m} titulo="Similares" larg={820}><div class="f lb x0" style="min-height:64px;gap:14px"><ArteCarta c={c} w={104} h="64px" /><span class="T x1" style="font-size:28px;line-height:1.05">{nome(c)}</span><span style="padding-right:20px"><Custo c={c} t={20} /></span></div>
    <div class="lb x0"><Opcoes rot="Mostrar" lista={[['todas', 'Todas'], ['baratas', 'Baratas'], ['fortes', 'Fortes'], ['tenho', 'Tenho']]} v={ver} set={(x) => { setVer(x); setN(16); }} /></div>
    {!pronta && <div class="barra x0" role="status" aria-label="Procurando" />}{pronta && !vis.length && <p class="S" style="padding:32px 20px;font-size:24px">Nada</p>}
    <div class="g x0" style="grid-template-columns:repeat(2,minmax(0,1fr))">{vis.slice(0, n).map(({ c: x, bom, ruim }) => <LinhaCarta empe key={x.id} a={a} c={x} d={d} bom={bom} ruim={ruim} troca={noDeck && (() => a.trocar(d.id, c, x))} trocaRot={`Trocar ${nome(c)} por ${nome(x)}`} />)}</div>{vis.length > n && <Fim fn={() => setN(n + 16)} k={n} />}</Janela>;
}
