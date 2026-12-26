import { useRef } from 'preact/hooks';
import { CORES, RAR, LADO } from '../lib/tema.js';
import { RARIDADES, semAcento, simbolo } from '../lib/cartas.js';
import { Busca, Caixinha, Rotulo } from './Pecas.jsx';

const Seg = ({ lista, v, flip, col, h = 42 }) => <div class="g lt" style={`grid-template-columns:repeat(${col},minmax(0,1fr))`}>{lista.map(([k, n, ic]) => <button key={k} class={`cel f p13 ${v.includes(k) ? 'sel' : ''}`} style={`height:${h}px;justify-content:center;gap:8px`} aria-pressed={v.includes(k)} onClick={() => flip(k)}>{ic}{n}</button>)}</div>;
// puxador que muda a largura da aba. Dois cliques voltam ao tamanho normal
export function Alca({ a }) {
  const v = useRef(null), poe = (n) => a.setPref({ lado: Math.max(LADO[0], Math.min(LADO[1], n)) }), solta = () => { if (v.current === null) return; const n = v.current; v.current = null; poe(n); };
  return <div class="alca" role="separator" aria-orientation="vertical" aria-label="Largura dos filtros" title="Arraste" tabIndex={0} aria-valuemin={LADO[0]} aria-valuemax={LADO[1]} aria-valuenow={a.lado} onDblClick={() => poe(LADO[2])} onPointerDown={(e) => { if (e.button) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); v.current = a.lado; }}
    onPointerMove={(e) => { if (v.current === null) return; v.current = Math.round(Math.max(LADO[0], Math.min(LADO[1], a.larg * .45, e.clientX / a.z))); e.currentTarget.closest('.app').style.setProperty('--lado', v.current + 'px'); }} onPointerUp={solta} onPointerCancel={solta} onKeyDown={(e) => { const d = { ArrowLeft: -16, ArrowRight: 16 }[e.key]; if (d) { e.preventDefault(); poe(a.lado + d); } }} />;
}
export function Filtros({ a }) {
  const F = a.state.F, n = a.nFiltros(), flip = (k) => (v) => a.flipF(k, v);
  return <><div class="f" style="height:64px;padding:0 20px;gap:12px"><h2 class="T" style="font-size:36px">Filtros</h2>{n > 0 && <><strong style="color:var(--sel)">{n}</strong><button class="sem" style="margin-left:auto;height:44px;text-decoration:underline" onClick={() => a.limparF()}>Limpar</button></>}</div>
    <div class="lt g" style="grid-template-columns:repeat(6,minmax(0,1fr))">{Object.keys(CORES).map((k) => { const on = F.cor.includes(k); return <button key={k} class="cen" style="height:calc(var(--row) + 8px);box-shadow:1px 0 0 var(--line)" aria-label={CORES[k]} aria-pressed={on} title={CORES[k]} onClick={() => a.flipF('cor', k)}><img src={simbolo(k)} alt="" width="26" height="26" style={`border-radius:50%;opacity:${F.cor.length && !on ? .45 : 1};box-shadow:${on ? '0 0 0 3px var(--bg), 0 0 0 5px var(--text)' : 'none'}`} /></button>; })}</div>
    {a.listas().map((L) => { const q = semAcento(a.state.fq[L.k] || ''), ab = a.state.aberto === L.k, mk = F.sel[L.k], op = ab ? L.op().filter((o) => !q || o.b.includes(q)) : []; if (ab && q) op.sort((x, y) => ((' ' + y.b).includes(' ' + q) - (' ' + x.b).includes(' ' + q)) || y.n - x.n);
      return <div class="lt" key={L.k}><Busca rot={L.n} i={L.i} q={a.state.fq[L.k] || ''} set={(v) => a.setState({ fq: { ...a.state.fq, [L.k]: v } })} aberto={ab} abrir={(v) => a.abrirLista(v ? L.k : '')}>{op.slice(0, 80).map((o) => <button key={o.v} class="lin" style="min-height:40px" aria-pressed={mk.includes(o.v)} onClick={() => a.flipSel(L.k, o.v)}><Caixinha on={mk.includes(o.v)} /><span class="x1">{o.nome}</span><span class="mut">{o.n}</span></button>)}{!op.length && <div class="mut" style="padding:12px 20px">{L.espera ? 'Carregando' : 'Nada'}</div>}{op.length > 80 && <div class="mut" style="padding:12px 20px">+{op.length - 80}</div>}</Busca>
        {mk.length > 0 && <div class="f" style="padding:0 20px 14px;flex-wrap:wrap;gap:6px">{mk.map((v) => <button key={v} class="sel" style="min-height:32px;padding:4px 10px;font-weight:700" aria-label={'Remover ' + L.rot(v)} onClick={() => a.flipSel(L.k, v)}>{L.rot(v)} ×</button>)}</div>}</div>; })}
    <div class="lt"><Rotulo>Custo</Rotulo><Seg col={8} v={F.custo} flip={flip('custo')} lista={['0', '1', '2', '3', '4', '5', '6', '7+'].map((k) => [k, k])} /></div>
    <div class="lt"><Rotulo>Raridade</Rotulo><Seg col={2} v={F.rar} flip={flip('rar')} lista={RARIDADES.slice(0, 4).map((n, i) => [i, n, <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 23 12 12 23 1 12Z" fill={RAR[i]} stroke="currentColor" stroke-width="1.5" /></svg>])} /></div>
    <div class="lt"><Rotulo>Inventário</Rotulo><Seg col={2} v={F.inv} flip={flip('inv')} lista={[['tenho', 'Tenho'], ['faltam', 'Faltam']]} /></div>
    <div class="lt lb"><Rotulo>Marcas</Rotulo><Seg col={a.state.page === 'deck' ? 3 : 2} v={F.marca} flip={flip('marca')} lista={[['salvas', 'Salvas'], ['notas', 'Notas'], ...(a.state.page === 'deck' ? [['chave', 'Chave']] : [])]} /></div></>;
}
