import { useEffect, useMemo, useState } from 'react';
import { ST, achar, nome } from '../dados.js';
import { linkSkin, useLoja } from '../loja.js';
import { corDaFase, guiaDe, marcasDe, melhorSeed, temFade, topoFade } from '../motor.js';
import { CH_GOLD, CH_KNIFE, DP2, SRC } from '../listas.js';
import { MiniRegua } from '../partes/Regua.jsx';
import { Arte, corVisivel } from '../partes/basicos.jsx';

const faca = (w, pn) => `★ ${w} | ${pn}`, dop = Object.keys(DP2).map(k => { const i = k.lastIndexOf('|'); return [k.slice(0, i), k.slice(i + 1)]; });
const SECOES = [
  { id: 'ch', t: 'Case Hardened', d: 'Blue gem é o mais azul, gold gem é o mais dourado. Um seed bom numa arma pode ser comum em outra.', l: [['AK-47 | Case Hardened'], ['Five-SeveN | Case Hardened'], ['MAC-10 | Case Hardened'], ...new Set([...Object.keys(CH_KNIFE), ...Object.keys(CH_GOLD)].map(w => faca(w, 'Case Hardened')))].map(x => [x].flat()), nota: 'A Hydra Gloves Case Hardened não tem blue gem: todos os seeds são iguais.', src: ['ak', 'bg', 'ga', 'gg', 'hy'] },
  { id: 'dp', t: 'Doppler e Gamma', d: 'Primeiro vale a fase: Ruby, Sapphire, Black Pearl e Emerald são as raras. Dentro da Phase 2, o seed muda quanto rosa (ou verde, na Gamma) aparece.', l: dop, nota: 'Nas listas de Phase 2, duas fontes concordam. As de Ruby, Sapphire e Emerald vêm de uma fonte só: trate como palpite.', src: ['dp', 'p2k', 'p2kc', 'p2b', 'p2bc', 'p2m', 'p2mc', 'p2y', 'p2yc', 'g2b', 'g2bc', 'mrk', 'msk', 'psk', 'mek', 'mrb', 'msb', 'meb', 'm9r', 'm9d'] },
  { id: 'mf', t: 'Marble Fade', d: 'Fire & Ice é a lâmina só vermelha e azul, sem amarelo. Na M9, que não tem Fire & Ice, procura-se a ponta vermelha.', l: ['Karambit', 'Bayonet', 'Flip Knife', 'Gut Knife', 'M9 Bayonet'].map(w => [faca(w, 'Marble Fade')]), nota: 'As outras facas não têm Fire & Ice, segundo o guia da Steam.', src: ['mf', 'mfb', 'mff', 'mfg', 'mfs', 'mf9'] },
  { id: 'cw', t: 'Crimson Web', d: 'Teia centralizada, dupla ou tripla vale mais. Cada faca tem a sua lista.', l: ['Karambit', 'M9 Bayonet', 'Butterfly Knife', 'Flip Knife', 'Skeleton Knife', 'Classic Knife'].map(w => [faca(w, 'Crimson Web')]), src: ['cwk', 'cw9', 'cwb', 'cwf', 'cws', 'cwc'] },
  { id: 'ht', t: 'Heat Treated', d: 'Funciona como o Case Hardened: quanto mais azul, mais vale.', l: [['Desert Eagle | Heat Treated'], ['Five-SeveN | Heat Treated']], src: ['htd', 'ht5'] },
  { id: 'lu', t: 'Luvas', d: 'Luvas em que o pattern muda o valor. Nas outras, o que mais conta é a skin e o float.', l: ['Specialist Gloves | Fade', 'Sport Gloves | Nocts', 'Specialist Gloves | Crimson Kimono', 'Sport Gloves | Ultra Violent', 'Hand Wraps | Overprint', 'Specialist Gloves | Cloud Chaser', 'Sport Gloves | Big Game', 'Specialist Gloves | Blackbook', 'Specialist Gloves | Crimson Web', 'Specialist Gloves | Emerald Web'].map(n => ['★ ' + n]), src: ['sp', 'nc', 'ck', 'uv', 'ov', 'cc', 'bg2', 'bb', 'cw'] },
  { id: 'sl', t: 'Slaughter', d: 'O desenho na lâmina ganha nome: diamante, coração, anjo.', l: [['★ Karambit | Slaughter']], src: ['sl'] },
  { id: 'fd', t: 'Fade', d: 'Quanto mais perto de 100%, mais cor no degradê. As porcentagens são calculadas aqui com a conta do jogo.', fade: true, src: [] }
];

