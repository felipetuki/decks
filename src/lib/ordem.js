// Critérios de ordenação das cartas, para o deck e a galeria.
import { nome, FUNCOES } from './cartas.js';

export const ORDENS = [['uso', 'Mais usadas'], ['nome', 'Nome'], ['cmc', 'CMC'], ['cor', 'Cor'], ['raridade', 'Raridade'], ['funcao', 'Função'], ['chave', 'Chave']];
export const VIS = { deck: { modo: 'carta', junto: false, lado: false, por: 2, ordem: 'cmc', desc: false }, galeria: { modo: 'carta', junto: true, lado: false, por: 2, ordem: 'uso', desc: false } };
const FUN = Object.keys(FUNCOES), col = new Intl.Collator('pt', { sensitivity: 'base', numeric: true });
// branco, azul, preto, vermelho, verde, multicor, incolor e terrenos no fim
const cor = (c) => c.terreno ? 60 : !c.cores ? 50 : c.cores.length > 1 ? 10 + c.cores.length : 'WUBRG'.indexOf(c.cores);
const CHAVES = { uso: (c) => c.rank, cmc: (c) => c.mv, cor, raridade: (c) => c.rar, funcao: (c) => FUN.indexOf(c.fun), chave: (c, k) => k.includes(c.id) ? 0 : 1 };
// quem empata segue por custo e nome, sempre do menor para o maior
export function comparador({ ordem, desc }, chaves = []) {
  const s = desc ? -1 : 1, porNome = (a, b) => col.compare(nome(a), nome(b)); if (ordem === 'nome') return (a, b) => porNome(a, b) * s;
  const K = CHAVES[ordem] || CHAVES.cmc; return (a, b) => (K(a, chaves) - K(b, chaves)) * s || (ordem === 'uso' ? a.ficha - b.ficha : a.mv - b.mv) || porNome(a, b);
}
