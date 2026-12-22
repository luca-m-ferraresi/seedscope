import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Link2, Minus, Plus, Terminal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { toast } from 'sonner';
import { ST, nome } from '../dados.js';
import { useLoja, linkAtual, linkCat, linkSkin, mudarSeed } from '../loja.js';
import { avaliar, bonsDe, comandoInspecao, corDaFase, faixaDe, fixa, guiaDe, linkInspecao, marcasDe, seMove, temFade, topoFade, xform } from '../motor.js';
import { SRC } from '../listas.js';
import { preparar, desenhar, desenharMapa } from '../previa.js';
import Palco from '../partes/Palco.jsx';
import Regua from '../partes/Regua.jsx';
import Desgaste from '../partes/Desgaste.jsx';
import { PrecoResumo, TabelaPrecos } from '../partes/Preco.jsx';
import { VendasDoSeed } from '../partes/Vendas.jsx';
import { grupoDe, gruposDaSkin, usePrecos } from '../precos.js';
import { Dica, Item, corVisivel } from '../partes/basicos.jsx';

const copiar = async (texto, msg) => { try { await navigator.clipboard.writeText(texto); toast.success(msg); } catch { toast.error('O navegador não deixou copiar'); } };
const FASES = ['Phase 1', 'Phase 2', 'Phase 3', 'Phase 4', 'Ruby', 'Sapphire', 'Black Pearl', 'Emerald'];

function Fases({ s, seed }) {
  const l = useMemo(() => ST.S.filter(x => x.w === s.w && x.pn === s.pn && x.ph).sort((a, b) => FASES.indexOf(a.ph) - FASES.indexOf(b.ph)), [s]);
  const r = useRef(null);
  useEffect(() => { const n = r.current, a = n?.querySelector('[aria-current]'); if (a) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; }, [s]);
  if (!s.ph) return null;
  return (
    <nav ref={r} aria-label="Fase da Doppler" className="sem-barra relative -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0">
      {l.map(x => <a key={x.ph} href={linkSkin(x, seed)} aria-current={x === s ? 'true' : undefined} className="seed shrink-0" style={{ '--c': corDaFase(x.ph) }}>{x.ph}</a>)}
    </nav>
  );
}

function NumeroSeed({ seed }) {
  const [t, setT] = useState(null);
  useEffect(() => setT(null), [seed]);
  return <input type="number" inputMode="numeric" min="0" max="1000" aria-label="Número do seed" value={t ?? seed} onFocus={e => e.target.select()} onChange={e => { const v = e.target.value; setT(v); if (v !== '' && +v >= 0 && +v <= 1000 && Number.isInteger(+v)) mudarSeed(v); }} onBlur={() => setT(null)}
    className="font-seed w-full min-w-0 rounded bg-transparent text-[clamp(5rem,9vw,7rem)] font-extrabold leading-[.9] outline-offset-0" />;
}

function Faixa({ t, seed, tema }) {
  const [tudo, setTudo] = useState(false), n = 16, lista = tudo ? t.seeds : t.seeds.slice(0, n);
  return (
    <li className="py-5">
      <h3 className="flex items-center gap-2.5 text-lg font-bold leading-tight"><span className="h-5 w-1.5 shrink-0" style={{ background: corVisivel(t.c, tema) }} />{t.name}<span className="num font-normal text-suave">{t.seeds.length === 1 ? '1 seed' : t.seeds.length + ' seeds'}</span></h3>
      <p className="mt-1 max-w-[60ch] text-suave">{t.d}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {lista.map(x => <button type="button" key={x} className="seed" style={{ '--c': corVisivel(t.c, tema) }} aria-current={x === seed || undefined} onClick={() => mudarSeed(x)}>{x}</button>)}
        {t.seeds.length > n && <button type="button" onClick={() => setTudo(!tudo)} className="min-h-10 px-2 font-semibold ligacao">{tudo ? 'Mostrar menos' : `Mostrar os ${t.seeds.length}`}</button>}
      </div>
    </li>
  );
}

