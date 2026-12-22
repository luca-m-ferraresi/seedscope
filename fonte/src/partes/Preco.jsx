import { ExternalLink } from 'lucide-react';
import { usePrecos, precoDe, porDesgaste, reais, cercaDe } from '../precos.js';
import { fixa, guiaDe, temFade } from '../motor.js';
import { mudarFloat } from '../loja.js';

const plural = (n, a, b) => `${n.toLocaleString('pt-BR')} ${n === 1 ? a : b}`, virgula = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 4 });

/** Preço em destaque, ao lado da skin. */
export function PrecoResumo({ s, seed, flt }) {
  const e = usePrecos();
  if (!e.precos) return null;
  const p = precoDe(e, s, seed, flt), W = p.w.sigla, b = p.base;
  const origem = b && (b.dias ? `Mediana de ${plural(b.vendas, 'venda', 'vendas')} de ${W} no Skinport em ${b.dias} dias.` : `Sem vendas de ${W} em 90 dias. É o anúncio mais barato no Skinport.`);
  const sobreSeed = fixa(s) ? 'Nesta skin o seed não muda nada.' : guiaDe(s)?.tiers.length || temFade(s) ? `O seed ${seed} é comum e não muda o preço.` : 'Não conheço lista de seeds mais caros para esta skin.';
  const antes = { faixa: 'cerca de ', venda: p.valor && 'cerca de ', piso: 'a partir de ' }[p.tipo];
  return (
    <div className="mt-5 border-t border-linha pt-4" aria-live="polite" data-preco={p.tipo}>
      {p.tipo === 'nada' ? <p className="text-2xl font-bold text-suave">Sem preço em {W}</p>
        : <p className="num text-3xl font-bold tracking-tight">{antes && <span className="text-lg font-semibold tracking-normal">{antes}</span>}{p.tipo === 'venda' && !p.valor ? `US$ ${p.usd.toLocaleString('pt-BR')}` : ['faixa', 'venda'].includes(p.tipo) ? cercaDe(p.valor) : reais(p.valor)}</p>}
      <p className="mt-1.5 text-sm text-suave">
        {p.tipo === 'nada' && 'Não houve venda em 90 dias nem há anúncio no Skinport.'}
        {p.tipo === 'comum' && <>{origem} {sobreSeed}</>}
        {p.tipo === 'faixa' && <>Estimativa. Um {W} comum sai por {reais(b.valor)}, e os {p.faixa.name.toLowerCase()} vendem por cerca de {virgula(p.vezes)} vezes isso.</>}
        {p.tipo === 'piso' && <>Um {W} comum custa isso. O {seed}{p.faixa ? ` (${p.faixa.name})` : ''} vale mais, mas não achei vendas suficientes por seed para dizer quanto.{p.venda && ` A última venda que achei foi de US$ ${p.venda.usd.toLocaleString('pt-BR')}, em FT, em ${p.venda.quando}.`}</>}
        {p.tipo === 'venda' && <>Uma venda real: US$ {p.usd.toLocaleString('pt-BR')} em {p.quando}, com float {virgula(p.float)}.{b && ` Um ${W} comum sai por ${reais(b.valor)}.`}</>}
      </p>
      {p.ref && <p className="mt-1 text-sm text-suave">Dados por seed: <a className="ligacao" href={p.ref.fonte[1]} target="_blank" rel="noopener">{p.ref.fonte[0]}</a>, até {p.ref.ate}.</p>}
    </div>
  );
}

/** Preço de um seed comum em cada desgaste. */
export function TabelaPrecos({ s, flt }) {
  const { precos, em } = usePrecos();
  if (!precos) return null;
  const l = porDesgaste(precos, s);
  return (
    <section className="faixa pt-12">
      <h2 className="titulo text-2xl">Preço por desgaste</h2>
      <p className="mt-2 max-w-[62ch] text-suave">Para um seed comum. Dentro do mesmo desgaste, float mais baixo costuma valer um pouco mais.</p>
      <ul className="num mt-4 max-w-4xl divide-y divide-linha border-y border-linha">
        {l.map(({ w, p }) => { const aqui = flt >= w.de && (flt < w.ate || w.ate === 1); return (
          <li key={w.sigla} className={'grid grid-cols-2 items-center gap-x-2 px-3 py-2 sm:gap-x-6 sm:grid-cols-[1.4fr_1fr_1.3fr_1.3fr] ' + (aqui ? 'bg-chapa' : '')}>
            <button type="button" onClick={() => mudarFloat(Math.max(w.de, s.mn) + (Math.min(w.ate, s.mx) - Math.max(w.de, s.mn)) * 0.3)} aria-current={aqui || undefined} className="flex min-h-10 items-center gap-2 text-left font-semibold whitespace-nowrap hover:underline"><span className={'h-5 w-1.5 shrink-0 ' + (aqui ? 'bg-palha' : 'bg-transparent')} />{w.pt} <span className="font-normal text-suave">{w.sigla}</span></button>
            <span className="text-right text-lg font-bold sm:text-left">{p ? reais(p.valor) : 'Sem preço'}</span>
            <span className="pl-3.5 text-sm whitespace-nowrap text-suave sm:pl-0 sm:text-base">{!p ? '' : p.dias ? `${plural(p.vendas, 'venda', 'vendas')} em ${p.dias} dias` : 'sem venda em 90 dias'}</span>
            <span className="text-right text-sm whitespace-nowrap sm:text-left sm:text-base">{p?.menor ? <a className="ligacao inline-flex min-h-10 items-center gap-1.5" href={p.link ?? 'https://skinport.com'} target="_blank" rel="noopener">à venda por {reais(p.menor)}<ExternalLink size={14} aria-hidden="true" /></a> : <span className="text-suave">nada à venda</span>}</span>
          </li>); })}
      </ul>
      <p className="mt-3 text-sm text-suave">Preços do <a className="ligacao" href="https://skinport.com" target="_blank" rel="noopener">Skinport</a>, sem StatTrak nem Souvenir. Atualizado em {new Date(em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}.</p>
    </section>
  );
}
