// Preço por desgaste (api/precos, do Skinport), seeds que têm gráfico de vendas (api/seeds, do cs2pattern-prices.com)
// e o que foi pesquisado à mão sobre seeds caros (VALOR, em listas.js).
import { create } from 'zustand';
import { guiaDe, faixaDe, tabelaFade, desgasteDe, DESGASTES } from './motor.js';
import { VALOR, GRUPOS } from './listas.js';

export const usePrecos = create(() => ({ precos: null, dolar: null, em: 0, grupos: GRUPOS }));
const buscar = async (u, ok) => { try { const j = await (await fetch(u)).json(); if (ok(j)) usePrecos.setState(j); } catch { /* sem isso o site funciona igual */ } };
export const carregarPrecos = () => Promise.all([buscar('api/precos', j => j.precos), buscar('api/seeds', j => j.grupos)]);

const abrir = c => c && { valor: c[0], vendas: c[1], dias: c[2], menor: c[3], anuncios: c[4], link: c[5] && 'https://skinport.com/item/' + c[5] };
/** Preço em cada desgaste que a skin pode ter. */
export const porDesgaste = (precos, s) => DESGASTES.filter(w => w.ate > s.mn && w.de < s.mx).map(w => ({ w, p: abrir(precos?.[s.d + ':' + s.pi]?.[w.sigla]) }));
/** [menor, maior] preço da skin, para o catálogo. */
export function extremos(precos, s) {
  const c = Object.values(precos?.[s.d + ':' + s.pi] ?? {}).filter(c => c[0] > 0), vendidos = c.filter(c => c[2]); // anúncio sozinho pode ter preço fora da realidade
  const l = (vendidos.length ? vendidos : c).map(c => c[0]);
  return l.length ? [Math.min(...l), Math.max(...l)] : null;
}

/* Grupos de seeds do cs2pattern-prices.com. Os nomes dos endereços deles saem do nome da skin: "karambit/doppler-ruby". */
const PAGINA = 'https://cs2pattern-prices.com/weapons/', hifen = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ordem = id => +(/-(\d)$/.exec(id)?.[1] ?? 0);
const nomeGrupo = id => id.replace(/-(\d)$/, ' tier $1').replace(/-/g, ' ').replace(/(^| )(?!tier)[a-z]/g, c => c.toUpperCase()).replace('Fire Ice', 'Fire & Ice');
/** Grupos da skin, do mais valioso para o menos, ou null se ela não é acompanhada. */
export function gruposDaSkin(grupos, s) {
  const chave = hifen(s.w) + '/' + hifen(s.pn + ' ' + (s.ph ?? '')), g = grupos?.[chave];
  return g ? Object.entries(g).sort((a, b) => ordem(a[0]) - ordem(b[0])).map(([id, seeds]) => ({ id, seeds, nome: nomeGrupo(id), url: PAGINA + chave + '/' + id })) : null;
}
export const grupoDe = (grupos, s, seed) => { const g = gruposDaSkin(grupos, s)?.find(g => g.seeds.includes(seed)); return g ? { ...g, pagina: g.url + '/' + seed } : null; };

const ORDEM = DESGASTES.map(w => w.sigla), maisPerto = (l, flt) => l.reduce((a, b) => (a.float != null && b.float != null && Math.abs(b.float - flt) < Math.abs(a.float - flt) ? b : a));
/**
 * O preço para mostrar neste seed e float, e de onde ele vem. Do mais específico para o mais geral:
 * venda, mediana, oferta ou relato deste seed; mediana do grupo; faixa × preço comum; preço comum.
 */
export function precoDe({ precos, dolar, grupos }, s, seed, flt) {
  const w = desgasteDe(flt), W = w.sigla, base = abrir(precos?.[s.d + ':' + s.pi]?.[W]), guia = guiaDe(s), faixa = faixaDe(guia, seed), grupo = grupoDe(grupos, s, seed), ref = VALOR[s.n], reg = ref?.seeds?.[seed];
  const p = { w, base, faixa, grupo, ref }, emReais = usd => (dolar ? usd * dolar : null);
  if (reg?.[W]) { const r = maisPerto(reg[W], flt); return { ...p, r, tipo: ['mediana', 'oferta', 'relato'].find(k => r[k]) ?? 'venda', usd: r.usd, valor: emReais(r.usd) }; }
  const usd = ref?.grupos?.[grupo?.id]?.[W];
  if (usd) { const valor = emReais(usd); return base && valor && valor < base.valor * 1.1 ? { ...p, tipo: 'perto', usd, valor: base.valor } : { ...p, tipo: 'grupo', usd, valor }; }
  const vezes = ref?.fora?.includes(seed) ? null : ref?.faixas?.[faixa?.name]?.[W];
  if (vezes && base) return { ...p, tipo: 'faixa', vezes, valor: base.valor * vezes };
  const outro = reg && ORDEM.filter(k => reg[k]).sort((a, b) => Math.abs(ORDEM.indexOf(a) - ORDEM.indexOf(W)) - Math.abs(ORDEM.indexOf(b) - ORDEM.indexOf(W)))[0];
  if (outro) return { ...p, tipo: 'outro', outro, r: reg[outro][0] };
  if (!base) return { ...p, tipo: 'nada' };
  if (faixa || grupo || tabelaFade(s)?.[seed] >= 95) {
    const irmao = faixa && Object.entries(ref?.seeds ?? {}).find(([x, v]) => v[W] && !v[W][0].oferta && faixa.seeds.includes(+x));
    return { ...p, tipo: 'piso', valor: base.valor, irmao: irmao && { seed: irmao[0], usd: irmao[1][W][0].usd } };
  }
  return { ...p, tipo: 'comum', valor: base.valor };
}

const f = (moeda, o) => { const n = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: moeda, ...o }); return v => n.format(v).replace('US$', 'US$ ').replace(/\s+/g, '\u00a0'); };
const inteiro = f('BRL', { maximumFractionDigits: 0 }), cent = f('BRL'), redondo = f('BRL', { maximumSignificantDigits: 2, maximumFractionDigits: 0 }), usdInteiro = f('USD', { maximumFractionDigits: 0 }), usdCent = f('USD');
export const reais = v => (v < 100 ? cent : inteiro)(v);
export const cercaDe = v => redondo(v);
export const dolares = v => (v < 100 && v % 1 ? usdCent : usdInteiro)(v);
/** "2026-12-09" vira "9 de dezembro de 2026"; "2021" fica como está. */
export const quandoFoi = d => (d.length > 4 ? new Date(d + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : d);
