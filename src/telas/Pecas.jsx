// Peças que todas as telas usam.
import { useEffect, useRef, useState } from 'preact/hooks';
import { IC, tarja, RAR } from '../lib/tema.js';
import { nome, linha, custo, pecas, simbolo, imagem, endereco, carta, lingua } from '../lib/cartas.js';

export const Icone = ({ i, t = 16 }) => <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" aria-hidden="true" class="x0"><path d={IC[i] || i} /></svg>;
export const Botao = ({ i, children, prin, fn, class: k = '', ...r }) => <button class={`bt ${prin ? 'prin' : ''} ${k}`} onClick={fn} {...r}>{i && <Icone i={i} />}{children}</button>;
export const BotIcone = ({ i, rot, fn, t = 20, l = 56, h = 56, on, class: k = '', ...r }) => <button class={`cen x0 ${on ? 'prin' : ''} ${k}`} style={`width:${l}px;height:${h}px`} aria-label={rot} title={rot} onClick={fn} {...r}><Icone i={i} t={t} /></button>;
export const Pip = ({ k, t = 20 }) => <img class="sim x0" src={simbolo(k)} alt={k} width={t} height={t} style={`width:${t}px;height:${t}px`} />;
export const Pips = ({ de, t = 20, gap = 3 }) => <span class="f x0" style={`gap:${gap}px`}>{[...(de || '')].map((k) => <Pip k={k} t={t} key={k} />)}</span>;
export const Custo = ({ c, t = 17 }) => <span class="f x0" style="gap:2px">{custo(c).map((p, i) => <Pip k={p.k} t={t} key={i} />)}</span>;
export const Regra = ({ t, z = 20 }) => <>{pecas(t).map((p, i) => p.pip ? <img key={i} class="sim" src={p.src} alt={p.t} style={`width:${z}px;height:${z}px;margin:0 1px`} /> : <span key={i}>{p.t}</span>)}</>;

// símbolo da coleção pintado com a cor da raridade
export const Colecao = ({ url, rar, t = 24 }) => <span class="colecao x0" aria-hidden="true" style={`width:${t}px;height:${t}px`}><i style={`background:${RAR[rar]};-webkit-mask-image:url(${url});mask-image:url(${url})`} /></span>;

// a imagem que ainda vai chegar aparece suave; a que já está guardada aparece na hora
const suave = (e) => { if (e && !e.complete && !e.dataset.s) { e.dataset.s = 1; e.classList.add('espera'); const f = () => e.classList.remove('espera'); e.addEventListener('load', f, { once: true }); e.addEventListener('error', f, { once: true }); } };
// imagem da carta com reserva em texto, para quando ela não existe ou não carregou
export function Carta({ c, tam = 'grid', lado = 'front', style = '', cedo, ...r }) {
  const src = imagem(c, tam, lado), [ruim, setRuim] = useState(''), falhou = !src || ruim === src;
  return <div class="carta" style={style} {...r}>{falhou ? <div class="vaz S"><strong style="font-weight:500;font-size:16px;line-height:1.05">{nome(c)}</strong><span style="font-size:12px">{linha(c)}</span></div> : <img ref={suave} src={src} alt="" loading={cedo ? 'eager' : 'lazy'} decoding="async" draggable={false} onError={() => setRuim(src)} />}</div>;
}
export const ArteCarta = ({ c, w, h, style = '' }) => c && c.img ? <img class="x0" loading="lazy" decoding="async" src={endereco(c.img, c.ver, 'art_crop')} alt="" style={`width:${w}px;height:${h};object-fit:cover;background:var(--raise);${style}`} /> : <span class="x0" style={`width:${w}px;height:${h};background:var(--raise);${style}`} />;
// capa do deck: a carta escolhida (art.capa) ou o comandante; com dois comandantes, meio a meio
export function ArteDeck({ d, foco = '50% 25%' }) {
  const cp = d.art?.capa; if (cp) return <div style="height:100%" title={'Ilustração: ' + cp.a}><img class="arte" style={`object-position:${foco}`} src={endereco(cp.i, cp.v, 'art_crop')} alt={'Ilustração de ' + (carta(cp.c) ? nome(carta(cp.c)) : 'capa')} /></div>;
  const L = d.cmd.map(carta).filter((c) => c && c.img); if (!L.length) return <div class="arte" />;
  const de = (c) => (d.art && d.art[c.id]) || { i: c.img, v: c.ver, a: c.artista };
  return <div class="f" style="height:100%;gap:1px" title={'Ilustração: ' + L.map((c) => de(c).a).join(', ')}>{L.map((c) => <img key={c.id} class="arte" style={`flex:1;min-width:0;object-position:${foco}`} src={endereco(de(c).i, de(c).v, 'art_crop')} alt={'Ilustração de ' + nome(c)} />)}</div>;
}
export const artistas = (d) => d.art?.capa ? d.art.capa.a : d.cmd.map(carta).filter(Boolean).map((c) => ((d.art && d.art[c.id]) || { a: c.artista }).a).filter(Boolean).join(', ');
export const Tarja = ({ c }) => <span aria-hidden="true" style={`position:absolute;left:0;top:0;width:32px;height:3px;background:${tarja(c)}`} />;

