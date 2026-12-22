// Quais seeds o cs2pattern-prices.com acompanha em cada skin, para o site saber de qual deles mostrar o gráfico de vendas.
// Lê o mapa do site deles (sitemap.xml) uma vez por dia. Os preços não passam por aqui: ficam no gráfico que eles oferecem para outros sites.
import { responder } from '../../servidor/responder.mjs';

const MAPA = 'https://cs2pattern-prices.com/sitemap.xml', PAGINA = /<loc>https:\/\/cs2pattern-prices\.com\/weapons\/([a-z0-9-]+\/[a-z0-9-]+)\/([a-z0-9-]+)\/(\d{1,4})<\/loc>/g;

/** { "karambit/case-hardened": { "blue-gems-1": [73, 269, …] } } */
export function agrupar(xml) {
  const g = {};
  let n = 0;
  for (const [, skin, grupo, seed] of xml.matchAll(PAGINA)) if (+seed <= 1000) { ((g[skin] ??= {})[grupo] ??= []).push(+seed); n++; }
  return n >= 1000 ? g : null; // menos que isso é página de erro ou mudança de formato
}

export default async () => {
  try {
    const r = await fetch(MAPA, { headers: { 'User-Agent': 'Seedscope (https://github.com/luca-m-ferraresi/seedscope)' }, signal: AbortSignal.timeout(9000) });
    if (!r.ok) throw new Error('sitemap: ' + r.status);
    const grupos = agrupar(await r.text());
    if (!grupos) throw new Error('sitemap sem os seeds esperados');
    return responder({ em: Date.now(), grupos }, 24 * 3600, 14 * 24 * 3600);
  } catch (e) { console.error('cs2pattern-prices', e.message); return responder({ erro: 1 }, 3600, 0); }
};

export const config = { path: '/api/seeds', method: 'GET', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
