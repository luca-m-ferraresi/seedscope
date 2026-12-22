// Estado do site e endereços (#). Cada tela tem link próprio, e o link da skin leva o seed e o float.
import { create } from 'zustand';
import { toast } from 'sonner';
import { ST, carregar } from './dados.js';
import { melhorSeed } from './motor.js';

export const floatInicial = s => +(s.mn + Math.min(0.04, (s.mx - s.mn) / 2)).toFixed(4);
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

export const useLoja = create(() => ({
  pronto: false, falhou: false, tela: 'inicio', skin: null, seed: 0, flt: 0, modo: null, catId: '', catUi: {},
  busca: false, tema: document.documentElement.dataset.tema || 'escuro'
}));
const set = useLoja.setState, get = useLoja.getState;

export const linkSkin = (s, seed, flt) => {
  const q = new URLSearchParams();
  if (seed != null) q.set('seed', seed);
  if (flt != null) q.set('float', flt);
  return '#' + s.slug + (q.size ? '?' + q : '');
};
export const linkCat = id => '#catalogo' + (id ? '-' + id : '');

function ler(hash) {
  const [caminho, busca] = decodeURIComponent(hash.replace(/^#/, '')).split('?');
  if (!caminho) return { tela: 'inicio' };
  if (caminho === 'melhores-patterns') return { tela: 'guia' };
  const c = caminho.match(/^catalogo(?:-(.+))?$/);
  if (c) return { tela: 'catalogo', catId: ST.cat[c[1]] ? c[1] : '' };
  const skin = ST.porSlug.get(caminho);
  if (!skin) return null;
  const q = new URLSearchParams(busca), n = k => (q.has(k) && q.get(k) !== '' && !isNaN(q.get(k)) ? +q.get(k) : null);
  const seed = n('seed'), flt = n('float');
  return { tela: 'skin', skin, seed: seed == null ? melhorSeed(skin) : limitar(Math.round(seed), 0, 1000), flt: flt == null ? floatInicial(skin) : +limitar(flt, skin.mn, skin.mx).toFixed(4) };
}

let conta = 0;
const rolagens = new Map();
const TITULOS = { inicio: 'Seedscope: patterns e floats das skins do CS2', guia: 'Melhores patterns do CS2 | Seedscope' };
function titulo() {
  const e = get();
  document.title = e.tela === 'skin' ? `${e.skin.n.replace('★ ', '')}${e.skin.ph ? ' ' + e.skin.ph : ''} | Seedscope` : e.tela === 'catalogo' ? `${ST.cat[e.catId]?.rotulo ?? 'Catálogo'} | Seedscope` : TITULOS[e.tela];
}
function sincronizar() {
  clearTimeout(espera);
  const alvo = ler(location.hash);
  if (!alvo) { toast.error('Não achei essa skin', { description: 'Confira o link ou use a busca.' }); history.replaceState(null, '', location.pathname); set({ tela: 'inicio' }); titulo(); return; }
  const antes = get(), id = history.state?.id, mesma = alvo.tela === 'skin' && antes.tela === 'skin' && alvo.skin === antes.skin;
  if (!id) history.replaceState({ id: ++conta + Math.random() }, '');
  set({ ...alvo, busca: false });
  titulo();
  if (id) requestAnimationFrame(() => scrollTo(0, rolagens.get(id) ?? 0));
  else if (!mesma) scrollTo(0, 0);
}
let espera = 0;
function gravarLink() { // guarda seed e float no endereço, sem encher o histórico
  clearTimeout(espera);
  espera = setTimeout(() => { const e = get(); if (e.tela === 'skin') history.replaceState(history.state, '', linkSkin(e.skin, e.seed, e.flt)); }, 250);
}

export const ir = hash => { if (location.hash === hash) sincronizar(); else location.hash = hash; };
export const abrirSkin = (s, seed, flt) => ir(linkSkin(s, seed, flt));
export const mudarSeed = v => { set({ seed: limitar(Math.round(+v || 0), 0, 1000) }); gravarLink(); };
export const mudarFloat = v => { const s = get().skin; set({ flt: +limitar(+v || 0, s.mn, s.mx).toFixed(4) }); gravarLink(); };
export const mudarModo = modo => set({ modo });
export const abrirBusca = busca => set({ busca });
export const mudarCatUi = (id, p) => set(e => ({ catUi: { ...e.catUi, [id]: { ...e.catUi[id], ...p } } }));
export function mudarTema(tema) { document.documentElement.dataset.tema = tema; try { localStorage.setItem('tema', tema); } catch { /* sem armazenamento */ } set({ tema }); }
export function linkAtual() { const e = get(); return location.href.split('#')[0] + linkSkin(e.skin, e.seed, e.flt); }

export async function iniciar() {
  set({ falhou: false });
  try { await carregar(); } catch { set({ falhou: true }); return; }
  history.scrollRestoration = 'manual';
  sincronizar();
  set({ pronto: true });
  addEventListener('hashchange', sincronizar);
  addEventListener('scroll', () => { if (history.state?.id) rolagens.set(history.state.id, scrollY); }, { passive: true });
}
