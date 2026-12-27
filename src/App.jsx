// O coração do site: guarda o estado, faz as mudanças e escolhe a tela.
import { Component } from 'preact';
import { carrega, db, idioma, nome, semAcento, maximo, tipos, subtipos, tipoPt, naoVale, CHAVEPT, FUNCOES, subPt, carregaArte, carregaFuncoes, pedacoRegras, cartasDaTag, cabe, podeLiderar, fazPar, ARTEPT, vestir, guardaVersao } from './lib/cartas.js';
import { carta, itens, novoDeck, identidade, copia, comAnterior } from './lib/decks.js';
import { consulta, ordena, nota, AVANCADA } from './lib/consulta.js';
import { pecas, mao, partida, media } from './lib/simulacao.js';
import { linhaDo } from './lib/diagnostico.js';
import { tema, DENSIDADE, COLUNAS, TEXTO, LADO, tela } from './lib/tema.js';
import { lerDados, gravarDados, lerPref, gravarPref, conexao, conectar, sincronizar, testar, vazio, achatar, montar, lerHistorico, gravarHistorico, mudanca, anotar, aplicarMudanca, guardada, listasDe } from './lib/dados.js';
import { copiarCarta, copiarTexto, textoDaCarta, salvarArquivo } from './lib/copiar.js';
import { Atalhos } from './telas/Atalhos.jsx';
import { Barra, Varias, entre, frase } from './telas/Selecao.jsx';
import { gestoVoltar } from './lib/gesto.js';
import { Topo, Achadas } from './telas/Topo.jsx';
import { Inicio } from './telas/Inicio.jsx';
import { Deck, custoK, Cab } from './telas/Deck.jsx';
import { Filtros, Alca } from './telas/Filtros.jsx';
import { Exibir, Pilha, BotaoExibir } from './telas/Exibir.jsx';
import { comparador, VIS } from './lib/ordem.js';
import { Detalhe, Ampliada } from './telas/Detalhe.jsx';
import { Novo, Importar, Lista, Compartilhar, Adicionar, Arte, Ajustes, Gaveta, Guardar } from './telas/Janelas.jsx';
import { Salvas } from './telas/Salvas.jsx';
import { Palavras } from './telas/Palavras.jsx';
import { Aviso } from './telas/Aviso.jsx';
import { Regras } from './telas/Regras.jsx';
import { Comparar } from './telas/Comparar.jsx';
import { Sugestoes } from './telas/Diagnostico.jsx';
import { Similares } from './telas/Similares.jsx';
import { Botao, caixa } from './telas/Pecas.jsx';

const F0 = () => ({ diag: null, cor: [], custo: [], rar: [], inv: [], marca: [], sel: { tipo: [], sub: [], fun: [], tags: [], chave: [], set: [], arte: [] } });
const JAN = { ver: Detalhe, ampliada: Ampliada, novo: Novo, editar: Novo, importar: Importar, lista: Lista, compartilhar: Compartilhar, adicionar: Adicionar, arte: Arte, similares: Similares, regras: Regras, comparar: Comparar, sugestoes: Sugestoes, opcoes: Ajustes, filtros: Gaveta, exibir: Exibir, guardar: Guardar, atalhos: Atalhos, varias: Varias, pacote: () => null, virtual: () => null };
// o simulador de boosters é uma área à parte: só carrega quando alguém entra nele
let Simulador; const carregaSimulador = () => import('./telas/Boosters.jsx').then((x) => { Simulador = x.Boosters; });
const VIEWS = ['cartas', 'graficos', 'simulacao', 'notas'];
const id0 = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const sem = (l, v) => l.includes(v) ? l.filter((x) => x !== v) : [...l, v];

export class App extends Component {
  constructor() {
    super(); const pref = { tema: 'noite', dens: 'conf', lingua: 'en', cortes: {}, ...lerPref() }; idioma.geral = pref.lingua;
    this.state = { pronto: false, falha: '', dados: lerDados(), pref, larg: innerWidth, janelas: [], F: F0(), fq: {}, aberto: '', search: '', searchD: '', qq: '', qqD: '', subs: [], sug: false, ajuda: false, dk: '', dkD: '', dkA: false, exQ: '', exA: false, marcar: false, rolou: false, lim: 60, abre: {}, mata: null, sel: null, toast: null, nuvem: {}, vz: 0, vh: 0, sim: { hs: 5, mull: 0, gs: 3, opp: 3, forca: 1, turno: 7 }, ...this.lerRota() };
    this.guarda = {}; this.hist = lerHistorico(); this.ligado = !!conexao();
  }
  // o tamanho do texto aumenta a tela toda; por isso as medidas usam a largura já descontada
  get z() { return Math.min(TEXTO[TEXTO.length - 1], Math.max(TEXTO[0], this.state.pref.texto || 100)) / 100; }
  get larg() { return this.state.larg / this.z; }
  get m() { return this.larg < 1000; }
  // largura da aba de filtros no computador
  get lado() { return Math.round(Math.max(LADO[0], Math.min(LADO[1], this.larg * .45, this.state.pref.lado || LADO[2]))); }
  colunas() { const t = tela(this.state.larg), [min, max, ini] = COLUNAS[t]; return Math.min(max, Math.max(min, this.state.pref.colunas?.[t] || ini)); }
  setColunas(n) { this.setPref({ colunas: { ...this.state.pref.colunas, [tela(this.state.larg)]: n } }); }
  // jeito de mostrar as cartas: um para os decks, outro para a galeria e a busca
  vis() { const k = this.state.page === 'deck' ? 'deck' : 'galeria', p = this.state.pref.vis?.[k]; return this.memo('vis', [k, p], () => ({ ...VIS[k], ...p })); }
  setVis(o) { const k = this.state.page === 'deck' ? 'deck' : 'galeria'; this.setPref({ vis: { ...this.state.pref.vis, [k]: o ? { ...this.state.pref.vis?.[k], ...o } : undefined } }); this.setState({ lim: 60, abre: {} }); }
  // largura de cada carta na galeria, em pixels
  // ---- versão da carta em cada deck ou coleção: vale onde a pessoa está agora
  lugar() { const s = this.state; if (s.page === 'deck') { const d = this.deck(); return d && { id: d.id, deck: true, ver: d.ver || {}, tem: (id) => d.cmd.includes(id) || d.cards.some((x) => x[0] === id) || d.talvez.includes(id) || d.extras.includes(id) }; } if (s.page !== 'salvas') return null; const L = listasDe(s.dados), x = L.find((y) => y.id === s.colecao) || L[1]; return { id: x.id, ver: x.ver, tem: (id) => x.cards.includes(id) }; }
  veste(c) { return vestir(c, this.lugar()?.ver[c.id]); }
  usarVersao(c, x) {
    const l = this.lugar(), an = l.ver[c.id], poe = (v) => this.mexe((d) => { const f = (o) => { const n = { ...o }; if (v) n[c.id] = v; else delete n[c.id]; return n; }; if (l.deck) d.decks = d.decks.map((y) => y.id === l.id ? { ...y, ver: f(y.ver) } : y); else d.verLista = { ...d.verLista, [l.id]: f(d.verLista?.[l.id]) }; });
    poe(x ? guardaVersao(x) : null); this.dizer(l.deck ? 'Versão do deck trocada' : 'Versão da coleção trocada', () => { poe(an); this.dizer('Desfeito'); });
  }
  largCarta() { const s = this.state; return (this.larg - (this.m || !['galeria', 'deck'].includes(s.page) ? 0 : this.lado)) / this.colunas(); }
  // calcula de novo só quando algo de que depende mudou
  memo(k, deps, fn) { const g = this.guarda[k]; if (g && g.deps.length === deps.length && g.deps.every((x, i) => x === deps[i])) return g.v; const v = fn(); this.guarda[k] = { deps, v }; return v; }

