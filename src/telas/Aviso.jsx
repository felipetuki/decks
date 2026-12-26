import { Icone } from './Pecas.jsx';

const COR = { ok: ['#7fd08a', 'certo', 'Pronto'], erro: ['#ff8a70', 'alerta', 'Atenção'], info: ['#b9b9bd', 'info', 'Aviso'] };
// fica no rodapé, some sozinho e fecha no x. O tempo para enquanto o mouse ou o foco está em cima.
export function Aviso({ a, x }) {
  const { m } = a, s = a.state, [cor, ic, rot] = COR[x.tipo], baixo = m ? (s.janelas.length ? 116 : 53 + (s.page === 'deck' && s.view !== 'notas' ? 72 : s.page === 'galeria' || s.page === 'salvas' ? 68 : 12)) : 24;
  return <div class="aviso" role={x.tipo === 'erro' ? 'alert' : 'status'} style={`${m ? 'left:12px;right:12px' : 'left:50%;translate:-50% 0;min-width:320px;max-width:560px'};bottom:calc(${baixo}px + env(safe-area-inset-bottom))`}><span class="cor" style={`background:${cor}`}><Icone i={ic} t={20} /></span><span class="oculto">{rot}: </span><span class="x1" style="padding:14px 14px 15px;font-weight:700;overflow-wrap:anywhere;align-self:center">{x.t}</span>{x.desfaz && <button class="sem x0" style="padding:0 14px;text-decoration:underline;font-weight:700" onClick={() => a.hist.atras.length ? a.andar(true) : x.desfaz()}>Desfazer</button>}<button class="cen sem x0" style="width:48px;min-height:48px" aria-label="Fechar aviso" onClick={a.calar}><Icone i="fechar" t={16} /></button><i class="tempo" style={`background:${cor};animation-duration:${x.ms}ms`} onAnimationEnd={(e) => { if (e.animationName === 'acaba') a.calar(); }} /></div>;
}
