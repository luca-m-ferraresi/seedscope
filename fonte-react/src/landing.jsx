// Tela inicial do Seedscope. Usa componentes da React Bits (versão grátis, licença em src/reactbits/LICENSE.md).
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Aurora from './reactbits/Aurora/Aurora.jsx';
import SpotlightCard from './reactbits/SpotlightCard/SpotlightCard.jsx';
import ShinyText from './reactbits/ShinyText/ShinyText.jsx';
import GradientText from './reactbits/GradientText/GradientText.jsx';
import './landing.css';

const CARDS = [
  { title: 'Explorar skins', text: 'Todas as 2.247 skins, com barra de pattern e de float.', skin: 'AK-47 | Case Hardened', go: 'explore' },
  { title: 'Catálogo', text: 'Luvas, facas, rifles, pistolas e cada arma, em grade.', skin: '★ Sport Gloves | Vice', go: 'cat' },
  { title: 'Melhores patterns', text: 'Blue gems, Fire & Ice, fases raras, fades e luvas.', skin: '★ Karambit | Case Hardened', go: 'best' },
  { title: 'Blue gem 661', text: 'O AK-47 Case Hardened mais famoso do jogo.', skin: 'AK-47 | Case Hardened', seed: 661 },
  { title: 'Fire & Ice 412', text: 'A Karambit Marble Fade só vermelha e azul.', skin: '★ Karambit | Marble Fade', seed: 412 },
  { title: 'Doppler Ruby', text: 'Lâmina toda vermelha, uma das fases mais raras.', skin: '★ Karambit | Doppler', ph: 'Ruby' },
  { title: 'Gamma Emerald', text: 'A Gamma Doppler toda verde, a mais valiosa.', skin: '★ Butterfly Knife | Gamma Doppler', ph: 'Emerald' },
  { title: 'Fade 100%', text: 'O seed com mais fade da Butterfly.', skin: '★ Butterfly Knife | Fade', seed: 763 },
  { title: 'Luvas Nocts 213', text: 'A Sport Gloves Nocts mais preta de todas.', skin: '★ Sport Gloves | Nocts', seed: 213 },
  { title: 'Gold gem 784', text: 'O AK-47 Case Hardened quase todo dourado.', skin: 'AK-47 | Case Hardened', seed: 784 },
  { title: 'Kimono Max Red', text: 'A Crimson Kimono mais vermelha.', skin: '★ Specialist Gloves | Crimson Kimono', seed: 458 }
];

function Thumb({ name, ph }) {
  const S = window.Seedscope;
  const style = S ? S.thumbStyle(name, ph) : {};
  return <div className="ld-thumb" style={style} aria-hidden="true" />;
}

function Search() {
  const S = window.Seedscope;
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const hits = useMemo(() => (q.trim() ? [...(S.cats ? S.cats(q, 3).map(c => ({ ...c, cat: true })) : []), ...S.search(q, 8)] : []), [q]);
  const pick = h => { setQ(''); if (h.cat) S.openCat(h.id); else S.open(h.i); };
  return (
    <div className="ld-search">
      <input
        type="search"
        value={q}
        placeholder="Busque skin ou categoria, ex.: luvas, Karambit Fade"
        aria-label="Buscar skin ou categoria"
        autoComplete="off"
        onChange={e => { setQ(e.target.value); setHi(0); }}
        onKeyDown={e => {
          if (!hits.length) return;
          if (e.key === 'ArrowDown') { setHi(Math.min(hits.length - 1, hi + 1)); e.preventDefault(); }
          else if (e.key === 'ArrowUp') { setHi(Math.max(0, hi - 1)); e.preventDefault(); }
          else if (e.key === 'Enter') { pick(hits[hi]); e.preventDefault(); }
        }}
      />
      {hits.length > 0 && (
        <div className="ld-res" role="listbox">
          {hits.map((h, i) => (
            <button type="button" role="option" key={h.cat ? 'c' + h.id : h.i} className={(i === hi ? 'on' : '') + (h.cat ? ' cat' : '')} onClick={() => pick(h)}>
              {h.cat ? <span className="ico" aria-hidden="true">▦</span> : <span className="dot" style={{ background: h.rc }} />}
              {h.label}
              <small>{h.type}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Landing() {
  const S = window.Seedscope;
  const go = c => {
    if (c.go === 'best') S.openBest();
    else if (c.go === 'cat') S.openCat('');
    else if (c.go === 'explore') S.open(c.skin, null, null, true);
    else S.open(c.skin, c.seed ?? null, c.ph ?? null);
  };
  return (
    <div className="ld">
      <div className="ld-bg" aria-hidden="true">
        <Aurora colorStops={['#3a5bff', '#ff6b4a', '#4cc9f0']} amplitude={1.1} blend={0.55} height={0.4} layers={2} speed={0.8} opacity={0.7} brightness={0.85} />
        <div className="ld-shade" />
      </div>
      <div className="ld-in">
        <div className="ld-top">
          <div className="ld-brand"><i />Seedscope</div>
          <button type="button" className="ld-enter" onClick={() => S.open('AK-47 | Case Hardened', null, null, true)}>Entrar no site</button>
        </div>
        <section className="ld-hero">
          <h1>
            <GradientText colors={['#ffffff', '#ffb59e', '#9fb2ff', '#ffffff']} animationSpeed={7}>Seedscope</GradientText>
          </h1>
          <p className="ld-sub">
            <ShinyText text="Cada pattern e cada float das skins do CS2, num só lugar" color="#c3cdf3" shineColor="#ffffff" speed={3} delay={1.2} />
          </p>
          <Search />
          <ul className="ld-stats">
            <li><b>2.247</b> skins</li>
            <li><b>1.001</b> seeds por skin</li>
            <li><b>3D</b> da skin real</li>
          </ul>
        </section>
        <section className="ld-grid" aria-label="Por onde começar">
          {CARDS.map(c => (
            <SpotlightCard key={c.title} className="ld-card" spotlightColor="rgba(255, 140, 110, 0.55)" intensity={0.35} style={{ '--spotlight-card-surface': 'rgba(18, 26, 68, 0.82)' }}>
              <button type="button" onClick={() => go(c)}>
                <Thumb name={c.skin} ph={c.ph} />
                <span className="ld-ct">{c.title}</span>
                <span className="ld-cx">{c.text}</span>
              </button>
            </SpotlightCard>
          ))}
        </section>
        <p className="ld-foot">Efeitos visuais da React Bits. Counter-Strike e as skins pertencem à Valve.</p>
      </div>
    </div>
  );
}

function mount() {
  const el = document.getElementById('landing');
  if (!el || el.dataset.mounted) return;
  el.dataset.mounted = '1';
  createRoot(el).render(<Landing />);
}
if (window.Seedscope?.ready) mount();
else window.addEventListener('seedscope:ready', mount, { once: true });
