# Como cuidar do Seedscope

## O que tem na pasta

- `index.html` e `assets/`: o site pronto, gerado a partir de `fonte/`. Não edite à mão.
- `config.js`: a sua chave do Inspekt.
- `skins.json`: as skins, com float mínimo e máximo, raridade e faixa de pattern.
- `sheets/`: as miniaturas. `img/`: os endereços das fotos grandes, que vêm do servidor de imagens do Steam.
- `_headers`: diz ao Netlify para guardar miniaturas e fontes no navegador da pessoa.
- `netlify/functions/` e `servidor/`: buscam os preços no Skinport e a lista de seeds do cs2pattern-prices.
- `fonte/`: o código da interface.

## Publicar

O Netlify publica sozinho quando o repositório muda. Ele só precisa servir a pasta raiz, sem comando de build. As funções em `netlify/functions` são achadas sozinhas.

## Links

| Link | Abre |
| --- | --- |
| `#ak-47-case-hardened?seed=661&float=0.04` | a skin naquele seed e float |
| `#ak-47-case-hardened` | a skin no melhor seed conhecido |
| `#catalogo`, `#catalogo-luvas`, `#catalogo-arma-ak47` | o catálogo |
| `#melhores-patterns` | as listas de seeds |

## Preços

### Por desgaste (Skinport)

Os preços vêm da API pública do Skinport (https://docs.skinport.com), sem chave e sem configuração. O Netlify busca a lista inteira a cada 3 horas, quando alguém visita, e mostra a mesma para todos.

- **Preço do desgaste:** mediana das vendas de 30 dias. Com menos de 5 vendas, usa 90 dias. Sem venda nenhuma, usa o anúncio mais barato.
- **Seed comum:** o preço do desgaste.

StatTrak e Souvenir não entram.

Se os preços sumirem muito, é porque o limite gratuito do Skinport é dividido com outros sites hospedados na mesma rede. Crie um acesso de API gratuito na sua conta do Skinport e preencha as variáveis `SKINPORT_CLIENT_ID` e `SKINPORT_CLIENT_SECRET` em Project configuration > Environment variables, no Netlify. Depois publique de novo.

### Por seed (cs2pattern-prices.com)

O gráfico "Vendas do seed" mostra as últimas vendas daquele seed no CSFloat. É um widget grátis do cs2pattern-prices.com, feito para outros sites, e se atualiza sozinho. A única condição é manter o link de crédito embaixo dele: não apague.

`netlify/functions/seeds.mjs` lê o mapa do site deles uma vez por dia para saber quais seeds têm gráfico. O mapa só lista seeds que já tiveram venda. Os grupos completos dos mais famosos ficam em `GRUPOS`, em `listas.js`, e valem também se a função falhar.

### Preço em destaque dos seeds caros

O número grande ao lado da skin usa o que foi pesquisado à mão, em `VALOR`, no fim de `fonte/src/listas.js`. A ordem é:

1. Registro daquele seed e desgaste: venda (a de float mais perto), mediana, oferta recusada ou venda noticiada. O site diz qual dos quatro é.
2. Mediana do grupo do seed, só com 3 vendas ou mais.
3. AK-47 Case Hardened: preço comum × quantas vezes a faixa vende acima dele.
4. Para o resto, o preço comum, com "a partir de" se o seed for de lista ou tiver fade a partir de 95%.

Esses números não se atualizam sozinhos. Confira de tempos em tempos e troque `ATE`, que é a data mostrada no site.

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