function Linha({ s, tema }) {
  const g = guiaDe(s), seeds = useMemo(() => (g?.tiers.length ? g.tiers.slice(0, g.geral ? 2 : 3).flatMap((t, k) => t.seeds.slice(0, k ? 4 : 8).map(x => [x, corVisivel(t.c, tema)])).slice(0, 10) : topoFade(s, 4).map(([i, v]) => [i, '#ff6b4a', v])), [s, g, tema]);
  return (
    <li className="grid items-center gap-x-5 gap-y-3 py-4 sm:grid-cols-[6.5rem_minmax(0,1fr)] xl:grid-cols-[6.5rem_minmax(0,1fr)_minmax(0,1.15fr)]">
      <a href={linkSkin(s, melhorSeed(s))} tabIndex={-1} aria-hidden="true" className="item celula hidden sm:block" style={{ '--rc': s.ph ? corDaFase(s.ph) : s.rc }}><Arte s={s} /></a>
      <div className="min-w-0"><h3 className="text-lg font-bold leading-tight"><a href={linkSkin(s, melhorSeed(s))} className="hover:underline">{nome(s)}</a></h3>
        {g && !g.geral && s.pn !== 'Doppler' && s.pn !== 'Gamma Doppler' && <p className="mt-1 text-suave">{g.lead}</p>}
        <MiniRegua marcas={marcasDe(s)} className="mt-2" /></div>
      <div className="flex flex-wrap gap-2 sm:col-start-2 xl:col-start-3">{seeds.map(([x, c, v]) => <a key={x} href={linkSkin(s, x)} className="seed gap-2" style={{ '--c': c }}>{x}{v && <span className="font-normal opacity-75">{v.toFixed(1).replace('.', ',')}%</span>}</a>)}</div>
    </li>
  );
}

function Secao({ x, tema }) {
  const l = useMemo(() => (x.fade ? ST.S.filter(s => s.pn === 'Fade' && temFade(s)).sort((a, b) => b.kn - a.kn) : x.l.map(a => achar(...a)).filter(Boolean)), [x]);
  const [tudo, setTudo] = useState(false), n = 6;
  return (
    <section id={'g-' + x.id} className="scroll-mt-24 pb-14">
      <h2 className="titulo text-3xl">{x.t}</h2>
      <p className="mt-2 max-w-[64ch] text-suave">{x.d}</p>
      <ul className="mt-4 divide-y divide-linha border-y border-linha">{(tudo ? l : l.slice(0, n)).map(s => <Linha key={s.i} s={s} tema={tema} />)}</ul>
      {l.length > n && <button type="button" onClick={() => setTudo(!tudo)} className="botao botao-leve mt-4">{tudo ? 'Mostrar menos' : `Mostrar mais ${l.length - n}`}</button>}
      {x.nota && <p className="mt-4 max-w-[64ch] text-suave">{x.nota}</p>}
      {x.src.length > 0 && <details className="mt-3 text-suave"><summary className="w-fit cursor-pointer font-medium">{x.src.length === 1 ? 'Fonte' : `${x.src.length} fontes`}</summary><p className="mt-2 max-w-[80ch]">{x.src.map((k, i) => <span key={k}>{i > 0 && ', '}<a className="ligacao" href={SRC[k][1]} target="_blank" rel="noopener">{SRC[k][0]}</a></span>)}</p></details>}
    </section>
  );
}

export default function Guia() {
  const tema = useLoja(e => e.tema), [na, setNa] = useState('ch');
  useEffect(() => {
    const o = new IntersectionObserver(es => { const v = es.filter(e => e.isIntersecting); if (v.length) setNa(v[0].target.id.slice(2)); }, { rootMargin: '-20% 0px -70% 0px' });
    document.querySelectorAll('[id^="g-"]').forEach(e => o.observe(e));
    return () => o.disconnect();
  }, []);
  const vai = id => document.getElementById('g-' + id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return (
    <div className="faixa pt-8">
      <h1 className="titulo text-[clamp(1.9rem,4vw,3.1rem)]">Melhores patterns</h1>
      <p className="mt-3 max-w-[64ch] text-lg text-suave">Toque num número para abrir a skin já naquele seed. As listas vêm de guias da comunidade.</p>
      <div className="mt-8 grid gap-x-12 lg:grid-cols-[11rem_minmax(0,1fr)]">
        <nav aria-label="Seções" className="sem-barra sticky top-16 z-10 -mx-5 mb-8 flex gap-1 self-start overflow-x-auto border-b border-linha bg-fundo px-5 py-2 lg:top-20 lg:mx-0 lg:block lg:border-0 lg:p-0">
          {SECOES.map(x => <button type="button" key={x.id} onClick={() => vai(x.id)} aria-current={na === x.id || undefined} className="block min-h-10 shrink-0 rounded px-3 text-left font-semibold whitespace-nowrap hover:bg-chapa2 aria-[current=true]:bg-tinta aria-[current=true]:text-fundo lg:w-full">{x.t}</button>)}
        </nav>
        <div className="min-w-0">{SECOES.map(x => <Secao key={x.id} x={x} tema={tema} />)}</div>
      </div>
    </div>
  );
}
