# Como cuidar do Seedscope

## O que tem na pasta

- `index.html` e `assets/`: o site pronto, gerado a partir de `fonte/`. Não edite à mão.
- `config.js`: a sua chave do Inspekt.
- `skins.json`: as skins, com float mínimo e máximo, raridade e faixa de pattern.
- `sheets/`: as miniaturas. `img/`: os endereços das fotos grandes, que vêm do servidor de imagens do Steam.
- `_headers`: diz ao Netlify para guardar miniaturas e fontes no navegador da pessoa.
- `iniciar.bat` e `servidor.mjs`: abrem o site no seu computador, com os preços do CSFloat.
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

## Preços (CSFloat)

1. Instale o Node.js (versão LTS) em https://nodejs.org.
2. Dê dois cliques em `iniciar.bat`. O site abre em http://localhost:5173. Em Mac ou Linux, rode `node servidor.mjs`.
3. Abra uma skin, clique em "Conectar CSFloat" e cole a sua chave, criada em https://csfloat.com/profile, aba Developer.

A chave fica no arquivo `chave-csfloat.txt`, que o Git ignora. Nunca suba nem mande essa chave para ninguém: ela também mexe na sua conta de vendas. O servidor só lê anúncios e só responde ao seu computador. No site do Netlify os preços não aparecem.

Como o preço é calculado:

- **Seed comum:** preço de referência do CSFloat para aquele desgaste × ajuste do float.
- **Seed de lista ou fade a partir de 95%:** o preço comum × quantas vezes a mais pede o anúncio mais barato daquele seed.
- **Sem anúncio do seed:** mostra "a partir de" e o botão "Estimar por seeds parecidos", que usa a mediana de até 6 seeds da mesma faixa. Com menos de 3 à venda, não estima.

São preços pedidos, não vendas fechadas, e só de versões normais (sem StatTrak nem Souvenir). O CSFloat só é consultado quando você para numa skin, e a resposta vale por 15 minutos. Os termos deles proíbem coleta automática em massa, então não mude isso sem autorização. A conta fica em `fonte/src/precos.js`.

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