function Melhores({ s, seed, tema }) {
  const g = guiaDe(s);
  if (!g && temFade(s)) return (
    <section><h2 className="titulo text-2xl">Seeds com mais fade</h2><p className="mt-2 max-w-[60ch] text-suave">Calculado com a conta que o jogo usa para girar a textura em cada seed.</p>
      <div className="mt-4 flex flex-wrap gap-2">{topoFade(s, 24).map(([i, v]) => <button type="button" key={i} className="seed gap-2" style={{ '--c': '#ff6b4a' }} aria-current={i === seed || undefined} onClick={() => mudarSeed(i)}>{i}<span className="font-normal opacity-75">{v.toFixed(1).replace('.', ',')}%</span></button>)}</div></section>);
  if (!g?.tiers.length) return null;
  return (
    <section>
      <h2 className="titulo text-2xl">Melhores seeds</h2>
      <p className="mt-2 max-w-[62ch] text-suave">{g.lead}</p>
      <ul className="mt-2 divide-y divide-linha">{g.tiers.map(t => <Faixa key={s.slug + t.name} t={t} seed={seed} tema={tema} />)}</ul>
      <p className="text-sm text-suave">Fonte: {[g.src, g.src2].flat().filter(Boolean).map((k, i) => <span key={k}>{i > 0 && ', '}<a className="ligacao" href={SRC[k][1]} target="_blank" rel="noopener">{SRC[k][0]}</a></span>)}</p>
    </section>
  );
}

function Textura({ s, seed, flt, cor }) {
  const r = useRef(null), t = xform(s, seed);
  useEffect(() => {
    let v = true;
    const id = requestAnimationFrame(async () => { const p = await preparar(s).catch(() => null); if (!v || !p || !r.current) return; desenhar(p, seed, flt); desenharMapa(p, r.current, seed, cor || '#f0b83d'); });
    return () => { v = false; cancelAnimationFrame(id); };
  }, [s, seed, flt, cor]);
  return (
    <section>
      <h2 className="titulo text-2xl">O que este seed faz na textura</h2>
      <p className="mt-2 max-w-[52ch] text-suave">O jogo sorteia um deslocamento e um giro para cada seed. O quadro mostra o pedaço da textura que vai parar na arma.</p>
      <canvas ref={r} width="560" height="560" className="mt-4 block aspect-square w-full max-w-sm rounded bg-chapa" aria-label={`Área da textura usada no seed ${seed}`} />
      <dl className="num mt-4 grid max-w-sm grid-cols-3 gap-4">
        {[['Horizontal', t.x.toFixed(3)], ['Vertical', t.y.toFixed(3)], ['Giro', t.r.toFixed(1) + '°']].map(([a, b]) => <div key={a}><dt className="text-sm text-suave">{a}</dt><dd className="text-xl font-bold">{b.replace('.', ',')}</dd></div>)}
      </dl>
    </section>
  );
}

