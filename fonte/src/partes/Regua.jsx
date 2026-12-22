// A régua de seeds: em cima o visor (um seed por risco, arrasta como dial), embaixo os 1.001 seeds inteiros.
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useLoja } from '../loja.js';
import { corVisivel } from './basicos.jsx';

const PASSO = 14, ALTO = 104, FAIXA = 40;
const lim = v => Math.max(0, Math.min(1000, v));
const calma = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function preparar(tela, h) {
  const w = tela.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
  if (tela.width !== Math.round(w * dpr) || tela.height !== h * dpr) { tela.width = Math.round(w * dpr); tela.height = h * dpr; }
  const x = tela.getContext('2d');
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
  return [x, w];
}
// color-mix() não vale no canvas de todo navegador: resolve a cor pelo próprio CSS.
const resolvidas = {};
export function corCanvas(c, tema) {
  const k = tema + c;
  if (resolvidas[k]) return resolvidas[k];
  const v = corVisivel(c, tema);
  if (!v.startsWith('color-mix')) return (resolvidas[k] = v);
  const e = document.createElement('i'); e.style.color = v; document.body.append(e);
  const r = getComputedStyle(e).color; e.remove();
  return (resolvidas[k] = r);
}
const cores = () => { const c = getComputedStyle(document.documentElement), g = n => c.getPropertyValue(n).trim(); return { linha: g('--linha'), suave: g('--suave'), tinta: g('--tinta'), palha: g('--palha'), fundo: g('--fundo') }; };

export function desenharFaixa(tela, marcas, tema, { h = FAIXA, pad = 0, ini, fim } = {}) {
  if (!tela?.clientWidth) return;
  const [x, w] = preparar(tela, h), k = cores(), X = i => pad + ((w - 2 * pad) * i) / 1000;
  if (ini != null) { x.fillStyle = k.tinta; x.globalAlpha = 0.14; x.fillRect(X(ini), 0, X(fim) - X(ini), h); x.globalAlpha = 1; }
  x.fillStyle = k.linha;
  x.fillRect(pad, h - 2, w - 2 * pad, 2);
  if (!marcas.tipo) for (let i = 0; i <= 1000; i += 10) x.fillRect(X(i) - 0.5, h - (i % 100 ? 6 : 12), 1, i % 100 ? 6 : 12);
  const l = marcas.tipo === 'fade' ? Math.max(1, (w - 2 * pad) / 1001) : 2.5;
  [...marcas.m].sort((a, b) => a[1].h - b[1].h).forEach(([i, t]) => { x.fillStyle = corCanvas(t.cor, tema); x.fillRect(X(i) - l / 2, h - 2 - t.h * (h - 4), l, t.h * (h - 4)); });
  if (ini != null) { x.fillStyle = k.palha; x.fillRect(X((ini + fim) / 2) - 1, 0, 2, h); }
}

