# Como cuidar do Seedscope

## O que tem na pasta

- `index.html` e `assets/`: o site pronto, gerado a partir de `fonte/`. Não edite à mão.
- `config.js`: a sua chave do Inspekt.
- `skins.json`: as skins, com float mínimo e máximo, raridade e faixa de pattern.
- `sheets/`: as miniaturas. `img/`: os endereços das fotos grandes, que vêm do servidor de imagens do Steam.
- `_headers`: diz ao Netlify para guardar miniaturas e fontes no navegador da pessoa.
- `fonte/`: o código da interface.

## Publicar

O Netlify publica sozinho quando o repositório muda. Ele só precisa servir a pasta raiz, sem comando de build.

## Links

| Link | Abre |
| --- | --- |
| `#ak-47-case-hardened?seed=661&float=0.04` | a skin naquele seed e float |
| `#ak-47-case-hardened` | a skin no melhor seed conhecido |
| `#catalogo`, `#catalogo-luvas`, `#catalogo-arma-ak47` | o catálogo |
| `#melhores-patterns` | as listas de seeds |

## 3D (Inspekt)

1. Pegue a chave publicável (começa com `cs2pk_`) em https://inspekt.gg/dashboard e cole em `config.js`.
2. No painel, cadastre o endereço do site nas origens permitidas. Para testar no computador, cadastre `http://localhost:5173` também.

O plano grátis dá 50 mil carregamentos por mês. O 3D só carrega quando a pessoa abre uma skin, e troca de skin sem carregar de novo. Ele precisa de navegador com WebGPU, como Chrome ou Edge. Sem isso, o site mostra a foto do jogo. A marca do Inspekt tem que ficar visível.

## Editar a interface

Precisa do Node 20.19 ou mais novo.

```
cd fonte
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # gera index.html e assets/ na pasta de cima
```

- Listas de seeds: `fonte/src/listas.js`.
- Cores e letras: começo de `fonte/src/estilo.css`.
- Telas: `fonte/src/telas/`.

## Atualizar as skins

Quando sair caixa ou coleção nova, rode `npm run dados` dentro de `fonte`. Ele baixa os dados públicos e atualiza `skins.json` e `img/`. Skins novas usam a foto do Steam como miniatura e ficam sem faixa de pattern.

## Bibliotecas

React, Radix UI, Motion, cmdk, Sonner, Zustand, Tailwind CSS e o pacote do Inspekt (MIT). Ícones Lucide (ISC). Letras Archivo e Big Shoulders Stencil (OFL). O contador da tela inicial é da React Bits (MIT + Commons Clause, em `fonte/src/reactbits/LICENSE.md`): pode usar no site, mas não vender o componente em si. Os dados vêm da CSGO-API de ByMykel (MIT). A conta do fade foi adaptada de csgo-fade-percentage-calculator, de chescos (MIT).