  // ---- seleção de várias cartas. Fica no histórico, para o botão voltar sair dela
  marca(id, shift) {
    const S = this.state.sel || { ids: [], anc: null }, on = !S.ids.includes(id), alvo = shift && S.anc ? entre(S.anc, id) : [id], ids = on ? [...new Set([...S.ids, ...alvo])] : S.ids.filter((x) => !alvo.includes(x));
    if (!ids.length) { this.sairSel(); return; } if (!this.state.sel) history.pushState({ n: 0, sel: true }, ''); clearTimeout(this.esp); this.ult = null; this.setState({ sel: { ids, anc: id } });
  }
  // vindo dos atalhos: a janela dá lugar à seleção no histórico
  selecionar(id) { history.replaceState({ n: 0, sel: true }, ''); this.setState({ janelas: [], sel: { ids: [id], anc: id } }); }
  sairSel() { if (!this.state.sel) return; const n = this.state.janelas.length + (history.state?.sel ? 1 : 0); this.setState({ sel: null, janelas: [] }); if (n) history.go(-n); }
  // muda várias de uma vez, com um só Desfazer, e sai da seleção
  lote(aviso, fn, tipo) { const an = { ...this.state.dados }; this.mexe(fn); this.sairSel(); this.dizer(aviso, () => { this.mexe((d) => Object.assign(d, an)); this.dizer('Desfeito'); }, tipo); }
  loteDeck(id, o, aviso, tipo) { this.lote(aviso, (d) => { d.decks = d.decks.map((x) => x.id === id ? { ...x, ...comAnterior(x, o) } : x); }, tipo); }
  variasNoDeck(id, ids) {
    const d = this.deck(id), L = ids.map(carta).filter(Boolean), nov = L.filter((c) => c.ficha ? !d.extras.includes(c.id) : !d.cmd.includes(c.id) && !d.cards.some((x) => x[0] === c.id)), k = nov.filter((c) => !c.ficha).map((c) => c.id), ex = nov.filter((c) => c.ficha).map((c) => c.id), ruim = nov.filter((c) => naoVale(c, d.fmt)).length;
    if (!nov.length) { this.erro('Já estão em ' + d.name); return; } const jaTem = L.length - nov.length;
    this.loteDeck(id, { cards: [...d.cards, ...k.map((x) => [x, 1])], extras: [...d.extras, ...ex], talvez: d.talvez.filter((x) => !k.includes(x)) }, `${frase(nov.length)} em ${d.name}${jaTem ? `, ${jaTem} já ${jaTem > 1 ? 'estavam' : 'estava'}` : ''}${ruim ? `, ${ruim} ${ruim > 1 ? 'proibidas' : 'proibida'}` : ''}`, ruim ? 'erro' : 'ok');
  }
  variasNaLista(k, ids) { const x = listasDe(this.state.dados).find((y) => y.id === k), nov = ids.filter((i) => !x.cards.includes(i)); if (!nov.length) { this.erro('Já estão em ' + x.name); return; } this.lote(frase(nov.length) + ' em ' + x.name, (d) => this.poeLista(d, k, (l) => [...nov, ...l])); }
  variasNaTag(id, name, ids) { const dk = this.state.page === 'deck' ? this.state.d : null, t = id || this.tagsVisiveis(dk).find((x) => semAcento(x.name) === semAcento(name))?.id, k = t || id0(); this.lote('Tag ' + name + ': ' + frase(ids.length), (d) => { if (!t) d.tags = [...d.tags, { id: k, name, deck: null }]; d.tagged = { ...d.tagged, [k]: [...new Set([...(d.tagged[k] || []), ...ids])] }; }); }

