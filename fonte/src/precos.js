// Preços por desgaste vindos de api/precos (netlify/functions/precos.mjs), mais o que se sabe sobre o valor de cada seed.
import { create } from 'zustand';
import { guiaDe, faixaDe, tabelaFade, desgasteDe, DESGASTES } from './motor.js';
import { VALOR } from './listas.js';

export const usePrecos = create(() => ({ precos: null, dolar: null, em: 0 }));
export async function carregarPrecos() {
  try { const j = await (await fetch('api/precos')).json(); if (j.precos) usePrecos.setState(j); } catch { /* sem preços o site funciona igual */ }
}

const abrir = c => c && { valor: c[0], vendas: c[1], dias: c[2], menor: c[3], anuncios: c[4], link: c[5] && 'https://skinport.com/item/' + c[5] };
/** Preço em cada desgaste que a skin pode ter. */
export const porDesgaste = (precos, s) => DESGASTES.filter(w => w.ate > s.mn && w.de < s.mx).map(w => ({ w, p: abrir(precos?.[s.d + ':' + s.pi]?.[w.sigla]) }));
/** [menor, maior] preço da skin, para o catálogo. */
export function extremos(precos, s) {
  const c = Object.values(precos?.[s.d + ':' + s.pi] ?? {}).filter(c => c[0] > 0), vendidos = c.filter(c => c[2]); // anúncio sozinho pode ter preço fora da realidade
  const l = (vendidos.length ? vendidos : c).map(c => c[0]);
  return l.length ? [Math.min(...l), Math.max(...l)] : null;
}

/** O preço para mostrar neste seed e float, e de onde ele vem. */
export function precoDe({ precos, dolar }, s, seed, flt) {
  const w = desgasteDe(flt), base = abrir(precos?.[s.d + ':' + s.pi]?.[w.sigla]), faixa = faixaDe(guiaDe(s), seed), fade = tabelaFade(s)?.[seed] >= 95, ref = VALOR[s.n];
  const venda = ref?.vendas[seed], vezes = venda ? null : ref?.faixas[faixa?.name]?.[w.sigla];
  if (venda?.[w.sigla]) return { tipo: 'venda', w, base, ref, ...venda[w.sigla], valor: dolar ? venda[w.sigla].usd * dolar : null };
  if (!base) return { tipo: 'nada', w };
  if (vezes) return { tipo: 'faixa', w, base, ref, faixa, vezes, valor: base.valor * vezes };
  if (faixa || fade) return { tipo: 'piso', w, base, faixa, venda: venda && Object.values(venda)[0], valor: base.valor };
  return { tipo: 'comum', w, base, valor: base.valor };
}

const f = o => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', ...o }), inteiro = f({ maximumFractionDigits: 0 }), cent = f({}), redondo = f({ maximumSignificantDigits: 2, maximumFractionDigits: 0 });
export const reais = v => (v < 100 ? cent : inteiro).format(v);
export const cercaDe = v => redondo.format(v);