export function Passo({ v, set, h = 40, l = h, que = 'no inventário', min = null }) {
  const n = v === undefined || v === null ? null : v;
  return <div class="g" style={`grid-template-columns:${l}px minmax(0,1fr) ${l}px;height:${h}px`}><button aria-label={'Uma a menos ' + que} style="font-size:18px" onClick={() => set(n === null ? min : n - 1 < 0 ? min : n - 1)}>−</button><input class="ll lr" value={n === null ? '' : String(n)} placeholder="0" inputmode="numeric" aria-label={'Quantidade ' + que} style="text-align:center;font-weight:700" onInput={(e) => { const x = e.target.value.replace(/\D/g, ''); set(x ? Math.min(999, +x) : min); }} /><button aria-label={'Uma a mais ' + que} style="font-size:18px" onClick={() => set((n || 0) + 1)}>+</button></div>;
}
export const Caixinha = ({ on }) => <span aria-hidden="true" class="x0" style={`width:14px;height:14px;border:1px solid ${on ? 'var(--sel)' : 'var(--muted)'};background:${on ? 'var(--sel)' : 'transparent'}`} />;
export const Opcoes = ({ lista, v, set, h = 48, col, rot }) => <div class="g x0" role="group" aria-label={rot} style={`grid-template-columns:repeat(${col || lista.length},minmax(0,1fr))`}>{lista.map(([k, n, i]) => <button key={k} class={`cel f ${v === k ? 'liga' : ''}`} aria-pressed={v === k} style={`height:${h}px;justify-content:center;gap:10px;font-weight:700`} onClick={() => set(k)}>{i && <Icone i={i} t={18} />}{n}</button>)}</div>;
export const Rotulo = ({ children }) => <div class="mut p12" style="padding:14px 20px 10px">{children}</div>;

// campo que também é lista
export function Busca({ rot, i, q, set, aberto, abrir, h = 'var(--row)', aria, children }) {
  return <div><label class="f" style={`height:${h};padding-left:20px;gap:12px`}><Icone i={i} /><input class="x1" style="height:100%" value={q} placeholder={rot} aria-label={aria || rot} autocomplete="off" spellcheck={false} onFocus={() => abrir(true)} onInput={(e) => { set(e.target.value); abrir(true); }} onKeyDown={(e) => { if (e.key === 'Escape' && aberto) { e.stopPropagation(); abrir(false); } }} /><button class="cen sem" style="width:48px;height:100%" aria-label={aberto ? 'Fechar opções' : 'Abrir opções'} onClick={(e) => { e.preventDefault(); abrir(!aberto); }}><Icone i={aberto ? 'cima' : 'baixo'} /></button></label>{aberto && <div class="lt rol cai" style="background:var(--raise);max-height:320px">{children}</div>}</div>;
}
export const Bandeira = ({ l, w = 26 }) => l === 'en'
  ? <svg width={w} height={w * .7} viewBox="0 0 30 21" aria-hidden="true"><path fill="#fff" d="M0 0h30v21H0z" /><path stroke="#c23b3b" stroke-width="1.62" d="M0 .8h30M0 4h30M0 7.300h30M0 10.500h30M0 13.700h30M0 17h30M0 20.200h30" /><path fill="#33407a" d="M0 0h13v11.300H0z" /><path stroke="#fff" stroke-width="1.100" stroke-linecap="round" stroke-dasharray="0 3" d="M2 2.500h10M3.500 5.600h8M2 8.800h10" /></svg>
  : <svg width={w} height={w * .7} viewBox="0 0 30 21" aria-hidden="true"><path fill="#2f8f4e" d="M0 0h30v21H0z" /><path fill="#f2cf3b" d="M15 2.500 27 10.500 15 18.500 3 10.500z" /><circle cx="15" cy="10.500" r="4.200" fill="#2d4a8f" /><path d="M11 9.700c3-.8 6 0 8 2" stroke="#fff" fill="none" /></svg>;
export const Idiomas = ({ v, set, h = 56, p = 14 }) => <div role="group" aria-label="Idioma das cartas" class="f x0">{['en', 'pt'].map((l) => <button key={l} class={`cen ll ${v === l ? 'liga' : ''}`} style={`height:${h}px;padding:0 ${p}px`} aria-pressed={v === l} aria-label={l === 'en' ? 'Cartas em inglês' : 'Cartas em português'} onClick={() => set(l)}><Bandeira l={l} /></button>)}</div>;