  // ---- começo e avisos do navegador
  componentDidMount() {
    gestoVoltar({ ativo: () => this.m && this.state.pronto, podeVoltar: () => this.state.janelas.length > 0 || !!this.state.sel || this.state.page !== 'inicio', voltar: () => { if (this.state.janelas.length) this.fechar(); else if (this.state.sel) this.sairSel(); else if (this.state.page !== 'inicio') { if (history.state) history.back(); else this.ir(''); } } });
    this.carregar(); addEventListener('resize', this.tam = () => this.setState({ larg: innerWidth }));
    addEventListener('gesturestart', (e) => e.preventDefault()); // iPhone ignora o ajuste da página
    addEventListener('popstate', this.volta = (e) => { const n = e.state?.n || 0; this.setState((s) => ({ janelas: s.janelas.slice(0, n), ...(e.state?.sel ? {} : { sel: null }), ...this.mudouRota(s) })); });
    addEventListener('keydown', this.tecla = (e) => { if (e.key === 'Escape' && this.state.janelas.length) { e.preventDefault(); this.fechar(); } else if (e.key === 'Escape' && this.state.sel) { e.preventDefault(); this.sairSel(); } const z = e.key.toLowerCase(); if ((e.ctrlKey || e.metaKey) && (z === 'z' || z === 'y') && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); this.andar(z === 'z' && !e.shiftKey); } });
    addEventListener('pagehide', this.sai = () => this.gravar(true)); addEventListener('online', this.on = () => { this.dizer('Internet de volta'); this.sincronizar(); }); addEventListener('offline', this.off = () => this.dizer('Sem internet. O que você mudar fica salvo aqui', null, 'info')); document.addEventListener('visibilitychange', this.visivel = () => { if (document.hidden) this.gravar(true); else this.sincronizar(); });
    addEventListener('storage', this.outra = (e) => { if (e.key === 'decks.dados') this.setState({ dados: lerDados() }); });
  }
  async carregar() { this.setState({ falha: '' }); try { await carrega(); if (this.state.page === 'deck' && !this.deck()) this.setState({ page: 'inicio' }); this.setState({ pronto: true }); this.sincronizar(); setTimeout(() => this.guardarRegras(), 5000); } catch { this.setState({ falha: 'As cartas não carregaram' }); } }
  // deixa as regras e as funções das cartas dos seus decks prontas para consultar sem internet
  async guardarRegras() { if (navigator.onLine === false || navigator.connection?.saveData) return; const p = new Set(this.state.dados.decks.flatMap((d) => itens(d)).filter((x) => x.c.nregras).map((x) => x.c.id.slice(0, 2))); for (const x of p) await pedacoRegras(x).catch(() => {}); if (p.size) await carregaFuncoes(); }
  lerRota() { const [p, d, v] = location.hash.replace(/^#\/?/, '').split('/'); if (['galeria', 'keywords', 'salvas'].includes(p)) return { page: p, d: null, view: 'cartas' }; if (p === 'boosters') return { page: p, d: decodeURIComponent(d || ''), view: 'cartas' }; if (p === 'deck') return { page: 'deck', d: decodeURIComponent(d || ''), view: VIEWS.includes(v) ? v : 'cartas' }; return { page: 'inicio', d: null, view: 'cartas' }; }
  mudouRota(s) { const r = this.lerRota(); if (r.page === 'deck' && !s.dados.decks.some((x) => x.id === r.d)) Object.assign(r, { page: 'inicio', d: null }); if (r.page === s.page && r.d === s.d && r.view === s.view) return {}; return { ...r, sel: null, rolou: false, lim: 60, abre: {}, mata: null, ...(r.page === s.page && r.d === s.d ? {} : { F: F0(), fq: {}, aberto: '', search: '', searchD: '', marcar: false, dk: '', dkD: '', dkA: false, exQ: '', exA: false }), ...(r.view !== 'cartas' ? { marcar: false } : {}) }; }
  ir(h) { const alvo = '#/' + h; if (this.state.janelas.length || this.state.sel) history.replaceState({ n: 0 }, '', alvo); else if (location.hash !== alvo) history.pushState({ n: 0 }, '', alvo); this.setState((s) => ({ janelas: [], sel: null, ...this.mudouRota(s), ...(h === '' ? { qq: '', qqD: '', subs: [], ajuda: false } : {}) })); }
  irDeck(d, v = 'cartas') { this.ir('deck/' + encodeURIComponent(d) + (v === 'cartas' ? '' : '/' + v)); }
  abrir(t, o = {}) { const janelas = [...this.state.janelas, { t, ...o, k: id0() }]; history.pushState({ n: janelas.length, sel: !!this.state.sel }, ''); this.setState({ janelas, toast: null, dkA: t === 'ver' ? this.state.dkA : false }); }
  fechar() { if (this.state.janelas.length) history.back(); }
  // troca a janela de cima por outra, sem empilhar
  passar(t, o = {}) { const janelas = this.state.janelas.slice(); janelas[janelas.length - 1] = { t, ...o, k: id0() }; this.setState({ janelas }); }
  trocarVista(c) { const j = this.state.janelas.slice(); j[j.length - 1] = { t: 'ver', c: c.id, k: id0() }; this.setState({ janelas: j }); }
  // aviso no rodapé: deu certo, deu errado ou só um lembrete
  dizer(t, desfaz, tipo = 'ok') { this.setState({ toast: { t, desfaz: desfaz || null, tipo, k: id0(), ms: desfaz ? 8000 : tipo === 'erro' ? Math.max(6000, t.length * 90) : Math.max(3000, t.length * 70) } }); }
  erro(t) { this.dizer(t, null, 'erro'); }
  calar = () => this.setState({ toast: null });
  digitar(k, v, ja) { this.setState({ [k]: v }); clearTimeout(this['t_' + k]); const p = () => this.setState({ [k + 'D']: v, lim: 60 }); if (ja) p(); else this['t_' + k] = setTimeout(p, 130); }
  mais = () => this.setState((s) => ({ lim: s.lim + 60 }));

  // ---- dados da pessoa
  mexe(fn, grupo) { this.passo(grupo); const dados = { ...this.state.dados }; fn(dados); this.troca(dados); }
  troca(dados) { this.state.dados = dados; this.setState({ dados }); this.sujo = true; clearTimeout(this.tg); this.tg = setTimeout(() => this.gravar(), 250); }
  // tudo o que muda no mesmo toque vira um passo só
  passo(grupo) { if (this.antes) return; this.antes = this.state.dados; setTimeout(() => { const a = this.antes; this.antes = null; this.guardaHist(anotar(this.hist, mudanca(a, this.state.dados), grupo)); }, 0); }
  guardaHist(h) { if (h === this.hist) return; this.hist = h; gravarHistorico(h); this.setState((s) => ({ vh: s.vh + 1 })); }
  andar(volta) {
    if (this.state.page === 'boosters') return;
    const { atras, frente } = this.hist, de = volta ? atras : frente, x = de[de.length - 1]; if (!x) return;
    const id = Object.keys(x.p).map((k) => /^[dcemk]\//.test(k) && k.split('/')[1]).find(Boolean), nm = (d) => (d.decks.find((k) => k.id === id) || {}).name, antes = this.state.dados, novo = aplicarMudanca(antes, x.p, volta ? 0 : 1); this.troca(novo);
    this.guardaHist(volta ? { atras: atras.slice(0, -1), frente: [...frente, x] } : { atras: [...atras, x], frente: frente.slice(0, -1) });
    if (this.state.page === 'deck' && !this.deck()) this.ir(''); const n = nm(novo) || nm(antes); this.dizer((volta ? 'Desfeito' : 'Refeito') + (n ? ' em ' + n : ''));
  }
  gravar(ja) { if (!this.sujo) return; this.sujo = false; if (!gravarDados(this.state.dados)) this.erro('O navegador não deixou salvar'); clearTimeout(this.ts); if (!ja) this.ts = setTimeout(() => this.sincronizar(), 3500); }
  async sincronizar(falar) { if (!this.ligado || !db.pronto) return; this.setState({ nuvem: { ...this.state.nuvem, vai: true } }); try { await sincronizar(() => this.state.dados, (d) => { this.state.dados = d; gravarDados(d); this.setState((s) => ({ dados: d, ...(s.page === 'deck' && !d.decks.some((x) => x.id === s.d) ? { page: 'inicio', d: null } : {}) })); }); this.setState({ nuvem: { em: Date.now() } }); if (falar) this.dizer('Salvo no Drive'); } catch (e) { const novo = !this.state.nuvem.erro; this.setState({ nuvem: { erro: e.message || 'Erro no Drive' } }); if (falar || novo) this.erro('Drive: ' + (e.message || 'erro')); } }
  async ligarDrive(c) { if (!/^https:\/\/script\.google\.com\/(a\/macros\/[^/]+|macros)\/s\/[\w-]+\/exec$/.test(c.url)) { this.erro('O link começa com script.google.com e termina em /exec'); return false; } try { await testar(c); } catch (e) { this.erro(e.message); return false; } conectar(c); this.ligado = true; await this.sincronizar(true); return true; }
  desligarDrive() { conectar(null); this.ligado = false; this.setState({ nuvem: {} }); }
  backup() { salvarArquivo(new Blob([JSON.stringify(this.state.dados)], { type: 'application/json' }), 'decks backup.json'); this.dizer('Salvo'); }
  restaurar(t) { try { const x = JSON.parse(t); if (!Array.isArray(x.decks)) throw 0; const antes = this.state.dados, novo = montar(achatar({ ...vazio(), ...x })); this.mexe((d) => Object.assign(d, novo)); this.ir(''); this.dizer('Restaurado', () => this.mexe((d) => Object.assign(d, antes))); } catch { this.erro('Este arquivo não é um backup'); } }
  setPref(o) { const pref = { ...this.state.pref, ...o }; gravarPref(pref); this.setState({ pref }); }
  // um idioma só, em qualquer tela ou janela
  setIdioma(l) { idioma.geral = l; this.setPref({ lingua: l }); }

  deck(id = this.state.d) { return this.state.dados.decks.find((x) => x.id === id); }
  mudaDeck(id, o) { this.mexe((d) => { d.decks = d.decks.map((x) => x.id === id ? { ...x, ...comAnterior(x, o) } : x); }, 'note' in o && !('name' in o) ? 'nota/' + id : 'metas' in o ? 'metas/' + id : null); }
  // volta para a versão anterior; a de agora vira a anterior, então dá para ir e vir
  voltarVersao(id) { const d = this.deck(id), an = { cmd: d.cmd, cards: d.cards, ant: d.ant, mex: d.mex }, poe = (o) => this.mexe((x) => { x.decks = x.decks.map((y) => y.id === id ? { ...y, ...o } : y); }); poe({ cmd: d.ant.cmd, cards: d.ant.cards, mex: Date.now(), ant: { cmd: d.cmd, cards: d.cards, em: d.mex || d.at } }); this.irDeck(id); this.dizer('Voltou', () => { poe(an); this.dizer('Desfeito'); }); }
  fixarVersao(id) { this.mexe((x) => { x.decks = x.decks.map((y) => y.id === id ? { ...y, ant: { cmd: y.cmd, cards: y.cards, em: Date.now() }, mex: Date.now() } : y); }); this.dizer('Guardada'); }
  // abre o deck com o mesmo filtro da janela do diagnóstico
  cartasCom(k) { const x = db.todas.flatMap((c) => c.chaves).find((y) => semAcento(y) === semAcento(k)) || k; this.ir('galeria'); this.setState({ F: { ...F0(), sel: { ...F0().sel, chave: [x] } }, search: '', searchD: '' }); }
  verNoDeck(id, { tipo, cor }) { this.setState({ F: { ...F0(), diag: { tipo, cor } }, search: '', searchD: '', marcar: false }); this.irDeck(id); }
  // cartas em teste, fora da contagem
  talvez(id, c) { const d = this.deck(id), on = d.talvez.includes(c.id); this.mudaDeck(id, { talvez: on ? d.talvez.filter((x) => x !== c.id) : [...d.talvez, c.id] }); this.dizer(on ? 'Fora do Talvez' : 'No Talvez'); }
  paraTalvez(id, c) { const d = this.deck(id), an = { cards: d.cards, talvez: d.talvez }; this.mudaDeck(id, { cards: d.cards.filter((x) => x[0] !== c.id), talvez: [...d.talvez.filter((x) => x !== c.id), c.id] }); this.dizer('No Talvez', () => { this.mudaDeck(id, an); this.dizer('Desfeito'); }); }
  // marca ou desmarca a carta como comandante; quem sai volta para o deck
  comandar(id, c) {
    const d = this.deck(id), an = { cmd: d.cmd, cards: d.cards }, um = carta(d.cmd[0]), magica = /Instant|Sorcery/.test(c.frente); let cmd;
    if (d.cmd.includes(c.id)) cmd = d.cmd.filter((x) => x !== c.id && podeLiderar(carta(x), d.fmt)); else if (!um) cmd = [c.id];
    else if (d.fmt === 'Oathbreaker') cmd = magica ? [um.id, c.id] : [c.id, ...d.cmd.slice(1).filter((x) => cabe(carta(x), c.ident))]; else cmd = d.cmd.length === 1 && fazPar(um, c, d.fmt) ? [um.id, c.id] : [c.id];
    const cards = [...d.cards.filter((x) => !cmd.includes(x[0])), ...d.cmd.filter((x) => !cmd.includes(x)).map((x) => [x, 1])]; this.mudaDeck(id, { cmd, cards });
    this.dizer(cmd.includes(c.id) ? nome(c) + (cmd.length > 1 ? ' entrou no comando' : ' é o comandante') : nome(c) + ' saiu do comando', () => { this.mudaDeck(id, an); this.dizer('Desfeito'); });
  }
  chave(id, c) { const l = this.deck(id).chave || [], on = l.includes(c.id); this.mudaDeck(id, { chave: on ? l.filter((x) => x !== c.id) : [...l, c.id] }); this.dizer(on ? 'Não é mais chave' : 'Carta-chave'); }
  // ---- carrinho: listas de compras com quantidade
  comprar(k, pares) { const D = this.state.dados, x = listasDe(D).find((y) => y.id === k), an = { naLista: D.naLista, qtd: D.qtd }, novos = pares.filter(([id]) => !x.cards.includes(id)); if (!novos.length) { this.dizer('Já estão em ' + x.name, null, 'info'); return; } this.mexe((d) => { d.naLista = { ...d.naLista, [k]: [...novos.map((y) => y[0]), ...x.cards] }; d.qtd = { ...d.qtd, [k]: { ...d.qtd[k], ...Object.fromEntries(novos.filter((y) => y[1] > 1)) } }; }); this.dizer((novos.length === 1 ? '1 carta' : novos.length + ' cartas') + ' em ' + x.name, () => { this.mexe((d) => Object.assign(d, an)); this.dizer('Desfeito'); }); }
  tiraCompra(d, k, id) { d.naLista = { ...d.naLista, [k]: (d.naLista[k] || []).filter((x) => x !== id) }; d.qtd = { ...d.qtd, [k]: { ...d.qtd[k] } }; delete d.qtd[k][id]; }
  qtdCompra(k, c, q) { if (!q) { const { naLista, qtd } = this.state.dados; this.mexe((d) => this.tiraCompra(d, k, c.id)); this.dizer(nome(c) + ' saiu da lista', () => this.mexe((d) => { d.naLista = naLista; d.qtd = qtd; })); return; } this.mexe((d) => { d.qtd = { ...d.qtd, [k]: { ...d.qtd[k], [c.id]: Math.min(999, q) } }; }, 'q/' + k + c.id); }
  // comprou: entra no inventário e sai da lista
  comprei(k, c, q) { const { own, naLista, qtd } = this.state.dados; this.mexe((d) => { d.own = { ...own, [c.id]: Math.min(999, (own[c.id] || 0) + q) }; this.tiraCompra(d, k, c.id); }); this.dizer('No inventário: ' + nome(c), () => { this.mexe((d) => { d.own = own; d.naLista = naLista; d.qtd = qtd; }); this.dizer('Desfeito'); }); }
  setTenho(id, v) { this.mexe((d) => { d.own = { ...d.own }; if (v === null || v < 0) delete d.own[id]; else d.own[id] = Math.min(999, v); }, 'o/' + id); }
  mudaTenho(c, v) { this.setTenho(c.id, v); this.dizer(v === null || v < 0 ? 'Fora do inventário' : 'Inventário: ' + Math.min(999, v)); }
  mudaQtd(dk, c, v) { const d = this.deck(dk), mx = maximo(c); this.setQtd(dk, c.id, v); if (v <= mx && !d.cmd.includes(c.id)) this.dizer(v > 0 ? nome(c) + ': ' + v + ' no deck' : nome(c) + ' saiu do deck'); }
  setNota(id, t) { this.mexe((d) => { d.notes = { ...d.notes }; if (t) d.notes[id] = t; else delete d.notes[id]; }, 'n/' + id); }
// ---- coleções de cartas salvas: Compras e Salvas sempre existem
  guardar(c, el) { const r = el && caixa(el); this.abrir('guardar', { c: c.id, r }); }
  poeLista(d, k, f) { if (k === 'geral') d.saved = f(d.saved); else d.naLista = { ...d.naLista, [k]: f(d.naLista[k] || []) }; }
  naLista(k, id) { const x = listasDe(this.state.dados).find((y) => y.id === k), on = x.cards.includes(id); this.mexe((d) => on && x.compra ? this.tiraCompra(d, k, id) : this.poeLista(d, k, (l) => on ? l.filter((y) => y !== id) : [id, ...l])); this.dizer((on ? 'Fora de ' : 'Em ') + x.name); }
  novaLista(nm, id, compra) { if (Array.isArray(id) && id.length) { const nn = nm.trim().slice(0, 60), ja = listasDe(this.state.dados).find((x) => semAcento(x.name) === semAcento(nn)); if (!nn) return; if (ja) { this.variasNaLista(ja.id, id); return; } const k = id0(); this.lote(frase(id.length) + ' em ' + nn, (d) => { d.listas = [...d.listas, { id: k, name: nn, ...(compra ? { compra: true } : {}) }]; this.poeLista(d, k, () => [...id]); }); return; } const n = nm.trim().slice(0, 60), ja = listasDe(this.state.dados).find((x) => semAcento(x.name) === semAcento(n)); if (!n) return; if (ja) { if (id && !ja.cards.includes(id)) this.naLista(ja.id, id); else this.erro('Já existe'); return; } const k = id0(); if (!id) this.setState({ colecao: k }); this.mexe((d) => { d.listas = [...d.listas, { id: k, name: n, ...(compra ? { compra: true } : {}) }]; if (id) this.poeLista(d, k, () => [id]); }); this.dizer((id ? 'Em ' : 'Criada: ') + n); }
  nomeLista(k, nm) { const n = nm.trim().slice(0, 60); if (n) this.mexe((d) => { d.listas = d.listas.map((x) => x.id === k ? { ...x, name: n } : x); }, 'l/' + k); }
  matarLista(k) { const { listas, naLista } = this.state.dados; this.mexe((d) => { d.listas = listas.filter((x) => x.id !== k); d.naLista = { ...naLista }; delete d.naLista[k]; }); this.setState({ colecao: 'geral' }); this.dizer('Excluída', () => this.mexe((d) => { d.listas = listas; d.naLista = naLista; })); }
  setQtd(dk, id, q) { const d = this.deck(dk), c = carta(id), mx = maximo(c); if (d.cmd.includes(id)) { this.erro('É o comandante'); return; } if (q > mx) { q = mx; this.erro(mx === 1 ? 'Só 1 cópia' : 'Até ' + mx + ' cópias'); } q = Math.max(0, q); const tem = d.cards.some((x) => x[0] === id); this.mudaDeck(dk, { cards: !q ? d.cards.filter((x) => x[0] !== id) : tem ? d.cards.map((x) => x[0] === id ? [id, q] : x) : [...d.cards, [id, q]] }); }
  tirar(dk, c) { const { cards } = this.deck(dk); this.mudaDeck(dk, { cards: cards.filter((x) => x[0] !== c.id) }); this.dizer(nome(c) + ' saiu do deck', () => { this.mudaDeck(dk, { cards }); this.dizer('Desfeito'); }); }
  addExtra(dk, id) { const d = this.deck(dk); if (d.extras.includes(id)) { this.erro('Já está em ' + d.name); return; } this.mudaDeck(dk, { extras: [...d.extras, id] }); this.dizer('Adicionado'); }
  tiraExtra(dk, id) { const d = this.deck(dk); this.dizer('Removido'); this.mudaDeck(dk, { extras: d.extras.filter((x) => x !== id) }); }
  porNoDeck(dk, c, menu) { const d = this.deck(dk), n = (d.cards.find((x) => x[0] === c.id) || [0, 0])[1]; if (c.ficha ? d.extras.includes(c.id) : d.cmd.includes(c.id) || n >= maximo(c)) { this.erro('Já está em ' + d.name); return; } const tv = d.talvez; if (c.ficha) this.addExtra(dk, c.id); else { this.setQtd(dk, c.id, n + 1); if (tv.includes(c.id)) this.mudaDeck(dk, { talvez: tv.filter((x) => x !== c.id) }); } const ruim = naoVale(c, d.fmt); this.dizer(ruim ? 'Adicionada, mas é proibida em ' + d.fmt : 'Adicionada a ' + d.name, () => { if (c.ficha) this.tiraExtra(dk, c.id); else { this.setQtd(dk, c.id, n); this.mudaDeck(dk, { talvez: tv }); } }, ruim ? 'erro' : 'ok'); if (menu) this.fechar(); }
  trocar(dk, sai, entra) { const an = this.deck(dk).cards; this.mudaDeck(dk, { cards: an.map((x) => x[0] === sai.id ? [entra.id, Math.min(x[1], maximo(entra))] : x) }); this.irDeck(dk); this.dizer('Trocada por ' + nome(entra), () => { this.mudaDeck(dk, { cards: an }); this.dizer('Desfeito'); }); }
  criar(d, aviso = 'Criado') { this.mexe((x) => { x.decks = [...x.decks, d]; }); this.irDeck(d.id); this.dizer(aviso); }
  duplicar(id) { const o = this.deck(id), n = novoDeck({ ...copia(o) }); n.id = id0(); n.at = Date.now(); let k = 2; const b = o.name || 'Deck'; while (this.state.dados.decks.some((x) => x.name === b + ' ' + k)) k++; n.name = b + ' ' + k; this.mexe((d) => { d.decks = [...d.decks, n]; const tg = { ...d.tagged }; d.tags = [...d.tags, ...d.tags.filter((t) => t.deck === id).map((t) => { const x = { ...t, id: id0() + t.id, deck: n.id }; tg[x.id] = [...(tg[t.id] || [])]; return x; })]; d.tagged = tg; }); this.dizer('Duplicado'); }
  excluir(id) { if (this.state.mata !== id) { this.setState({ mata: id }); return; } const { decks, tags, tagged } = this.state.dados, o = this.deck(id), i = decks.indexOf(o), mt = tags.filter((t) => t.deck === id); this.mexe((d) => { d.decks = decks.filter((x) => x !== o); d.tags = tags.filter((t) => t.deck !== id); d.tagged = Object.fromEntries(Object.entries(tagged).filter(([k]) => !mt.some((t) => t.id === k))); }); this.setState({ mata: null }); this.dizer('Excluído', () => { this.mexe((d) => { d.decks = [...d.decks.slice(0, i), o, ...d.decks.slice(i)]; d.tags = [...d.tags, ...mt]; d.tagged = { ...d.tagged, ...Object.fromEntries(mt.map((t) => [t.id, tagged[t.id] || []])) }; }); this.dizer('Desfeito'); }); }

  // ---- tags
  tagsVisiveis(dk = this.state.page === 'deck' ? this.state.d : null) { return this.state.dados.tags.filter((t) => !t.deck || t.deck === dk); }
  tagsDe(c, dk) { const g = this.state.dados.tagged; return this.tagsVisiveis(dk).filter((t) => (g[t.id] || []).includes(c.id)); }
  novaTag(name, deck, card) { const id = id0(); this.mexe((d) => { d.tags = [...d.tags, { id, name, deck }]; d.tagged = { ...d.tagged, [id]: [card] }; }); this.dizer('Tag criada'); }
  marcarTag(t, c) { const x = this.state.dados.tags.find((y) => y.id === t), on = (this.state.dados.tagged[t] || []).includes(c); this.dizer((on ? 'Sem a tag ' : 'Com a tag ') + x.name); this.mexe((d) => { d.tagged = { ...d.tagged, [t]: sem(d.tagged[t] || [], c) }; }); }
  matarTag(id) { this.mexe((d) => { d.tags = d.tags.filter((t) => t.id !== id); d.tagged = { ...d.tagged }; delete d.tagged[id]; }); this.setState((s) => ({ F: { ...s.F, sel: { ...s.F.sel, tags: s.F.sel.tags.filter((x) => x !== id) } } })); this.dizer('Tag excluída'); }
  poeTags(d, lista, dk) { d.tags = d.tags.slice(); d.tagged = { ...d.tagged }; lista.forEach((t) => { const al = t.todos ? null : dk; let x = d.tags.find((y) => semAcento(y.name) === semAcento(t.name) && (y.deck || null) === al); if (!x) { x = { id: id0() + d.tags.length, name: t.name, deck: al }; d.tags.push(x); } d.tagged[x.id] = [...new Set([...(d.tagged[x.id] || []), ...t.cards])]; }); }

  // ---- importar
  importar(d) { this.abrir('importar', { d }); }
  criarDaLista({ nome: nm, fmt, cmd, itens: L, tags, miss, talvez = [] }) { const d = novoDeck({ name: (nm || '').trim() || (cmd[0] ? nome(carta(cmd[0])) : 'Deck'), fmt, cmd, cards: L.filter((x) => !x.c.ficha && !cmd.includes(x.c.id)).map((x) => [x.c.id, x.q]), extras: L.filter((x) => x.c.ficha).map((x) => x.c.id), talvez }); this.mexe((x) => { x.decks = [...x.decks, d]; this.poeTags(x, tags, d.id); }); this.irDeck(d.id); miss.length ? this.erro('Criado, mas ' + miss.length + (miss.length > 1 ? ' cartas não foram encontradas' : ' carta não foi encontrada')) : this.dizer('Criado'); }
  juntarLista(id, P, tags, modo, tv = []) { const d = this.deck(id), an = { cards: d.cards, extras: d.extras, talvez: d.talvez, ant: d.ant, mex: d.mex }, at = { tags: this.state.dados.tags, tagged: this.state.dados.tagged }, pr = P.filter((x) => !x.ficha && !x.lider && x.para > 0), m = new Map(modo === 'troca' ? [] : d.cards); pr.forEach((x) => m.set(x.c.id, x.para)); const ex = P.filter((x) => x.ficha && !x.de).map((x) => x.c.id), n = pr.reduce((s, x) => s + Math.max(0, x.para - x.de), 0) + ex.length;
    this.mexe((x) => { x.decks = x.decks.map((y) => y.id === id ? { ...y, ...comAnterior(y, { cards: [...m] }, Date.now(), modo === 'troca'), extras: [...y.extras, ...ex], talvez: [...new Set([...y.talvez, ...tv])].filter((k) => !m.has(k) && !y.cmd.includes(k)) } : y); this.poeTags(x, tags, id); }); this.irDeck(id); this.dizer(modo === 'troca' ? 'Lista trocada' : n === 1 ? '1 adicionada' : n + ' adicionadas', () => { this.mexe((x) => { x.decks = x.decks.map((y) => y.id === id ? { ...y, ...an } : y); Object.assign(x, at); }); this.dizer('Desfeito'); }); }

  // ---- Oathbreaker a partir de outro deck
  cortadas() { return this.state.pref.cortes[this.state.d] || []; }
  cortar(id) { this.setPref({ cortes: { ...this.state.pref.cortes, [this.state.d]: sem(this.cortadas(), id) } }); }
  ficam() { const k = this.cortadas(), l = itens(this.deck()).filter((x) => !k.includes(x.c.id)); return { l, n: l.reduce((n, x) => n + x.q, 0) }; }
  pronto() { const { l, n } = this.ficam(), d = this.deck(); this.setState({ marcar: false }); if (n > 60 || !this.cortadas().length) { if (this.cortadas().length) this.dizer('Marcas guardadas, ' + n + '/60', null, 'info'); return; } this.abrir('novo', { fmt: 'Oathbreaker', cards: l.map((x) => [x.c.id, x.q]), dica: l.filter((x) => podeLiderar(x.c, 'Oathbreaker')).map((x) => x.c.id), extras: d.extras }); }

  // ---- imagem e texto
  ver(c) { this.abrir('ver', { c: c.id }); }
  tocar(c) { const t = Date.now(); if (this.ult && this.ult.c === c && t - this.ult.t < 330) { clearTimeout(this.esp); this.ult = null; this.copiarImg(this.veste(c)); return; } this.ult = { c, t }; clearTimeout(this.esp); this.esp = setTimeout(() => this.ver(c), 300); }
  async copiarImg(c, lado) { if (!c.img) { this.erro('Sem imagem'); return; } this.dizer('Copiando', null, 'info'); await copiarCarta(c, lado) ? this.dizer('Imagem copiada') : this.erro('Cópia bloqueada. Segure a imagem.'); }
  async copiarTxt(c, f) { await copiarTexto(textoDaCarta(c, f)) ? this.dizer('Texto copiado') : this.erro('Cópia bloqueada. Selecione o texto.'); }
  compartilhar(v) { if (v === 'cartas') this.abrir('lista', { d: this.state.d }); else this.abrir('compartilhar', { que: v }); }

  // ---- filtros
  nFiltros() { const F = this.state.F; return (F.diag ? 1 : 0) + F.cor.length + F.custo.length + F.rar.length + F.inv.length + F.marca.length + Object.values(F.sel).reduce((n, x) => n + x.length, 0); }
  flipF(k, v) { this.setState({ F: { ...this.state.F, [k]: sem(this.state.F[k], v) }, lim: 60 }); }
  flipSel(k, v) { const F = this.state.F; this.setState({ F: { ...F, sel: { ...F.sel, [k]: sem(F.sel[k], v) } }, lim: 60 }); }
  limparF() { this.setState({ F: F0(), lim: 60 }); }
  abrirLista(k) { this.setState({ aberto: k }); if (k === 'arte' && !db.arte) carregaArte().then(this.avisa); }
  avisa = () => this.setState((s) => ({ vz: s.vz + 1 }));
  ctx() { const s = this.state, D = s.dados; return { tags: (c) => this.tagsDe(c).map((t) => t.name), nota: (c) => D.notes[c.id] || '', tenho: (c) => D.own[c.id] || 0, salva: (c) => guardada(D, c.id), chave: (c) => s.page === 'deck' && !!this.deck()?.chave?.includes(c.id), avisa: this.avisa }; }
  FQ() { const s = this.state; return this.memo('fq', [s.searchD, s.dados, s.d, s.vz], () => consulta(s.searchD, this.ctx())); }
  avisoF() { return this.state.searchD.trim() ? this.FQ().warn.join('. ') : ''; }
  passa() { const s = this.state, D = s.dados; return this.memo('passa', [s.F, D, s.searchD, s.d, s.page, s.vz], () => { const F = s.F, q = this.FQ(), S = F.sel, T = S.tags.map((t) => new Set(D.tagged[t] || [])), A = db.arte ? S.arte.map((i) => cartasDaTag(db.arte, i)) : [], R = [];
    const ch = new Set(s.page === 'deck' ? this.deck()?.chave : []), dg = F.diag && s.page === 'deck' && linhaDo(this.deck(), F.diag); if (dg) { const no = new Set(dg.cartas.map((x) => x.c.id)); R.push((c) => no.has(c.id)); }
    if (F.cor.length) R.push((c) => { const k = c.cores || (c.terreno ? c.ident : ''); return k ? [...k].some((x) => F.cor.includes(x)) : F.cor.includes('C'); }); if (F.custo.length) R.push((c) => !c.terreno && F.custo.includes(custoK(c))); if (F.rar.length) R.push((c) => F.rar.includes(c.rar)); if (F.inv.length) R.push((c, n) => (F.inv.includes('tenho') && D.own[c.id] > 0) || (F.inv.includes('faltam') && !c.ficha && (D.own[c.id] || 0) < (n || 1)));
    if (F.marca.length) R.push((c) => (F.marca.includes('salvas') && guardada(D, c.id)) || (F.marca.includes('notas') && !!D.notes[c.id]) || (F.marca.includes('chave') && ch.has(c.id))); if (S.tipo.length) R.push((c) => tipos(c).some((x) => S.tipo.includes(x))); if (S.sub.length) R.push((c) => subtipos(c).some((x) => S.sub.includes(x))); if (S.fun.length) R.push((c) => S.fun.includes(c.fun)); if (T.length) R.push((c) => T.some((x) => x.has(c.id))); if (S.chave.length) R.push((c) => c.chaves.some((x) => S.chave.includes(x))); if (S.set.length) R.push((c) => S.set.includes(c.setNome)); if (A.length) R.push((c) => A.some((x) => x.has(c.i))); if (s.searchD.trim()) R.push(q.fn);
    return (c, n) => R.every((f) => f(c, n)); }); }
  listas() { const s = this.state, dk = s.page === 'deck' ? this.deck() : null, base = () => this.memo('base', [dk], () => dk ? [...itens(dk), ...[...dk.extras, ...dk.talvez].map(carta).filter(Boolean).map((c) => ({ c, q: 1 }))] : db.todas.map((c) => ({ c, q: 1 })));
    const conta = (k, de, rot, extra) => () => this.memo('op_' + k, [dk, s.pref.lingua, db.pronto], () => { const n = new Map(); base().forEach(({ c, q }) => de(c).forEach((v) => n.set(v, (n.get(v) || 0) + q))); return [...n].map(([v, q]) => ({ v, n: q, nome: rot(v), b: semAcento(v + ' ' + rot(v) + ' ' + (extra ? extra(v) : '')) })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt')); });
    const pt = s.pref.lingua === 'pt', id = (x) => x, R = Object.fromEntries(s.dados.tags.map((t) => [t.id, t.name])), rArte = (i) => db.arte ? db.arte.t[i][1] : '', inv = this.inv ||= Object.entries(ARTEPT).reduce((o, [a, b]) => ({ ...o, [b]: (o[b] || '') + ' ' + a }), {});
    return [{ k: 'tipo', n: 'Tipo', i: 'tipo', rot: tipoPt, op: conta('tipo', tipos, tipoPt) }, { k: 'sub', n: 'Subtipo', i: 'criatura', rot: subPt, op: conta('sub', subtipos, subPt, (v) => db.sub[v] || '') }, { k: 'fun', n: 'Categoria', i: 'grade', rot: (v) => FUNCOES[v], op: conta('fun', (c) => c.ficha ? [] : [c.fun], (v) => FUNCOES[v]) },
      { k: 'tags', n: 'Tags', i: 'tag', rot: (v) => R[v] || '', op: () => { const tem = new Set(base().map((x) => x.c.id)); return this.tagsVisiveis().map((t) => ({ v: t.id, nome: t.name, n: (s.dados.tagged[t.id] || []).filter((x) => tem.has(x)).length, b: semAcento(t.name) })); } },
      { k: 'chave', n: 'Habilidade', i: 'M13 3 5 14h6l-1 7 9-12h-6z', rot: (v) => pt ? CHAVEPT[v] || v : v, op: conta('chave', (c) => c.chaves, pt ? (v) => CHAVEPT[v] || v : id, (v) => CHAVEPT[v] || '') }, { k: 'set', n: 'Coleção', i: 'deck', rot: id, op: conta('set', (c) => c.setNome ? [c.setNome] : [], id) },
      { k: 'arte', n: 'Ilustração', i: 'arte', rot: rArte, espera: !db.arte, op: () => !db.arte ? [] : this.memo('op_arte', [db.arte, dk], () => { const no = dk && new Set(base().map((x) => x.c.i)); return db.arte.t.map((t, i) => { let n = t[4].length; if (no) { n = 0; cartasDaTag(db.arte, i).forEach((x) => { if (no.has(x)) n++; }); } return { v: i, nome: t[1], n, b: semAcento(t[1] + ' ' + t[2].join(' ') + (inv[t[0]] || '')) }; }).filter((x) => x.n || (!dk && db.arte.t[x.v][3].length)).sort((a, b) => b.n - a.n); }) }]; }
  galeria() { const s = this.state, f = this.passa(), o = this.FQ().opt; return this.memo('gal', [f, o, s.pref.lingua, this.vis()], () => { const l = db.todas.filter((c) => f(c, 1)); return ordena(l, o, comparador(this.vis())); }); }
  // na busca, "Mais usadas" quer dizer as que mais combinam com o que foi escrito
  emOrdem(l) { const v = this.vis(), q = this.achadas().avancada && /(^|\s)order:/i.test(this.state.qqD); return this.memo('emOrdem', [l, v, this.state.pref.lingua], () => q || v.ordem === 'uso' ? (v.desc && !q ? l.slice().reverse() : l) : l.slice().sort(comparador(v))); }
  ordemDeck() { const o = this.FQ().opt; if (!o.ordem) { const k = comparador(this.vis(), this.deck().chave || []); return (a, b) => k(a.c, b.c); } const p = new Map(ordena(itens(this.deck()).map((x) => x.c), o).map((c, i) => [c.id, i])); return (a, b) => p.get(a.c.id) - p.get(b.c.id); }
  naTela() { return this.state.page === 'deck' ? itens(this.deck()).filter((x) => this.passa()(x.c, x.q)).reduce((n, x) => n + x.q, 0) : this.galeria().length; }

  // ---- buscas
  soltas(q, l) { const n = semAcento(q.trim()).replace(/\s+/g, ' '), pal = n.includes(' ') ? consulta(q).fn : null, r = []; l.forEach((c) => { let x = nota(c, n); if (x > 90 && pal && pal(c)) x = 7; if (x < 90) r.push([x + (c.ficha ? .4 : 0), c]); }); return r.sort((a, b) => a[0] - b[0] || a[1].rank - b[1].rank || a[1].nome.localeCompare(b[1].nome)).map((x) => x[1]); }
  achadas() { const s = this.state, av = AVANCADA.test(s.qqD); return this.memo('ach', [s.qqD, s.subs, s.pref.lingua, s.vz, av ? s.dados : 0], () => { const q = s.qqD.trim(), P = av ? consulta(q, this.ctx()) : null, pool = s.subs.length ? db.todas.filter((c) => subtipos(c).some((x) => s.subs.includes(x))) : db.todas; let l = [];
    if (av) l = ordena(pool.filter(P.fn), P.opt, (a, b) => a.rank - b.rank); else if (q) l = this.soltas(q, pool); else if (s.subs.length) l = pool.slice().sort((a, b) => a.rank - b.rank); const n = semAcento(q), subs = [];
    if (q && !av) { const k = this.memo('subs', [db.pronto], () => { const m = new Map(); db.todas.forEach((c) => subtipos(c).forEach((x) => m.set(x, (m.get(x) || 0) + 1))); return [...m]; }); k.forEach(([v, c]) => { if (!s.subs.includes(v) && (semAcento(v).startsWith(n) || semAcento(db.sub[v] || '').startsWith(n))) subs.push([v, c]); }); subs.sort((a, b) => b[1] - a[1]); }
    return { avancada: av, l, aviso: P ? P.warn.join('. ') : '', subs: subs.slice(0, this.m ? 4 : 6) }; }); }
  achadasDeck(ja) { const s = this.state, t = ja ? s.dk : s.dkD, d = this.deck(), id = identidade(d), tem = d.cmd.length > 0; return this.memo('achD', [t, id, tem, s.pref.lingua, s.vz], () => { const q = t.trim(); if (!q) return { l: [], aviso: '' }; const av = AVANCADA.test(q), P = av ? consulta(q, this.ctx()) : null, l = av ? ordena(db.todas.filter(P.fn), P.opt, (a, b) => a.rank - b.rank) : this.soltas(q, db.todas), n = semAcento(q); let r = l; if (tem && !(P && P.opt.ordem)) { const ex = l.filter((c) => semAcento(c.nome) === n || (c.pt && semAcento(c.pt.nome) === n)), x = l.filter((c) => !ex.includes(c)); r = [...ex, ...x.filter((c) => cabe(c, id)), ...x.filter((c) => !cabe(c, id))]; } return { l: r.slice(0, 40), aviso: P ? P.warn.join('. ') : '' }; }); }
  decksCom(id) { return this.state.dados.decks.filter((d) => d.cmd.includes(id) || d.extras.includes(id) || d.cards.some((x) => x[0] === id)).map((d) => d.name).join(', '); }
  jogo(d) { const s = this.state.sim, B = this.memo('B', [d.cmd, d.cards, d.fmt, s.opp], () => pecas(d, s.opp)), h = this.memo('mao', [B, s.hs, s.mull], () => mao(B, s.hs, s.mull)); return { B, mao: h, jogo: this.memo('jogo', [B, h, s.gs, s.opp, s.forca], () => partida(B, h, s.gs, s.opp, s.forca)), med: this.memo('med', [B, s.opp, s.forca], () => media(B, s.opp, s.forca)) }; }
  tema() { const s = this.state, d = s.pronto && s.page === 'deck' && this.deck(); return tema(s.pref.tema, d ? identidade(d) : null); }

  render() {
    const s = this.state, t = this.tema(), D = DENSIDADE[s.pref.dens][this.m ? 'm' : 'd'], v = Object.entries({ bg: t.bg, raise: t.raise, line: t.line, line2: t.line2, text: t.text, muted: t.muted, soft: t.soft, on: t.on, proibida: s.pref.tema === 'dia' ? '#c4200f' : '#ff5a47', accent: t.a, sel: t.b, cols: this.colunas(), pad: D.pad, head: D.head, hf: D.hf, row: D.row, z: this.z, lado: this.lado + 'px' }).map(([k, x]) => `--${k}:${x}`).join(';') + (this.z === 1 ? '' : ';zoom:' + this.z);
    if (document.documentElement.style.background !== t.bg) { document.documentElement.style.background = t.bg; document.querySelector('meta[name=theme-color]').content = t.bg; }
    if (!s.pronto) return <div class="app" style={v}>{s.falha ? <div class="cen" style="flex:1;align-content:center;gap:20px"><p class="T" style="font-size:44px">{s.falha}</p><Botao i="refazer" prin fn={() => this.carregar()}>Tentar</Botao></div> : <div class="barra" role="status" aria-label="Carregando as cartas" />}</div>;
    if (s.page === 'boosters') { if (!Simulador) carregaSimulador().then(() => this.setState({}), () => this.erro('Os boosters não carregaram')); return <div class={`app ${this.m ? 'm' : ''}`} style={v}>{Simulador ? <Simulador a={this} /> : <div class="barra" role="status" aria-label="Carregando" />}{s.toast && <Aviso key={s.toast.k} a={this} x={s.toast} />}</div>; }
    const lado = <aside aria-label="Filtros" class="x0 f" style="width:var(--lado);align-items:stretch;position:relative"><div class="x1 lr rol"><Filtros a={this} /></div><Alca a={this} /></aside>, d = s.page === 'deck' && this.deck(), gal = s.page === 'galeria' ? this.galeria() : null;
    return <div class={`app ${this.m ? 'm' : ''}`} style={v}><Topo a={this} />
      {s.page === 'inicio' && <Inicio a={this} />}{s.page === 'keywords' && <Palavras a={this} />}{s.page === 'salvas' && <Salvas a={this} />}
      {gal && <div class="f x1" style="min-height:0;align-items:stretch">{!this.m && lado}<div key="gal" class="x1 rol entra" tabIndex={0} aria-label="Galeria">{this.avisoF() && <p role="status" class="lb ac" style="padding:14px 20px">{this.avisoF()}</p>}<Cab a={this} nome="Galeria" q={gal.length.toLocaleString('pt-BR')}>{!this.m && <BotaoExibir a={this} class="ll sem" style="margin:0 -20px 0 auto;height:100%;min-height:0;font-size:14px" />}</Cab>{!gal.length && <p class="S" style="padding:40px 24px;font-size:24px">Nenhuma carta</p>}<Pilha a={this} itens={gal.map((c) => ({ c }))} /><div style="height:80px" /></div></div>}
      {gal && this.m && <div class="f lt x0"><BotaoExibir a={this} class="x1 lr" style="min-height:56px" /><Botao i="filtro" class="x1" style="min-height:56px" fn={() => this.abrir('filtros')}>Filtros{this.nFiltros() ? ` (${this.nFiltros()})` : ''}</Botao></div>}
      {d && (this.m ? <main class="x1 fc" style="min-height:0"><Deck a={this} /></main> : <div class="f x1" style="min-height:0;align-items:stretch">{(s.view === 'cartas' || s.view === 'graficos') && lado}<main class="x1 fc" style="min-height:0"><Deck a={this} /></main></div>)}
      {d && s.dkA && s.dkD.trim() && <Achadas a={this} />}
      {s.sel && <Barra a={this} />}
      {s.janelas.map((j) => { const J = JAN[j.t]; return <J key={j.k} a={this} j={j} />; })}
      {s.toast && <Aviso key={s.toast.k} a={this} x={s.toast} />}
    </div>;
  }
}
