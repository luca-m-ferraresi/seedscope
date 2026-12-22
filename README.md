# Seedscope

Site para ver as skins do CS2 por pattern (seed 0 a 1000) e float, com os melhores patterns, catálogo por categoria e 3D da skin real pelo Inspekt.

- Site estático: a pasta raiz é a que vai para o ar, sem build no servidor.
- O código da interface fica em `fonte/` (React). Depois de editar, rode `npm run build` lá dentro e suba também os arquivos gerados na raiz.
- A chave do Inspekt fica em `config.js`. Sem chave, o site mostra a foto oficial e a prévia aproximada.
- Preços por desgaste vêm das vendas do Skinport, por uma função do Netlify (`netlify/functions/precos.mjs`). As vendas por seed vêm do widget do cs2pattern-prices.com. Nada disso precisa de chave.
- Detalhes de uso, atualização dos dados e licenças em `LEIA-ME.md`.

Counter-Strike e as skins pertencem à Valve.
