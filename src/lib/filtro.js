// Regra dos filtros: cada marca restringe mais, e a carta precisa ter todas ao mesmo tempo.
// Exceção: custo, raridade e coleção. A carta só tem um de cada, então ali vale qualquer um dos marcados.
import { tipos, subtipos } from './cartas.js';

export const UM_SO = ['custo', 'rar', 'set'];
const custoK = (c) => c.mv > 6 ? '7+' : String(Math.floor(c.mv));
export const coresDe = (c) => c.cores || (c.terreno ? c.ident : '') || 'C';
export const funcoesDe = (c) => c.ficha ? [] : [...new Set([c.fun, ...(c.funs || '')])];
// x: { tags: [conjuntos de ids], artes: [conjuntos de posições], tem(c), salva(c), nota(c), chave(c) }
export function filtra(F, x) {
  const S = F.sel, R = [], todas = (l, de) => { if (l.length) R.push((c) => { const t = de(c); return l.every((v) => t.includes(v)); }); };
  todas(F.cor, coresDe); todas(S.tipo, tipos); todas(S.sub, subtipos); todas(S.fun, funcoesDe); todas(S.chave, (c) => c.chaves);
  if (F.custo.length) R.push((c) => !c.terreno && F.custo.includes(custoK(c))); if (F.rar.length) R.push((c) => F.rar.includes(c.rar)); if (S.set.length) R.push((c) => S.set.includes(c.setNome));
  x.tags.forEach((t) => R.push((c) => t.has(c.id))); x.artes.forEach((t) => R.push((c) => t.has(c.i)));
  if (F.inv.includes('tenho')) R.push((c) => x.tem(c) > 0); if (F.inv.includes('faltam')) R.push((c, n) => !c.ficha && x.tem(c) < (n || 1));
  for (const k of ['salvas', 'notas', 'chave']) if (F.marca.includes(k)) R.push({ salvas: x.salva, notas: x.nota, chave: x.chave }[k]);
  return R;
}
// opções que não combinam entre si trocam de lugar em vez de zerar a lista
export function alterna(l, v, k, noDeck) {
  if (l.includes(v)) return l.filter((x) => x !== v);
  if (k === 'cor') return v === 'C' ? ['C'] : [...l.filter((x) => x !== 'C'), v];
  return k === 'inv' && !noDeck ? [v] : [...l, v];
}