export default function Skin() {
  const { skin: s, seed, flt, tema } = useLoja();
  const grupo = usePrecos(e => grupoDe(e.grupos, s, seed)?.nome), acompanhada = usePrecos(e => !!gruposDaSkin(e.grupos, s)), a = { ...avaliar(s, seed) };
  if (!a.cor && grupo) Object.assign(a, { titulo: grupo, texto: 'É assim que os colecionadores classificam este seed. O gráfico mais abaixo mostra as vendas dele.' });
  else if (!a.cor && !guiaDe(s) && acompanhada) Object.assign(a, { titulo: 'Pattern comum', texto: 'Não achei venda deste seed entre os grupos que os colecionadores acompanham. Eles aparecem mais abaixo, em Vendas por seed.' });
  const cor = a.cor ? corVisivel(a.cor, tema) : null, marcas = marcasDe(s), bons = useMemo(() => bonsDe(s), [s]);
  const ant = bons.findLast(x => x < seed), prox = bons.find(x => x > seed), idArma = 'arma-' + s.w.toLowerCase().replace(/[^a-z0-9]/g, '');
  const outras = useMemo(() => { const l = ST.S.filter(x => x.k === s.k && !(x.pn === s.pn && x.ph)); const i = l.indexOf(s); return [...l.slice(i + 1), ...l.slice(0, Math.max(0, i))].sort((x, y) => y.r - x.r).slice(0, 12); }, [s]);
  const temListas = guiaDe(s)?.tiers.length || temFade(s), temTextura = seMove(s) && s.g != null;
  return (
    <>
      <div className="faixa pt-6 pb-5">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="min-w-0">
            <h1 className="titulo text-[clamp(1.9rem,4vw,3.1rem)]">{nome(s)}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2.5 text-suave"><span className="h-3 w-3 rounded-[2px]" style={{ background: s.rc }} /><span>{s.rn}, float de {String(s.mn).replace('.', ',')} a {String(s.mx).replace('.', ',')}.</span> <a className="ligacao" href={linkCat(idArma)}>Todas de {s.w}</a></p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="botao botao-leve" onClick={() => copiar(linkAtual(), `Link do seed ${seed} copiado`)}><Link2 size={18} aria-hidden="true" />Copiar link</button>
            <Dica texto="Copiar o comando para colar no console do jogo"><button type="button" aria-label="Copiar comando do console" className="botao botao-leve" onClick={() => copiar(comandoInspecao(s, seed, flt), 'Comando copiado')}><Terminal size={18} aria-hidden="true" /></button></Dica>
            <a className="botao botao-forte !hidden sm:!inline-flex" href={linkInspecao(s, seed, flt)}>Inspecionar no CS2</a>
          </div>
        </div>
        <Fases s={s} seed={seed} />
      </div>

      <div className="border-y border-linha bg-chapa">
        <div className="mx-auto grid max-w-[84rem] lg:grid-cols-[minmax(0,1fr)_21rem]">
          <Palco s={s} seed={seed} flt={flt} cor={cor} className="h-[min(100vw,30rem)] lg:h-auto lg:min-h-[clamp(26rem,56vh,38rem)]" />
          <div className="flex flex-col border-linha px-5 pt-5 pb-5 lg:border-l">
            <div className="flex items-center gap-2">
              <NumeroSeed seed={seed} />
              <div className="flex shrink-0 flex-col gap-2">
                <button type="button" aria-label="Aumentar 1 seed" disabled={seed >= 1000} onClick={() => mudarSeed(seed + 1)} className="botao botao-leve !w-11 !px-0"><Plus size={18} /></button>
                <button type="button" aria-label="Diminuir 1 seed" disabled={seed <= 0} onClick={() => mudarSeed(seed - 1)} className="botao botao-leve !w-11 !px-0"><Minus size={18} /></button>
              </div>
            </div>
            <div className="mt-3 min-h-24 lg:min-h-0" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={a.cor ? a.titulo.replace(/[\d,]+%/, '') : a.titulo} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}>
                  <p className="flex items-start gap-2.5 text-xl font-bold leading-tight"><span className="mt-0.5 h-5 w-1.5 shrink-0" style={{ background: cor || 'var(--linha)' }} />{a.titulo}</p>
                  <p className="mt-2 text-suave">{a.texto}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <PrecoResumo s={s} seed={seed} flt={flt} />
            {bons.length > 0 && <div className="mt-auto pt-5" role="group" aria-labelledby="perto"><p id="perto" className="mb-2 text-sm text-suave">Seeds bons mais perto</p><div className="grid grid-cols-2 gap-2">
              <button type="button" disabled={ant == null} onClick={() => mudarSeed(ant)} className="botao botao-leve !px-2"><ChevronLeft size={18} aria-hidden="true" />{ant ?? 'Nenhum'}</button>
              <button type="button" disabled={prox == null} onClick={() => mudarSeed(prox)} className="botao botao-leve !px-2">{prox ?? 'Nenhum'}<ChevronRight size={18} aria-hidden="true" /></button>
            </div></div>}
          </div>
        </div>
        <div className="border-t border-linha"><div className="faixa pt-4 pb-4"><Regua marcas={marcas} seed={seed} onSeed={mudarSeed} texto={a.titulo} />{fixa(s) && <p className="mt-2 text-suave">Nesta skin todos os seeds são iguais.</p>}</div></div>
        <div className="border-t border-linha"><div className="faixa pt-4 pb-5"><Desgaste s={s} flt={flt} /></div></div>
      </div>

      <div className="faixa flex flex-col gap-x-12 gap-y-12 pt-12 empty:hidden xl:flex-row-reverse xl:justify-end">
        <VendasDoSeed s={s} seed={seed} />
        <TabelaPrecos s={s} flt={flt} />
      </div>

      {(temListas || temTextura) && <div className={'faixa grid gap-x-16 gap-y-12 pt-12 ' + (temListas && temTextura ? 'lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]' : '')}>
        <Melhores s={s} seed={seed} tema={tema} />
        {temTextura && <Textura s={s} seed={seed} flt={flt} cor={cor} />}
      </div>}

      <section className="faixa pt-14">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3"><h2 className="titulo text-2xl">Outras de {s.w}</h2><a href={linkCat(idArma)} className="ligacao font-semibold">Ver todas</a></div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">{outras.map(x => <Item key={x.i} s={x} comArma={false} />)}</div>
      </section>
    </>
  );
}
