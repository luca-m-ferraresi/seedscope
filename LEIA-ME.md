# Seedscope CS2, versão com 3D real

Este é o site de skins do CS2 com a barra de pattern e de float. O botão **3D real** mostra a skin exata em cada seed e float, com o visualizador do Inspekt.

## O que tem na pasta

- `index.html`: o site.
- `config.js`: o lugar da sua chave do Inspekt.
- `skins.json` e a pasta `sheets/`: os dados e as imagens das skins.
- `landing.js` e `landing.css`: a tela inicial, feita com componentes grátis da React Bits.
- `fonte-react/`: o código-fonte da tela inicial, só para quem quiser editar. O site não precisa dela para funcionar.

## Para o 3D funcionar

1. Crie uma conta grátis em https://inspekt.gg/dashboard (não pede cartão).
2. Copie a chave publicável, a que começa com `cs2pk_`.
3. Abra `config.js` e cole a chave entre as aspas:
   `window.INSPEKT_KEY = "cs2pk_sua_chave";`
4. Publique a pasta inteira num serviço de site estático grátis, como GitHub Pages, Netlify ou Vercel.
5. No painel do Inspekt, cadastre o endereço do site publicado nas origens permitidas da chave (por exemplo `https://seunome.github.io`).

Para testar no seu computador antes de publicar, rode `python3 -m http.server 5173` dentro da pasta e abra http://localhost:5173. Cadastre `http://localhost:5173` nas origens da chave também.

## Bom saber

- O plano grátis do Inspekt dá 50 mil carregamentos do visualizador por mês. A marca do Inspekt fica visível.
- O 3D precisa de um navegador com WebGPU, como Chrome ou Edge atualizados. Sem WebGPU, o site volta para a prévia aproximada sozinho.
- Sem chave, o site funciona normalmente com a prévia aproximada.
- Pelos termos do Inspekt, não é permitido esconder a marca no plano grátis nem copiar os arquivos deles.

## Catálogo por categoria

Na busca, digite uma categoria como "luvas", "facas", "rifles", "pistolas", uma arma como "AK-47" ou um acabamento como "Doppler". A primeira opção abre o catálogo em grade. Também dá para abrir pela aba Catálogo. Os links ficam assim: `#catalogo-luvas`, `#catalogo-facas`, `#catalogo-arma-ak47`.

## Atualizar o site que já está no Netlify

Sua chave já está no `config.js` do site publicado. Este zip vem com o `config.js` vazio.

- Jeito mais fácil: copie para a pasta nova o `config.js` que você já tem, com a chave, por cima do vazio. Depois publique a pasta nova.
- Ou: abra o `config.js` novo e cole a chave de novo entre as aspas.

Para publicar no mesmo endereço: no Netlify, abra o seu site, vá em Deploys e arraste a pasta inteira para a área de deploy manual. Se você publicou ligando um repositório do GitHub, basta trocar os arquivos no repositório e o Netlify publica sozinho.

## Tela inicial e React Bits

A tela inicial usa quatro componentes da React Bits (Aurora, SpotlightCard, ShinyText e GradientText), na versão grátis. Ela não pede conta nem token. A licença deles (MIT + Commons Clause) está em `fonte-react/src/reactbits/LICENSE.md`: pode usar no site, mas não vender os componentes em si.

Para editar a tela inicial: dentro de `fonte-react`, rode `npm install` e depois `./build.sh`. Copie `dist/landing.js` e `dist/landing.css` para a pasta do site.
