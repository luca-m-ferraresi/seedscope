// Servidor local do Seedscope: abre o site no seu computador e busca os preços no CSFloat com a SUA chave.
// Uso pessoal. Só responde a este computador, só lê anúncios (nunca compra, vende ou altera nada) e consulta
// o CSFloat apenas quando você abre uma skin. Os termos do CSFloat proíbem coleta automática em massa.
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, extname } from 'node:path';

const RAIZ = fileURLToPath(new URL('.', import.meta.url));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const PUBLICO = /^\/(index\.html|config\.js|skins\.json|(assets|img|sheets)\/[\w.-]+)$/; // o resto da pasta, chave inclusive, não é servido
const VALE = 15 * 60e3, FOLGA = 1000;

export function criar({ porta = 5173, base = 'https://csfloat.com/api/v1', arquivoChave = join(RAIZ, 'chave-csfloat.txt'), cambio = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json', folga = FOLGA } = {}) {
  const lerChave = async () => (await readFile(arquivoChave, 'utf8').catch(() => '')).trim();
  const guardado = new Map(); // só na memória: some ao fechar
  let fila = Promise.resolve(), pausaAte = 0, dolar = null;

  async function lerDolar() {
    if (dolar && Date.now() - dolar.lido < 6 * 3600e3) return dolar;
    try { const [x] = await (await fetch(cambio, { signal: AbortSignal.timeout(8000) })).json(); if (+x.valor > 0) dolar = { valor: +x.valor, data: x.data, lido: Date.now() }; } catch { /* sem câmbio, o site mostra em dólar */ }
    return dolar;
  }
  const enxugar = l => {
    const r = l.reference ?? l.item?.reference ?? {}, i = l.item ?? {};
    return {
      id: String(l.id), preco: l.price, seed: i.paint_seed, float: i.float_value, base: r.base_price ?? null, fator: r.float_factor ?? null, previsto: r.predicted_price ?? null, qtd: r.quantity ?? null,
      adesivos: [...(i.stickers ?? []), ...(i.keychains ?? [])].reduce((a, x) => a + (x.reference?.price ?? 0), 0)
    };
  };
  async function consultar(q) {
    const chave = await lerChave();
    if (!chave) return { erro: 'chave' };
    if (Date.now() < pausaAte) return { erro: 'limite', ate: pausaAte };
    let r;
    try { r = await fetch(`${base}/listings?${q}`, { headers: { Authorization: chave, 'User-Agent': 'Seedscope (uso pessoal)' }, signal: AbortSignal.timeout(15000), redirect: 'error' }); } catch { return { erro: 'rede' }; }
    const volta = +r.headers.get('x-ratelimit-reset') * 1000, espera = +r.headers.get('retry-after') * 1000;
    if (r.status === 429 || r.headers.get('x-ratelimit-remaining') === '0') pausaAte = volta > Date.now() ? volta : Date.now() + (espera || 60e3);
    if (r.status === 429) return { erro: 'limite', ate: pausaAte };
    const j = await r.json().catch(() => null);
    if (j && (r.status === 401 || r.status === 403)) return { erro: 'chave' };
    if (!r.ok || !j) return { erro: /logged in|authorization/i.test(j?.message ?? '') ? 'chave' : 'csfloat', status: r.status };
    return { em: Date.now(), anuncios: (Array.isArray(j) ? j : j.data ?? []).filter(l => l?.price > 0 && l.item).map(enxugar) };
  }
  function anuncios(p) {
    const n = (k, max, inteiro) => { const t = p.get(k); if (t == null || t === '') return null; const v = +t; if (!(v >= 0 && v <= max) || (inteiro && !Number.isInteger(v))) throw new RangeError(k); return v; };
    const d = n('d', 1e5, 1), pi = n('pi', 1e5, 1), seed = n('seed', 1000, 1), min = n('min', 1), max = n('max', 1);
    if (d == null || pi == null || (seed == null && (min == null || max == null))) throw new RangeError('faltou');
    const q = new URLSearchParams({ def_index: d, paint_index: pi, category: 1, type: 'buy_now', sort_by: 'lowest_price', limit: 50 });
    if (seed != null) q.set('paint_seed', seed);
    if (min != null) { q.set('min_float', min); q.set('max_float', max); }
    const k = String(q), tem = guardado.get(k);
    if (tem && Date.now() - tem.t < VALE) return tem.p;
    const p2 = (fila = fila.then(async () => { const r = await consultar(k); await new Promise(ok => setTimeout(ok, r.anuncios ? folga : 0)); return r; })); // uma consulta por vez, com folga entre elas
    guardado.set(k, { t: Date.now(), p: p2 });
    p2.then(r => { if (r.erro) guardado.delete(k); });
    if (guardado.size > 400) guardado.delete(guardado.keys().next().value);
    return p2;
  }

  const srv = createServer(async (req, res) => {
    const manda = (c, o) => { res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
    try {
      const minha = srv.address().port, donos = [`localhost:${minha}`, `127.0.0.1:${minha}`];
      if (!donos.includes(req.headers.host)) return manda(403, { erro: 'endereco' }); // outro site não consegue usar este servidor
      const u = new URL(req.url, 'http://localhost'), daqui = !req.headers.origin || donos.some(h => req.headers.origin === 'http://' + h);
      if (u.pathname.startsWith('/api/')) {
        if (!daqui || (req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site']))) return manda(403, { erro: 'endereco' });
        if (u.pathname === '/api/estado' && req.method === 'GET') { const [c, m] = await Promise.all([lerChave(), lerDolar()]); return manda(200, { seedscope: 1, chave: !!c, dolar: m && { valor: m.valor, data: m.data } }); }
        if (u.pathname === '/api/anuncios' && req.method === 'GET') { try { return manda(200, await anuncios(u.searchParams)); } catch (e) { if (e instanceof RangeError) return manda(400, { erro: 'pedido' }); throw e; } }
        if (u.pathname === '/api/chave' && req.method === 'POST' && req.headers.origin && /^application\/json/.test(req.headers['content-type'] ?? '')) {
          let t = ''; for await (const b of req) { t += b; if (t.length > 2000) return manda(413, { erro: 'pedido' }); }
          let c = ''; try { c = String(JSON.parse(t).chave ?? '').trim(); } catch { /* tratado abaixo */ }
          if (!/^[\w.-]{16,200}$/.test(c)) return manda(400, { erro: 'formato' });
          await writeFile(arquivoChave, c + '\n', { mode: 0o600 }); pausaAte = 0;
          return manda(200, { ok: 1 });
        }
        return manda(404, { erro: 'pedido' });
      }
      const p = u.pathname === '/' ? '/index.html' : u.pathname, f = join(RAIZ, p);
      if (!PUBLICO.test(p) || !existsSync(f) || !statSync(f).isFile()) { res.writeHead(404); return res.end('Não achei'); }
      res.writeHead(200, { 'Content-Type': TIPOS[extname(f)] ?? 'application/octet-stream', 'Cache-Control': p.startsWith('/sheets/') ? 'max-age=86400' : 'no-cache' });
      createReadStream(f).pipe(res);
    } catch { if (!res.headersSent) manda(500, { erro: 'servidor' }); }
  });
  return new Promise((ok, erro) => { srv.once('error', erro); srv.listen(porta, '127.0.0.1', () => ok(srv)); });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { await criar(); console.log('\n  Seedscope aberto em http://localhost:5173\n  Deixe esta janela aberta. Para fechar, aperte Ctrl+C.\n'); }
  catch (e) { console.error(e.code === 'EADDRINUSE' ? '\n  A porta 5173 já está em uso. O Seedscope já deve estar aberto em http://localhost:5173\n' : e.message); process.exitCode = 1; }
}
