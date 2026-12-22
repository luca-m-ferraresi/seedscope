import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createReadStream, existsSync } from 'node:fs';

// Em desenvolvimento, serve os dados e as imagens que ficam na pasta de cima.
const dadosDoSite = () => ({
  name: 'dados-do-site',
  configureServer(server) {
    for (const f of ['precos', 'seeds']) server.middlewares.use('/api/' + f, async (req, res) => { // no computador, roda as mesmas funções do Netlify
      const { default: responder } = await import(`../netlify/functions/${f}.mjs`);
      res.setHeader('Content-Type', 'application/json');
      res.end(await (await responder()).text());
    });
    server.middlewares.use((req, res, next) => {
      const p = req.url.split('?')[0];
      if (!/^\/(skins\.json|config\.js|(sheets|img)\/[\w.-]+)$/.test(p)) return next();
      const f = new URL('..' + p, import.meta.url);
      if (!existsSync(f)) return next();
      res.setHeader('Content-Type', p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : 'image/webp');
      createReadStream(f).pipe(res);
    });
  }
});

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react(), tailwindcss(), dadosDoSite()],
  build: {
    outDir: '..',
    emptyOutDir: false,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]'
      }
    }
  }
});
