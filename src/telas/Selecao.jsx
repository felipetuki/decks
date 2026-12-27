// Várias cartas de uma vez, no jeito do Google Fotos: bolinha no canto, Shift para o intervalo e barra de ações.
import { nome } from '../lib/cartas.js';
import { carta, identidade, total, TAMANHO } from '../lib/decks.js';
import { listasDe } from '../lib/dados.js';
import { copiarTexto } from '../lib/copiar.js';
import { BotIcone, Botao, Icone, Janela, Pips } from './Pecas.jsx';
import { NovaColecao } from './Janelas.jsx';

const naTela = () => [...document.querySelectorAll('.app [data-c]')];
// cartas entre duas, na ordem em que aparecem; se uma não estiver na tela, vale só a segunda
export function entre(de, ate) { const l = naTela().map((e) => e.dataset.c), i = l.indexOf(de), j = l.indexOf(ate); return i < 0 || j < 0 ? [ate] : [...new Set(l.slice(Math.min(i, j), Math.max(i, j) + 1))]; }
const apaga = () => document.querySelectorAll('.previa').forEach((e) => e.classList.remove('previa'));
// com Shift apertado, mostra antes do clique o que vai entrar
export function espia(a, id, shift) { apaga(); const S = a.state.sel; if (!shift || !S?.anc) return; const s = new Set(entre(S.anc, id)); naTela().forEach((e) => { if (s.has(e.dataset.c)) e.classList.add('previa'); }); }
if (typeof addEventListener === 'function') { addEventListener('keyup', (e) => { if (e.key === 'Shift') apaga(); }); addEventListener('click', apaga); }

export const Bola = ({ on }) => <span aria-hidden="true" class={`bola ${on ? 'on' : ''}`}>{on && <Icone i="M5 12.5l4.5 4.5L19 7.5" t={15} />}</span>;
// bolinha clicável no canto da carta. No computador aparece ao passar o mouse
export const BotaoBola = ({ a, c, on }) => <button class={`marca sem ${a.state.sel ? 'fixa' : ''}`} role="checkbox" aria-checked={on} aria-label={'Selecionar ' + nome(c)} onClick={(e) => { e.stopPropagation(); a.marca(c.id, e.shiftKey); }}><Bola on={on} /></button>;
export const naCelula = (a, c) => a.m ? {} : { onMouseEnter: (e) => a.state.sel && espia(a, c.id, e.shiftKey), onMouseDown: (e) => e.shiftKey && e.preventDefault() };

// no celular: segurar seleciona a carta, e arrastar em seguida pega um intervalo, e a lista rola sozinha perto das bordas
export function arrasta(a, id, alvo) {
  if (!a.state.sel) history.pushState({ n: 0, sel: true }, ''); const base = a.state.sel?.ids || [], rol = alvo.closest('.rol'); let p = null, ult = '', q = 0;
  const pega = () => { const e = p && document.elementFromPoint(p.x, p.y)?.closest?.('[data-c]'); if (e && e.dataset.c !== ult) { ult = e.dataset.c; a.setState({ sel: { ids: [...new Set([...base, ...entre(id, ult)])], anc: id } }); } };
  const passo = () => { if (p && rol) { const r = rol.getBoundingClientRect(), v = p.y < r.top + 70 ? p.y - r.top - 70 : p.y > r.bottom - 130 ? p.y - r.bottom + 130 : 0; if (v) { rol.scrollTop += Math.max(-14, Math.min(14, v / 5)); pega(); } } q = requestAnimationFrame(passo); };
  const anda = (e) => { if (e.cancelable) e.preventDefault(); const t = e.touches[0]; p = { x: t.clientX, y: t.clientY }; pega(); }, fim = () => { cancelAnimationFrame(q); removeEventListener('touchmove', anda); removeEventListener('touchend', fim); removeEventListener('touchcancel', fim); };
  addEventListener('touchmove', anda, { passive: false }); addEventListener('touchend', fim); addEventListener('touchcancel', fim); a.setState({ sel: { ids: [...new Set([...base, id])], anc: id } }); q = requestAnimationFrame(passo);
}

