// Consulta de preços usada pelo site publicado (netlify/functions) e pelo servidor do computador (servidor.mjs).
// Só lê anúncios, e só de skins, seeds e faixas de float que o site usa.
import { CATALOGO } from './catalogo.mjs';

// As mesmas fatias de float de fonte/src/precos.js
const CORTES = [0, 0.01, 0.02, 0.04, 0.07, 0.09, 0.11, 0.15, 0.18, 0.21, 0.27, 0.38, 0.42, 0.45, 0.5, 0.6, 0.8, 1];

/** Transforma o pedido do site na consulta ao CSFloat. Devolve null se o pedido não for de uma skin do catálogo. */
export function montarConsulta(p) {
  const n = k => { const t = p.get(k); return t != null && t !== '' && String(+t) === t ? +t : null; }; // "0.10" e "1e3" não passam: cada pedido tem uma forma só
  const d = n('d'), pi = n('pi'), seed = n('seed'), min = n('min'), max = n('max'), faixa = CATALOGO[`${d}:${pi}`];
  if (!faixa) return null;
  const q = new URLSearchParams({ def_index: d, paint_index: pi, category: 1, type: 'buy_now', sort_by: 'lowest_price', limit: 50 });
  if (p.has('seed')) { if (!Number.isInteger(seed) || seed < 0 || seed > 1000 || p.has('min') || p.has('max')) return null; q.set('paint_seed', seed); return String(q); }
  if (min == null || max == null || min >= max || !(CORTES.includes(min) || min === faixa[0]) || !(CORTES.includes(max) || max === faixa[1])) return null;
  q.set('min_float', min); q.set('max_float', max);
  return String(q);
}

const enxugar = l => {
  const r = l.reference ?? l.item?.reference ?? {}, i = l.item ?? {};
  return {
    id: String(l.id), preco: l.price, seed: i.paint_seed, float: i.float_value, base: r.base_price ?? null, fator: r.float_factor ?? null, previsto: r.predicted_price ?? null, qtd: r.quantity ?? null,
    adesivos: [...(i.stickers ?? []), ...(i.keychains ?? [])].reduce((a, x) => a + (x.reference?.price ?? 0), 0)
  };
};

/** { em, anuncios } ou { erro: 'chave' | 'limite' | 'rede' | 'csfloat', ate? } */
export async function consultar(q, chave, base = 'https://csfloat.com/api/v1') {
  let r;
  try { r = await fetch(`${base}/listings?${q}`, { headers: { Authorization: chave, 'User-Agent': 'Seedscope' }, signal: AbortSignal.timeout(8000), redirect: 'error' }); } catch { return { erro: 'rede' }; }
  const volta = +r.headers.get('x-ratelimit-reset') * 1000, espera = +r.headers.get('retry-after') * 1000;
  const pausa = volta > Date.now() ? volta : Date.now() + (espera || 60e3);
  if (r.status === 429) return { erro: 'limite', ate: pausa };
  const j = await r.json().catch(() => null);
  if (j && (r.status === 401 || r.status === 403 || /logged in|authorization/i.test(j.message ?? ''))) return { erro: 'chave' };
  if (!r.ok || !j) return { erro: 'csfloat', status: r.status };
  const x = { em: Date.now(), anuncios: (Array.isArray(j) ? j : j.data ?? []).filter(l => l?.price > 0 && l.item).map(enxugar) };
  if (r.headers.get('x-ratelimit-remaining') === '0') x.pausa = pausa;
  return x;
}

/** Dólar de venda do dia (Banco Central). Sem ele, o site mostra os preços em dólar. */
export async function lerDolar(url = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json') {
  try { const [x] = await (await fetch(url, { signal: AbortSignal.timeout(6000) })).json(); return +x.valor > 0 ? { valor: +x.valor, data: x.data } : null; } catch { return null; }
}
