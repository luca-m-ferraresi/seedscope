import { useMemo } from 'react';
import { Select } from 'radix-ui';
import { Check, ChevronDown, Search } from 'lucide-react';
import { ST, filtrar, nome } from '../dados.js';
import { useLoja, ir, linkCat, mudarCatUi } from '../loja.js';
import { Item } from '../partes/basicos.jsx';
import { usePrecos, extremos } from '../precos.js';
import { CatItem } from './Inicio.jsx';

const ORDENS = { raridade: 'Mais raras', caras: 'Mais caras', baratas: 'Mais baratas', nome: 'De A a Z', arma: 'Por arma' };
const LOTE = 60;

function Escolha({ valor, onValor, opcoes, rotulo, className = '' }) {
  return (
    <Select.Root value={valor} onValueChange={onValor}>
      <Select.Trigger aria-label={rotulo} className={'flex h-11 items-center justify-between gap-2 overflow-hidden rounded border border-linha bg-chapa px-3 font-medium whitespace-nowrap data-[placeholder]:text-suave ' + className}><Select.Value placeholder={rotulo} /><Select.Icon><ChevronDown size={18} className="text-suave" /></Select.Icon></Select.Trigger>
      <Select.Portal><Select.Content position="popper" sideOffset={6} className="z-50 max-h-[min(24rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-linha bg-chapa shadow-xl"><Select.Viewport className="p-1">
        {opcoes.map(([v, t]) => <Select.Item key={v} value={v} className="flex min-h-10 cursor-pointer items-center gap-2 rounded px-2.5 outline-none data-[highlighted]:bg-chapa2"><Select.ItemText>{t}</Select.ItemText><Select.ItemIndicator className="ml-auto"><Check size={16} /></Select.ItemIndicator></Select.Item>)}
      </Select.Viewport></Select.Content></Select.Portal>
    </Select.Root>
  );
}

function Indice() {
  const tipos = ST.cats.filter(c => c.kind === 'tipo'), armas = ST.cats.filter(c => c.kind === 'arma'), fins = useMemo(() => ST.cats.filter(c => c.kind === 'acabamento').sort((a, b) => b.skins.length - a.skins.length).slice(0, 30), []);
  const chip = c => <a key={c.id} href={linkCat(c.id)} className="inline-flex min-h-10 items-center gap-2 rounded bg-chapa px-3 font-medium hover:bg-chapa2">{c.rotulo}<span className="num text-sm text-suave">{c.skins.length}</span></a>;
  return (
    <div className="faixa pt-8">
      <h1 className="titulo text-[clamp(1.9rem,4vw,3.1rem)]">Catálogo</h1>
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">{tipos.map(c => <CatItem key={c.id} c={c} />)}</div>
      <h2 className="titulo mt-14 text-2xl">Por arma</h2>
      <dl className="mt-3 divide-y divide-linha border-y border-linha">{tipos.filter(t => armas.filter(a => a.t === t.t).length > 1).map(t => <div key={t.id} className="grid gap-x-6 gap-y-3 py-4 md:grid-cols-[10rem_1fr]"><dt className="pt-2 font-bold">{t.rotulo}</dt><dd className="flex flex-wrap gap-2">{armas.filter(a => a.t === t.t).map(chip)}</dd></div>)}</dl>
      <h2 className="titulo mt-14 text-2xl">Por acabamento</h2>
      <div className="mt-4 flex flex-wrap gap-2">{fins.map(chip)}</div>
    </div>
  );
}

function Lateral({ c }) {
  const tipos = ST.cats.filter(x => x.kind === 'tipo'), aberto = c.kind === 'acabamento' ? null : c.t;
  const item = (x, dentro) => <a key={x.id} href={linkCat(x.id)} aria-current={x === c ? 'page' : undefined} className={'flex min-h-9 items-center justify-between gap-3 rounded px-2.5 hover:bg-chapa2 aria-[current=page]:bg-tinta aria-[current=page]:text-fundo ' + (dentro ? 'text-[.95rem]' : 'font-semibold')}><span className="truncate">{x.rotulo}</span><span className="num text-sm opacity-70">{x.skins.length}</span></a>;
  return <nav aria-label="Categorias" className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] self-start overflow-y-auto pb-6 [scrollbar-width:thin] lg:block">{tipos.map(t => <div key={t.id}>{item(t)}{t.t === aberto && <div className="my-1 ml-2.5 border-l border-linha pl-2">{ST.cats.filter(a => a.kind === 'arma' && a.t === t.t).map(a => item(a, true))}</div>}</div>)}</nav>;
}