export default function Regua({ marcas, seed, onSeed, rotulo = 'Seed', texto }) {
  const tema = useLoja(e => e.tema), dial = useRef(null), faixa = useRef(null), x0 = useRef(0);
  const m = useRef({ pos: seed, alvo: seed, raf: 0, arr: null, vel: 0, seed });
  m.current.seed = seed;

  const pintar = useCallback(() => {
    const c = dial.current, e = m.current;
    if (!c?.clientWidth) return;
    const [x, w] = preparar(c, ALTO), k = cores(), base = ALTO - 26, meio = w / 2, W = Math.ceil(meio / PASSO) + 1;
    x.fillStyle = k.tinta; x.fillRect(meio - 1, 0, 2, base + 4);
    x.textAlign = 'center'; x.font = '600 13px Archivo, sans-serif';
    for (let i = Math.max(0, Math.floor(e.pos) - W); i <= Math.min(1000, Math.ceil(e.pos) + W); i++) {
      const X = meio + (i - e.pos) * PASSO, t = marcas.m.get(i), dez = i % 10 === 0, some = Math.max(0.12, 1 - (Math.abs(X - meio) / meio) ** 3);
      x.globalAlpha = some;
      if (t) { const h = Math.max(6, t.h * (base - 14)); x.fillStyle = corCanvas(t.cor, tema); const l = i === e.seed ? 10 : 6; x.fillRect(X - l / 2, base - h, l, h); }
      else { x.fillStyle = dez ? k.suave : k.linha; const h = dez ? 20 : i % 5 ? 9 : 14; x.fillRect(X - 0.75, base - h, 1.5, h); }
      if (dez) { x.fillStyle = k.suave; x.fillText(i, X, ALTO - 6); }
    }
    x.globalAlpha = 1;
    x.fillStyle = k.tinta;
    x.beginPath(); x.moveTo(meio - 7, 0); x.lineTo(meio + 7, 0); x.lineTo(meio, 9); x.fill();
    const meia = meio / PASSO;
    desenharFaixa(faixa.current, marcas, tema, { pad: 6, ini: e.pos - meia, fim: e.pos + meia });
  }, [marcas, tema]);

  const andar = useCallback(() => {
    const e = m.current;
    if (e.raf) return;
    const passo = () => {
      e.raf = 0;
      if (e.arr) return;
      if (Math.abs(e.vel) > 0.04) { // embalo depois de soltar
        e.pos = lim(e.pos + e.vel); e.vel *= 0.93; e.alvo = Math.round(e.pos);
        if (e.alvo !== e.seed) onSeed(e.alvo);
      } else { e.vel = 0; const d = e.alvo - e.pos; e.pos = Math.abs(d) < 0.01 || calma() ? e.alvo : e.pos + d * 0.22; }
      pintar();
      if (e.vel || e.pos !== e.alvo) e.raf = requestAnimationFrame(passo);
    };
    e.raf = requestAnimationFrame(passo);
  }, [pintar, onSeed]);

  useEffect(() => { pintar(); const r = new ResizeObserver(pintar); r.observe(dial.current); document.fonts?.ready.then(pintar); return () => r.disconnect(); }, [pintar]);
  useEffect(() => { const e = m.current; if (e.arr || e.vel) return; e.alvo = seed; andar(); }, [seed, andar]);
  useEffect(() => () => { cancelAnimationFrame(m.current.raf); m.current.raf = 0; }, []);

  const pega = ev => { if (ev.button) return; const e = m.current; ev.currentTarget.setPointerCapture(ev.pointerId); e.vel = 0; e.arr = { x: ev.clientX, pos: e.pos, ult: ev.clientX, t: performance.now(), andou: false }; };
  const puxa = ev => {
    const e = m.current, a = e.arr;
    if (!a) return;
    const dx = ev.clientX - a.x, t = performance.now();
    if (Math.abs(dx) > 4) a.andou = true;
    if (!a.andou) return;
    e.vel = e.vel * 0.4 + ((-(ev.clientX - a.ult) / PASSO) * (16 / Math.max(8, t - a.t))) * 0.6;
    a.ult = ev.clientX; a.t = t;
    e.pos = lim(a.pos - dx / PASSO); e.alvo = Math.round(e.pos);
    if (e.alvo !== e.seed) onSeed(e.alvo);
    pintar();
  };
  const solta = ev => {
    const e = m.current, a = e.arr;
    e.arr = null;
    if (!a) return;
    if (!a.andou) { const r = dial.current.getBoundingClientRect(); e.vel = 0; onSeed(lim(Math.round(e.pos + (ev.clientX - r.left - r.width / 2) / PASSO))); }
    else if (performance.now() - a.t > 80 || calma()) e.vel = 0;
    andar();
  };
  const lista = useMemo(() => (marcas.tipo === 'lista' ? [...marcas.m.keys()] : []), [marcas]);
  const naFaixa = (ev, clique) => {
    const r = faixa.current.getBoundingClientRect(), v = lim(Math.round(((ev.clientX - r.left - 6) / (r.width - 12)) * 1000));
    let s = v;
    if (clique) { let d = 6000 / r.width; for (const i of lista) if (Math.abs(i - v) < d) { d = Math.abs(i - v); s = i; } } // toque perto de uma marca cai nela
    onSeed(s);
  };
  const tecla = ev => {
    const p = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[ev.key];
    if (p) onSeed(lim(seed + p)); else if (ev.key === 'Home') onSeed(0); else if (ev.key === 'End') onSeed(1000); else return;
    ev.preventDefault();
  };
  return (
    <div className="select-none">
      <div role="slider" tabIndex={0} aria-label={rotulo} aria-valuemin={0} aria-valuemax={1000} aria-valuenow={seed} aria-valuetext={texto ? `${seed}, ${texto}` : String(seed)} onKeyDown={tecla}
        onPointerDown={pega} onPointerMove={puxa} onPointerUp={solta} onPointerCancel={solta} className="cursor-grab touch-pan-y active:cursor-grabbing">
        <canvas ref={dial} className="block w-full" style={{ height: ALTO }} />
      </div>
      <canvas ref={faixa} aria-hidden="true" className="mt-2 block w-full cursor-pointer touch-pan-y" style={{ height: FAIXA }}
        onPointerDown={ev => { ev.currentTarget.setPointerCapture(ev.pointerId); x0.current = ev.clientX; naFaixa(ev, true); }}
        onPointerMove={ev => { if (ev.buttons && Math.abs(ev.clientX - x0.current) > 3) { x0.current = -99; naFaixa(ev, false); } }} />
      <div className="num mt-1 flex justify-between px-1.5 text-sm text-suave" aria-hidden="true"><span>0</span><span>250</span><span>500</span><span>750</span><span>1000</span></div>
    </div>
  );
}

/** Versão parada, para listas. */
export function MiniRegua({ marcas, className = '' }) {
  const tema = useLoja(e => e.tema), r = useRef(null);
  useEffect(() => { const f = () => desenharFaixa(r.current, marcas, tema, { h: 26 }); f(); const o = new ResizeObserver(f); o.observe(r.current); return () => o.disconnect(); }, [marcas, tema]);
  return <canvas ref={r} aria-hidden="true" className={'block w-full ' + className} style={{ height: 26 }} />;
}