export const frase = (n) => n === 1 ? '1 carta' : n + ' cartas';
export function Barra({ a }) {
  const { m } = a, s = a.state, ids = s.sel.ids, n = ids.length, d = s.page === 'deck' ? a.deck() : null, D = s.dados, L = ids.map(carta).filter(Boolean), qtd = (id) => (d && d.cards.find((x) => x[0] === id)?.[1]) || 1;
  const lista = s.page === 'salvas' ? listasDe(D).find((x) => x.id === (s.colecao || 'geral')) : null, no = d ? ids.filter((x) => d.cmd.includes(x) || d.cards.some((y) => y[0] === x)) : [], vai = (para) => () => a.abrir('varias', { para });
  const copia = async () => { const ok = await copiarTexto(L.map((c) => `${qtd(c.id)} ${nome(c, 'en')}`).join('\n')); if (ok) { a.sairSel(); a.dizer('Lista copiada'); } else a.erro('Cópia bloqueada'); };
  // o comandante não sai por aqui: para isso é preciso escolher outro
  const saem = d ? ids.filter((x) => !d.cmd.includes(x)) : ids, tira = () => saem.length ? a.loteDeck(d.id, { cards: d.cards.filter((x) => !saem.includes(x[0])), extras: d.extras.filter((x) => !saem.includes(x)), talvez: d.talvez.filter((x) => !saem.includes(x)) }, 'Fora do deck: ' + frase(saem.length) + (saem.length < n ? '. O comandante ficou' : '')) : a.erro('O comandante não pode ser removido');
  const A = [...(d ? [['lixo', 'Remover do deck', tira]] : lista && !lista.compra ? [['lixo', 'Remover da coleção', () => a.lote('Fora de ' + lista.name + ': ' + frase(n), (x) => a.poeLista(x, lista.id, (l) => l.filter((y) => !ids.includes(y))))]] : []), ['deck', d ? 'Outro deck' : 'Pôr em deck', vai('deck')], ['salvar', 'Salvar', vai('salvar')], ['carrinho', 'Comprar', () => { a.comprar('compras', ids.map((x) => [x, qtd(x)])); a.sairSel(true); }], ['caixa', 'Tenho', () => a.lote('No inventário: ' + frase(n), (x) => { x.own = { ...x.own }; ids.forEach((i) => { x.own[i] = Math.max(x.own[i] || 0, qtd(i)); }); })], ['tag', 'Tag', vai('tag')],
    ...(no.length ? [['chave', 'Chave', () => { const l = d.chave || [], tudo = no.every((x) => l.includes(x)); a.loteDeck(d.id, { chave: tudo ? l.filter((x) => !no.includes(x)) : [...new Set([...l, ...no])] }, (tudo ? 'Não são mais chave: ' : 'Cartas-chave: ') + no.length); }], ['talvez', 'Talvez', () => { const l = no.filter((x) => !d.cmd.includes(x)); a.loteDeck(d.id, { cards: d.cards.filter((x) => !l.includes(x[0])), talvez: [...new Set([...d.talvez, ...l])] }, 'No Talvez: ' + frase(l.length)); }]] : []),
    ['copiar', 'Copiar lista', copia]];
  const todas = d ? [...d.cmd, ...d.cards.map((x) => x[0]), ...d.extras, ...d.talvez].filter((x) => { const c = carta(x); return c && a.passa()(c, 1); }) : lista ? lista.cards : null, topo = <><BotIcone i="fechar" rot="Sair da seleção" class="lr" h={m ? 52 : 56} fn={() => a.sairSel()} /><strong class="x1 el" role="status" style="padding:0 16px;font-size:16px">{n} {n === 1 ? 'selecionada' : 'selecionadas'}</strong>{todas && todas.length > n && <button class="ll x0 p13" style={`height:${m ? 52 : 56}px;padding:0 16px;font-weight:700`} onClick={() => a.setState({ sel: { ids: [...new Set(todas)], anc: s.sel.anc } })}>Todas</button>}</>;
  if (m) return <div role="toolbar" aria-label="Seleção" class="lt" style="position:absolute;left:0;right:0;bottom:0;z-index:3;background:var(--bg);padding-bottom:env(safe-area-inset-bottom)"><div class="f lb">{topo}</div><div class="f" style="overflow-x:auto;scrollbar-width:none;align-items:stretch">{A.map(([i, t, fn]) => <button key={t} class="fc lr x0" style="min-width:80px;height:66px;padding:0 10px;align-items:center;justify-content:center;gap:8px" onClick={fn}><Icone i={i} t={19} /><span class="p12" style="white-space:nowrap">{t}</span></button>)}</div></div>;
  return <div role="toolbar" aria-label="Seleção" class="f lb" style="position:absolute;left:0;right:0;top:0;height:57px;z-index:3;background:var(--bg);align-items:center">{topo}{A.map(([i, t, fn]) => <button key={t} class="bt ll x0" style="min-height:56px;padding:0 14px" aria-label={t} title={t} onClick={fn}><Icone i={i} />{(a.larg >= 1420 || i === 'lixo') && t}</button>)}</div>;
}