export function Janela({ a, titulo, rot, children, pe, larg = 640, alt = 860, m, topo, semCab, z = 5 }) {
  const ref = useRef(); useEffect(() => { const antes = document.activeElement; ref.current?.focus({ preventScroll: true }); return () => antes?.isConnected && antes.focus?.({ preventScroll: true }); }, []);
  const cab = !semCab && <div class="f lb x0" style={`height:56px;${m ? '' : 'padding-left:20px;'}justify-content:space-between`}>{m && <BotIcone i="fechar" rot="Fechar" class="lr" fn={() => a.fechar()} />}<h2 class="T el" style={`line-height:1.1;font-size:32px${m ? ';flex:1;padding:0 16px' : ''}`}>{titulo}</h2>{topo}{!m && <BotIcone i="fechar" rot="Fechar" class="ll" fn={() => a.fechar()} />}</div>;
  const nucleo = <>{cab}<div class="x1 fc rol">{children}</div>{pe && <div class="f lt x0 pe">{pe}</div>}</>;
  if (m) return <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={rot || titulo} class="fc" style={`position:absolute;inset:0;padding-top:env(safe-area-inset-top);z-index:${z};background:var(--bg);outline:0`}>{nucleo}</div>;
  return <div style={`position:absolute;inset:0;z-index:${z};padding:48px 24px 32px;display:flex;justify-content:center;align-items:flex-start`}><button class="fundo" aria-label="Fechar janela" tabIndex={-1} onClick={() => a.fechar()} /><div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={rot || titulo} class="fc" style={`position:relative;outline:0;width:${larg}px;max-width:100%;max-height:min(100%,${alt}px);background:var(--bg);border:1px solid var(--line2)`}>{nucleo}</div></div>;
}
// avisa quando o fim da lista aparece na tela, para trazer mais cartas
export function Fim({ fn, k }) { const r = useRef(); useEffect(() => { const o = new IntersectionObserver((e) => e[0].isIntersecting && fn(), { rootMargin: '900px' }); o.observe(r.current); return () => o.disconnect(); }, [k]); return <div ref={r} style="height:1px" />; }
// posição de um elemento nas medidas da tela, com qualquer tamanho de texto
export function caixa(el) { const A = el.closest('.app'), q = A.getBoundingClientRect(), k = q.width / A.clientWidth || 1, r = el.getBoundingClientRect(); return { x: (r.left - q.left) / k, y: (r.top - q.top) / k, w: r.width / k, h: r.height / k, W: A.clientWidth, H: A.clientHeight }; }
export { lingua };
// alça dos painéis de baixo: arrastar para baixo fecha
export function Puxador({ a }) {
  const y0 = useRef(null), painel = (e) => e.currentTarget.parentElement, anda = (e) => Math.max(0, (e.clientY - y0.current) / a.z), fim = (e) => { if (y0.current === null) return; const p = painel(e), d = anda(e); y0.current = null; p.style.transition = 'transform .16s ease-out'; if (d > 70) { p.style.transform = 'translateY(100%)'; setTimeout(() => a.fechar(), 120); } else p.style.transform = ''; };
  return <div aria-hidden="true" class="puxador" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); y0.current = e.clientY; painel(e).style.transition = 'none'; }} onPointerMove={(e) => { if (y0.current !== null) painel(e).style.transform = `translateY(${anda(e)}px)`; }} onPointerUp={fim} onPointerCancel={fim} />;
}
// arrastar de lado troca o que está dentro: -1 volta, 1 avança
export function Desliza({ a, vai, children, style = '' }) {
  const r = useRef({}), foi = useRef(0), el = useRef(), poe = (x, t, o = 1) => { const s = el.current.style; s.transition = t ? `transform ${t}ms ease-out, opacity ${t}ms` : 'none'; s.transform = x ? `translateX(${x}px)` : ''; s.opacity = o; };
  const fim = (e) => { const g = r.current; r.current = {}; if (!g.on) return; foi.current = Date.now(); const d = (e.clientX - g.x) / a.z; if (e.type === 'pointercancel' || Math.abs(d) < 45) { poe(0, 160); return; } const s = Math.sign(d); poe(s * 160, 110, 0); setTimeout(() => { if (!el.current) return; vai(-s); poe(-s * 60, 0, 0); requestAnimationFrame(() => requestAnimationFrame(() => el.current && poe(0, 150))); }, 110); };
  return <div ref={el} onClickCapture={(e) => { if (Date.now() - foi.current < 250) e.stopPropagation(); }} style={`touch-action:pan-y;${style}`} onPointerDown={(e) => { if (e.isPrimary) r.current = { x: e.clientX, y: e.clientY }; }} onPointerMove={(e) => { const g = r.current; if (g.x === undefined) return; const dx = e.clientX - g.x; if (!g.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - g.y)) { g.on = true; e.currentTarget.setPointerCapture(e.pointerId); } if (g.on) poe(dx / a.z, 0); }} onPointerUp={fim} onPointerCancel={fim}>{children}</div>;
}
// letra das buscas grandes, igual em Decks e Keywords
export const letraBusca = (m, t) => `font-family:'League Gothic',Impact,sans-serif;text-transform:uppercase;font-size:${m ? (t > 11 ? 44 : 76) : t > 22 ? 84 : 148}px`;
