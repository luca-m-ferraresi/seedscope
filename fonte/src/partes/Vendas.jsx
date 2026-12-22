import { useEffect, useState } from 'react';
import { usePrecos, grupoDe, gruposDaSkin } from '../precos.js';
import { guiaDe, temFade } from '../motor.js';
import { VALOR } from '../listas.js';
import { nome } from '../dados.js';
import { mudarSeed } from '../loja.js';

/** Vendas reais do seed no CSFloat: o gráfico que o cs2pattern-prices.com oferece para outros sites. O link de crédito é a condição deles. */
export function VendasDoSeed({ s, seed }) {
  const grupos = usePrecos(e => e.grupos), daSkin = gruposDaSkin(grupos, s), g = grupoDe(grupos, s, seed), pagina = g?.pagina, [aberta, abrir] = useState(pagina);
  useEffect(() => { const t = setTimeout(() => abrir(pagina), 600); return () => clearTimeout(t); }, [pagina]); // espera a régua parar antes de pedir o gráfico
  if (!daSkin) return null;
  const nota = VALOR[s.n]?.seeds?.[seed]?.nota, temLista = guiaDe(s)?.tiers.length || temFade(s);
  return (
    <section className="w-full min-w-0 shrink-0 xl:w-[27rem]" data-vendas={g ? g.id : 'fora'}>
      <h2 className="titulo text-2xl">{g ? `Vendas do seed ${seed}` : 'Vendas por seed'}</h2>
      {g ? <>
        <p className="mt-2 text-suave">Última venda em cada desgaste no CSFloat, em dólar e sem StatTrak.</p>
        <div className="mt-4 h-[270px] max-w-[480px] overflow-hidden rounded-xl bg-[#17171c]">
          {aberta === pagina && <iframe key={pagina} src={pagina + '/embed'} title={`Histórico de vendas: ${nome(s)}, seed ${seed}`} width="100%" height="270" loading="lazy" className="block border-0" />}
        </div>
        <p className="mt-2 text-sm text-suave"><a className="ligacao" href={pagina} target="_blank" rel="noopener">Preços de {nome(s)} #{seed}</a> por cs2pattern-prices.com</p>
        {nota && <p className="mt-3 max-w-[62ch] text-suave">{nota[0]} Fonte: <a className="ligacao" href={nota[2]} target="_blank" rel="noopener">{nota[1]}</a>.</p>}
      </> : <>
        <p className="mt-2 max-w-[62ch] text-suave">O seed {seed} não está em nenhum grupo valorizado, então costuma vender como um comum. {temLista ? 'Escolha um dos melhores seeds para ver as vendas dele.' : 'Estes têm histórico próprio:'}</p>
        {!temLista && <ul className="mt-3 divide-y divide-linha">{daSkin.slice(0, 4).map(x => (
          <li key={x.id} className="py-3"><p className="font-semibold"><a className="hover:underline" href={x.url} target="_blank" rel="noopener">{x.nome}</a> <span className="num font-normal text-suave">{x.seeds.length === 1 ? '1 seed' : x.seeds.length + ' seeds'}</span></p>
            <div className="mt-2 flex flex-wrap gap-2">{x.seeds.slice(0, 6).map(n => <button type="button" key={n} className="seed" onClick={() => mudarSeed(n)}>{n}</button>)}</div></li>))}</ul>}
        <p className="mt-3 text-sm text-suave">Grupos do <a className="ligacao" href={daSkin[0].url.slice(0, daSkin[0].url.lastIndexOf('/'))} target="_blank" rel="noopener">cs2pattern-prices.com</a>.</p>
      </>}
    </section>
  );
}
