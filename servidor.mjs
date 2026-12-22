// Abre o Seedscope no seu computador, com preços, para testar antes de publicar. Só responde a este computador.
// O site publicado usa netlify/functions no lugar deste arquivo.
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, extname } from 'node:path';
import { montarConsulta, consultar, lerDolar } from './servidor/csfloat.mjs';

const RAIZ = fileURLToPath(new URL('.', import.meta.url));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const PUBLICO = /^\/(index\.html|config\.js|skins\.json|(assets|img|sheets)\/[\w.-]+)$/; // o resto da pasta, chave inclusive, não é servido
const VALE = 15 * 60e3, FOLGA = 1000;

export function criar({ porta = 5173, base, arquivoChave = join(RAIZ, 'chave-csfloat.txt'), cambio, folga = FOLGA } = {}) {
  const lerChave = async () => (await readFile(arquivoChave, 'utf8').catch(() => '')).trim();
  const guardado = new Map(); // só na memória: some ao fechar
  let fila = Promise.resolve(), pausaAte = 0, dolar = null, lidoEm = 0;

  async function dolarDoDia() {
    if (!dolar || Date.now() - lidoEm > 6 * 3600e3) { const d = await lerDolar(cambio); if (d) { dolar = d; lidoEm = Date.now(); } }
    return dolar;
  }
  async function perguntar(q) {
    const chave = await lerChave();
    if (!chave) return { erro: 'chave' };
    if (Date.now() < pausaAte) return { erro: 'limite', ate: pausaAte };
    const { pausa, ...r } = await consultar(q, chave, base);
    if (r.erro === 'limite') pausaAte = r.ate; else if (pausa) pausaAte = pausa;
    return r;
  }
  function anuncios(k) {
    const tem = guardado.get(k);
    if (tem && Date.now() - tem.t < VALE) return tem.p;
    const p = (fila = fila.then(async () => { const r = await perguntar(k); await new Promise(ok => setTimeout(ok, r.anuncios ? folga : 0)); return r; })); // uma consulta por vez, com folga entre elas
    guardado.set(k, { t: Date.now(), p });
    p.then(r => { if (r.erro) guardado.delete(k); });
    if (guardado.size > 400) guardado.delete(guardado.keys().next().value);
    return p;
  }

  const srv = createServer(async (req, res) => {
    const manda = (c, o) => { res.writeHead(c, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
    try {
      const minha = srv.address().port, donos = [`localhost:${minha}`, `127.0.0.1:${minha}`];
      if (!donos.includes(req.headers.host)) return manda(403, { erro: 'endereco' }); // outro site não consegue usar este servidor
      const u = new URL(req.url, 'http://localhost'), daqui = !req.headers.origin || donos.some(h => req.headers.origin === 'http://' + h);
      if (u.pathname.startsWith('/api/')) {
        if (!daqui || (req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site']))) return manda(403, { erro: 'endereco' });
        if (u.pathname === '/api/estado' && req.method === 'GET') { const [c, m] = await Promise.all([lerChave(), dolarDoDia()]); return manda(200, { seedscope: 1, local: true, chave: !!c, dolar: m }); }
        if (u.pathname === '/api/anuncios' && req.method === 'GET') { const k = montarConsulta(u.searchParams); return k ? manda(200, await anuncios(k)) : manda(400, { erro: 'pedido' }); }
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
