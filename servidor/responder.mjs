/** JSON guardado na rede do Netlify por `s` segundos e, se a renovação falhar ou demorar, servido por mais `velho`. */
export const responder = (o, s, velho) => Response.json(o, { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate', 'Netlify-CDN-Cache-Control': `public, durable, max-age=${s}, stale-while-revalidate=${velho}`, 'Netlify-Vary': 'query=nada' } });
