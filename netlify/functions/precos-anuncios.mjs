// Anúncios do CSFloat para o site publicado. A chave fica na variável CSFLOAT_KEY do Netlify e nunca vai para o visitante.
import { montarConsulta, consultar } from '../../servidor/csfloat.mjs';

let pausaAte = 0;
// A resposta fica guardada na rede do Netlify e vale para todos os visitantes: o CSFloat recebe uma consulta, não uma por pessoa.
const guardar = (o, s, velho = 0, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': `public, durable, max-age=${s}, stale-while-revalidate=${velho}`, 'Netlify-Vary': 'query=d|pi|seed|min|max' } });
const atePausa = () => guardar({ erro: 'limite', ate: pausaAte }, Math.max(5, Math.min(300, Math.ceil((pausaAte - Date.now()) / 1000))));

export default async req => {
  const q = montarConsulta(new URL(req.url).searchParams);
  if (!q) return guardar({ erro: 'pedido' }, 86400, 0, 400);
  const chave = process.env.CSFLOAT_KEY?.trim();
  if (!chave) return guardar({ erro: 'csfloat' }, 30);
  if (Date.now() < pausaAte) return atePausa();
  const r = await consultar(q, chave);
  if (r.erro === 'limite') { pausaAte = r.ate; return atePausa(); }
  if (r.erro) { console.error('CSFloat:', r.erro === 'chave' ? 'a chave em CSFLOAT_KEY foi recusada' : r.erro, r.status ?? ''); return guardar({ erro: r.erro === 'rede' ? 'rede' : 'csfloat' }, 30); }
  if (r.pausa) pausaAte = r.pausa;
  return guardar({ em: r.em, anuncios: r.anuncios }, 1800, 21600);
};

export const config = { path: '/api/anuncios', method: 'GET', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
