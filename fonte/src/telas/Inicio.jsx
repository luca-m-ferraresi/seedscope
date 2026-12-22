import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ST, achar, nome } from '../dados.js';
import { abrirBusca, abrirSkin, linkCat, linkSkin } from '../loja.js';
import { avaliar, marcasDe } from '../motor.js';
import Counter from '../reactbits/Counter/Counter.jsx';
import Regua from '../partes/Regua.jsx';
import { Foto, tem3d } from '../partes/Palco.jsx';
import { Arte } from '../partes/basicos.jsx';

const VITRINE = [
  ['AK-47 | Case Hardened', null, 661, 'Blue gem'], ['★ Karambit | Marble Fade', null, 412, 'Fire & Ice'], ['★ Butterfly Knife | Fade', null, 763, 'Fade'],
  ['★ Butterfly Knife | Doppler', 'Phase 2', 10, 'Pink Galaxy'], ['★ Specialist Gloves | Crimson Kimono', null, 458, 'Max Red'], ['★ M9 Bayonet | Crimson Web', null, 718, 'Teia tripla']
];

export default function Inicio() {
  const vitrine = useMemo(() => VITRINE.map(([n, ph, seed, fama]) => ({ s: achar(n, ph), seed, fama })).filter(v => v.s), []);
  const [i, setI] = useState(0), [seed, setSeed] = useState(vitrine[0].seed);
  const { s } = vitrine[i], a = avaliar(s, seed), marcas = marcasDe(s);
  return (
    <>
      <section className="faixa grid items-end gap-x-12 gap-y-6 pt-8 pb-8 md:pt-12 lg:grid-cols-[1.25fr_1fr]">
        <h1 className="titulo text-[clamp(2.1rem,5vw,4rem)]">Dois itens iguais, seeds diferentes, preços diferentes</h1>
        <div>
          <p className="max-w-[46ch] text-lg text-suave">Escolha uma das {ST.S.length.toLocaleString('pt-BR')} skins do CS2, gire o seed e veja se o seu está entre os que valem mais.</p>
          <button type="button" onClick={() => abrirBusca(true)} className="mt-4 flex h-14 w-full items-center gap-3 rounded-md border border-linha bg-chapa px-4 text-left text-lg text-suave hover:border-suave">
            <Search size={20} aria-hidden="true" /> <span className="truncate">Buscar skin, arma ou categoria</span>
          </button>
        </div>
      </section>

      <section aria-label="Patterns famosos" className="border-y border-linha bg-chapa">
        <div className="palco" style={{ '--luz': a.cor || 'transparent' }}>
          <div className="faixa relative">
            <div className="relative mx-auto h-[min(74vw,25rem)] lg:h-[26rem]"><Foto s={s} flt={s.mn} /></div>
            <div className="pb-5 lg:absolute lg:bottom-6 lg:left-5 lg:max-w-[17rem] lg:pb-0">
              <p className="font-seed text-[clamp(5rem,11vw,8.5rem)] font-extrabold leading-[.85]"><span className="sr-only">Seed </span><Counter value={seed} locale="pt-BR" format={{ useGrouping: false }} fontSize="1em" fade={0.06} stagger={0.03} duration={0.55} bounce={0.1} /></p>
              <p className="mt-3 flex items-center gap-2 text-xl font-bold leading-tight"><span className="h-5 w-1.5 shrink-0" style={{ background: a.cor || 'var(--linha)' }} />{a.titulo}</p>
              <p className="mt-1 text-suave">{nome(s)}</p>
              <button type="button" onClick={() => abrirSkin(s, seed)} className="botao botao-forte mt-4">{tem3d ? `Ver o ${seed} em 3D` : `Abrir no seed ${seed}`}</button>
              <p className="mt-3 max-w-[30ch] text-sm text-suave">A foto é a padrão do jogo, igual para todos os seeds.</p>
            </div>
            <div className="sem-barra -mx-5 flex gap-2 overflow-x-auto px-5 pb-5 lg:absolute lg:top-1/2 lg:right-5 lg:mx-0 lg:w-60 lg:-translate-y-1/2 lg:flex-col lg:gap-1 lg:px-0 lg:pb-0" role="group" aria-label="Escolher pattern famoso">
              {vitrine.map((v, k) => (
                <button type="button" key={v.s.slug} aria-pressed={k === i} onClick={() => { setI(k); setSeed(v.seed); }} className={'flex shrink-0 items-center gap-3 rounded-md py-1.5 pr-4 pl-1.5 text-left ' + (k === i ? 'bg-tinta text-fundo' : 'hover:bg-chapa2')}>
                  <Arte s={v.s} className="!w-14" />
                  <span className="min-w-0 leading-tight"><span className="block font-semibold whitespace-nowrap">{v.fama} {v.seed}</span><span className={'block truncate text-sm ' + (k === i ? 'opacity-80' : 'text-suave')}>{v.s.w}</span></span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-linha pt-4 pb-4"><div className="faixa"><Regua marcas={marcas} seed={seed} onSeed={setSeed} rotulo={`Seed da ${nome(s)}`} texto={a.titulo} /></div></div>
      </section>

      <section className="faixa pt-14">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3"><h2 className="titulo text-3xl">Catálogo</h2><a href={linkCat('')} className="ligacao font-semibold">Ver por arma e acabamento</a></div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
          {ST.cats.filter(c => c.kind === 'tipo').slice(0, 5).map(c => <CatItem key={c.id} c={c} />)}
        </div>
      </section>

      <section className="faixa grid gap-8 pt-16 pb-6 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="titulo text-3xl">Melhores patterns</h2>
          <p className="mt-3 max-w-[44ch] text-suave">Listas de blue gem, Fire & Ice, Doppler, teias e luvas, com a fonte de cada uma. A porcentagem de fade é calculada com a conta do jogo.</p>
          <a href="#melhores-patterns" className="botao botao-leve mt-5">Ver as listas</a>
        </div>
        <ul className="divide-y divide-linha border-y border-linha">
          {[['★ Karambit | Case Hardened', null, 387, 'o blue gem de faca mais famoso'], ['Five-SeveN | Case Hardened', null, 278, 'divide o topo com o 690'], ['★ Flip Knife | Crimson Web', null, 525, 'a única com três teias'], ['★ Sport Gloves | Nocts', null, 213, 'a Nocts mais preta de todas']].map(([n, ph, sd, t]) => { const x = achar(n, ph); return x && (
            <li key={n}><a href={linkSkin(x, sd)} className="flex items-center gap-4 py-2 hover:bg-chapa"><Arte s={x} className="!w-20 shrink-0" /><span className="font-seed w-16 text-4xl font-extrabold">{sd}</span><span className="min-w-0"><span className="block font-semibold">{nome(x)}</span><span className="block text-suave">{t}</span></span></a></li>); })}
        </ul>
      </section>
    </>
  );
}

export const CatItem = ({ c }) => (
  <a href={linkCat(c.id)} className="item block"><span className="celula" style={{ '--rc': 'transparent' }}><Arte s={c.capa} /></span><span className="mt-2 flex items-baseline justify-between gap-2"><span className="truncate text-lg font-bold">{c.rotulo}</span><span className="num text-suave">{c.skins.length}</span></span></a>
);