export default function Catalogo() {
  const catId = useLoja(e => e.catId), ui = useLoja(e => e.catUi[e.catId]), precos = usePrecos(e => e.precos), c = ST.cat[catId];
  const { q = '', ordem = 'raridade', n = LOTE } = ui ?? {};
  const lista = useMemo(() => {
    if (!c) return [];
    const az = (a, b) => nome(a).localeCompare(nome(b));
    const l = filtrar(c.skins, q);
    if (precos && (ordem === 'caras' || ordem === 'baratas')) { // sem preço vai para o fim
      const v = new Map(l.map(s => { const x = extremos(precos, s); return [s, x ? (ordem === 'caras' ? -x[1] : x[0]) : Infinity]; }));
      return [...l].sort((a, b) => (v.get(a) === v.get(b) ? az(a, b) : v.get(a) - v.get(b)));
    }
    return [...l].sort(ordem === 'nome' ? az : ordem === 'arma' ? (a, b) => a.w.localeCompare(b.w) || az(a, b) : (a, b) => b.r - a.r || az(a, b));
  }, [c, q, ordem, precos]);
  if (!c) return <Indice />;
  const tipo = ST.cats.find(x => x.kind === 'tipo' && x.t === c.t), armas = tipo ? ST.cats.filter(x => x.kind === 'arma' && x.t === c.t) : [];
  return (
    <div className="faixa grid gap-10 pt-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <Lateral c={c} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-4"><h1 className="titulo text-[clamp(1.9rem,4vw,3.1rem)]">{c.rotulo}</h1><p className="num text-suave" role="status">{lista.length === c.skins.length ? `${lista.length} skins` : `${lista.length} de ${c.skins.length} skins`}</p></div>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:flex">
          <label className="relative col-span-2 sm:flex-1"><Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-suave" aria-hidden="true" /><span className="sr-only">Filtrar esta lista</span><input type="search" value={q} onChange={e => mudarCatUi(catId, { q: e.target.value, n: LOTE })} placeholder="Filtrar esta lista" className="h-11 w-full rounded border border-linha bg-chapa pr-3 pl-10 text-base placeholder:text-suave" /></label>
          {armas.length > 1 && <Escolha className="lg:hidden" rotulo="Modelo" valor={c.kind === 'arma' ? c.id : tipo.id} onValor={v => ir(linkCat(v))} opcoes={[[tipo.id, 'Todos os modelos'], ...armas.map(a => [a.id, a.rotulo])]} />}
          <Escolha className={armas.length > 1 ? '' : 'col-span-2'} rotulo="Ordem" valor={ordem} onValor={v => mudarCatUi(catId, { ordem: v, n: LOTE })} opcoes={Object.entries(ORDENS).filter(([k]) => (k !== 'arma' || c.kind !== 'arma') && (precos || !['caras', 'baratas'].includes(k)))} />
        </div>
        {lista.length ? <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-5">{lista.slice(0, n).map(s => <Item key={s.i} s={s} comArma={c.kind !== 'arma'} />)}</div>
          : <p className="py-16 text-suave">Nenhuma skin com “{q}” aqui. <button type="button" className="ligacao font-semibold text-tinta" onClick={() => mudarCatUi(catId, { q: '' })}>Limpar o filtro</button></p>}
        {lista.length > n && <button type="button" className="botao botao-leve mx-auto mt-8 !flex" onClick={() => mudarCatUi(catId, { n: n + LOTE })}>Mostrar mais {Math.min(LOTE, lista.length - n)}</button>}
      </div>
    </div>
  );
}
