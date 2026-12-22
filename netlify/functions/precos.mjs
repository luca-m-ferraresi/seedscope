// Preços por desgaste, a partir das vendas e dos anúncios do Skinport (API pública: docs.skinport.com).
// Uma resposta só, com todas as skins do site, guardada na rede do Netlify e igual para todos os visitantes.
import { CATALOGO } from '../../servidor/catalogo.mjs';

const API = 'https://api.skinport.com/v1/', DESGASTE = { 'Factory New': 'FN', 'Minimal Wear': 'MW', 'Field-Tested': 'FT', 'Well-Worn': 'WW', 'Battle-Scarred': 'BS' };
const ESPERA = 6 * 60; // depois de um 429 o Skinport exige 5 minutos sem nenhum pedido
let pausaAte = 0, ultimo = null;

// Sem conta, o limite do Skinport é dividido com quem usa a mesma rede. Se os preços caírem muito, crie um acesso
// gratuito no Skinport e preencha estas duas variáveis no Netlify para ter um limite só seu.
const acesso = () => { const { SKINPORT_CLIENT_ID: i, SKINPORT_CLIENT_SECRET: s } = process.env; return i && s ? { Authorization: 'Basic ' + Buffer.from(`${i.trim()}:${s.trim()}`).toString('base64') } : {}; };
async function pedir(caminho) {
  const r = await fetch(API + caminho, { headers: { 'Accept-Encoding': 'br', ...acesso() }, signal: AbortSignal.timeout(9000) });
  if (r.status === 429) pausaAte = Date.now() + ESPERA * 1000;
  if (!r.ok) throw new Error(`${caminho.split('?')[0]}: ${r.status}`);
  return r.json();
}
async function dolarDoDia() {
  try { const [x] = await (await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json', { signal: AbortSignal.timeout(5000) })).json(); return +x.valor > 0 ? +x.valor : null; } catch { return null; }
}
const achar = x => { const m = /^(.*) \((Factory New|Minimal Wear|Field-Tested|Well-Worn|Battle-Scarred)\)$/.exec(x.market_hash_name ?? ''); return m ? [CATALOGO[m[1] + '|' + (x.version ?? '')], DESGASTE[m[2]]] : []; };

/** { "arma:pintura": { FT: [preço, vendas, dias, menor anúncio, anúncios, página] } }. Dias = 0 quando só há anúncio. */
export function juntar(vendas, itens) {
  const p = {}, casa = (id, w) => ((p[id] ??= {})[w] ??= [null, 0, 0, null, 0, null]), pagina = u => (u?.startsWith('https://skinport.com/item/') ? u.slice(26) : null);
  for (const x of vendas) {
    const [id, w] = achar(x), m = x.last_30_days, t = x.last_90_days;
    if (!id) continue;
    const [f, dias] = m?.volume >= 5 && m.median > 0 ? [m, 30] : t?.volume > 0 && t.median > 0 ? [t, 90] : [];
    if (f) { const c = casa(id, w); c[0] = f.median; c[1] = f.volume; c[2] = dias; c[5] = pagina(x.item_page); }
  }
  for (const x of itens) {
    const [id, w] = achar(x);
    if (!id || !(x.min_price > 0)) continue;
    const c = casa(id, w); c[3] = x.min_price; c[4] = x.quantity; c[5] ??= pagina(x.item_page);
    if (c[0] == null) c[0] = x.min_price;
  }
  return p;
}

const responder = (o, s, velho) => Response.json(o, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': `public, durable, max-age=${s}, stale-while-revalidate=${velho}`, 'Netlify-Vary': 'query=nada' } });

export default async () => {
  if (Date.now() >= pausaAte) {
    try {
      const [vendas, itens, dolar] = await Promise.all([pedir('sales/history?app_id=730&currency=BRL'), pedir('items?app_id=730&currency=BRL&tradable=0').catch(e => { console.error('Skinport', e.message); return []; }), dolarDoDia()]);
      const precos = juntar(vendas, itens);
      if (Object.keys(precos).length) { ultimo = { em: Date.now(), dolar, precos }; return responder(ultimo, 3 * 3600, 24 * 3600); }
      console.error('Skinport respondeu sem nenhuma skin do site');
    } catch (e) { console.error('Skinport', e.message); }
  }
  return ultimo ? responder(ultimo, ESPERA, 3600) : responder({ erro: 1 }, ESPERA, 0); // guarda o erro também, para não insistir durante o bloqueio
};

export const config = { path: '/api/precos', method: 'GET', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