// destino das selecionadas: um deck, uma coleção ou uma tag
export function Varias({ a, j }) {
  const s = a.state, D = s.dados, ids = s.sel?.ids || [], n = ids.length, lin = 'width:100%;min-height:60px;padding:0 20px;gap:14px;text-align:left';
  if (j.para === 'deck') return <Janela a={a} m={a.m} z={6} titulo={`${frase(n)} em…`} larg={480} pe={<Botao i="mais" class="x1" fn={() => { const L = ids.map(carta).filter(Boolean); a.passar('novo', { cards: L.filter((c) => !c.ficha).map((c) => [c.id, 1]), extras: L.filter((c) => c.ficha).map((c) => c.id), dica: L.map((c) => c.id) }); }}>Novo</Botao>}>{D.decks.filter((d) => s.page !== 'deck' || d.id !== s.d).map((d) => <button key={d.id} class="lb f" style={lin} onClick={() => a.variasNoDeck(d.id, ids)}><span class="T x1 el" style="font-size:30px;line-height:1.1">{d.name || 'Deck'}</span><Pips de={identidade(d)} t={18} /><span class="mut p13">{total(d)}/{TAMANHO[d.fmt]}</span></button>)}</Janela>;
  if (j.para === 'salvar') return <Janela a={a} m={a.m} z={6} titulo={`Salvar ${frase(n)}`} larg={480} pe={<NovaColecao a={a} id={ids} />}>{listasDe(D).map((x) => <button key={x.id} class="lb f" style={lin} onClick={() => a.variasNaLista(x.id, ids)}><Icone i={x.compra ? 'carrinho' : 'salvar'} t={17} /><strong class="x1 el">{x.name}</strong><span class="mut">{x.cards.length}</span></button>)}</Janela>;
  const dk = s.page === 'deck' ? s.d : null, cria = (e) => { e.preventDefault(); const v = e.target.elements.n.value.trim(); if (v) a.variasNaTag(null, v, ids); };
  return <Janela a={a} m={a.m} z={6} titulo={`Tag em ${frase(n)}`} larg={480} pe={<form class="f x1" onSubmit={cria}><input name="n" class="x1" style="height:52px;padding:0 20px" maxLength={40} placeholder="Nova tag" aria-label="Nome da nova tag" autocomplete="off" /><button class="cen ll x0" style="width:52px;height:52px" aria-label="Criar tag"><Icone i="mais" t={18} /></button></form>}>{a.tagsVisiveis(dk).map((t) => <button key={t.id} class="lb f" style={lin} onClick={() => a.variasNaTag(t.id, t.name, ids)}><Icone i={t.deck ? 'deck' : 'tag'} t={17} /><strong class="x1 el">{t.name}</strong><span class="mut">{(D.tagged[t.id] || []).length}</span></button>)}</Janela>;
}
