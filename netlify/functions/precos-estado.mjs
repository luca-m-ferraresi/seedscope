// Diz ao site se os preços estão ligados e qual é o dólar do dia.
import { lerDolar } from '../../servidor/csfloat.mjs';

export default async () => {
  const chave = !!process.env.CSFLOAT_KEY?.trim(), dolar = chave ? await lerDolar() : null;
  return Response.json({ seedscope: 1, local: false, chave, dolar }, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': `public, durable, max-age=${chave && dolar ? 3600 : 60}, stale-while-revalidate=${chave && dolar ? 86400 : 0}`, 'Netlify-Vary': 'query=nada' } });
};

export const config = { path: '/api/estado', method: 'GET' };
