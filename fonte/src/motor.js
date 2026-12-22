// Contas do site: sorteio do seed, fade, avaliação do seed, link de inspeção e a prévia desenhada.
import { FADE_W, GUIDE, DP2, DOP, DOPG, MF_SAME, MF_NONE, CH_KNIFE, CH_GOLD, CH_TIERS, BLUE, GOLD, T } from './listas.js';

export const DESGASTES = [
  { en: 'Factory New', sigla: 'FN', pt: 'Nova de fábrica', de: 0, ate: 0.07 },
  { en: 'Minimal Wear', sigla: 'MW', pt: 'Pouco usada', de: 0.07, ate: 0.15 },
  { en: 'Field-Tested', sigla: 'FT', pt: 'Testada em campo', de: 0.15, ate: 0.38 },
  { en: 'Well-Worn', sigla: 'WW', pt: 'Bem desgastada', de: 0.38, ate: 0.45 },
  { en: 'Battle-Scarred', sigla: 'BS', pt: 'Veterana de guerra', de: 0.45, ate: 1 }
];
export const desgasteDe = f => DESGASTES.find(w => f < w.ate) ?? DESGASTES[4];
export const fotoDe = f => (f < 0.15 ? 'l' : f < 0.45 ? 'm' : 'h');

/* Sorteio uniforme da Valve (adaptado de csgo-fade-percentage-calculator, MIT, chescos) */
export function rng(seed) {
  let id = seed >= 0 ? -seed : seed, iy = 0;
  const iv = [], NTAB = 32, IA = 16807, IM = 2147483647, IQ = 127773, IR = 2836, NDIV = 1 + (IM - 1) / NTAB, AM = 1 / IM, RNMX = 1 - 1.2e-7;
  function nx() {
    let k, j;
    if (id <= 0 || iy === 0) {
      id = -id < 1 ? 1 : -id;
      for (j = NTAB + 7; j >= 0; j--) {
        k = Math.floor(id / IQ); id = Math.floor(IA * (id - k * IQ) - IR * k);
        if (id < 0) id += IM;
        if (j < NTAB) iv[j] = id;
      }
      iy = iv[0];
    }
    k = Math.floor(id / IQ); id = Math.floor(IA * (id - k * IQ) - IR * k);
    if (id < 0) id += IM;
    j = Math.floor(iy / NDIV); iy = Math.floor(iv[j]); iv[j] = id;
    return iy;
  }
  return (lo, hi) => { let f = AM * nx(); if (f > RNMX) f = RNMX; return f * (hi - lo) + lo; };
}
export function xform(s, seed) {
  const r = s.rng;
  if (!r) return null;
  const R = rng(seed);
  return { x: R(r[0], r[1]), y: R(r[2], r[3]), r: R(r[4], r[5]) };
}
export const fixa = s => !!s.rng && s.rng[0] === s.rng[1] && s.rng[2] === s.rng[3] && s.rng[4] === s.rng[5];
export const seMove = s => !!s.rng && !fixa(s);

/* Fade */
const FADE_REV = ['AWP', 'Karambit', 'Talon Knife'];
const cacheFade = {};
export const temFade = s => !!FADE_W[s.pn]?.includes(s.w) && seMove(s);
export function tabelaFade(s) {
  if (!temFade(s)) return null;
  const k = s.w + '|' + s.pn;
  if (cacheFade[k]) return cacheFade[k];
  const raw = [];
  for (let i = 0; i <= 1000; i++) { const t = xform(s, i); raw.push(Math.abs(s.rng[0] !== s.rng[1] ? t.r * t.x : t.r)); }
  const rev = FADE_REV.includes(s.w), melhor = rev ? Math.max(...raw) : Math.min(...raw), pior = rev ? Math.min(...raw) : Math.max(...raw);
  return (cacheFade[k] = raw.map(v => 80 + ((pior - v) / (pior - melhor)) * 20));
}
export const topoFade = (s, n) => tabelaFade(s).map((v, i) => [i, v]).sort((a, b) => b[1] - a[1]).slice(0, n);

/* Listas da comunidade */
const cacheGuia = new Map();
export function guiaDe(s) {
  if (!cacheGuia.has(s)) cacheGuia.set(s, montarGuia(s));
  return cacheGuia.get(s);
}
function montarGuia(s) {
  if (s.ph && DP2[s.n + '|' + s.ph]) return DP2[s.n + '|' + s.ph];
  if (GUIDE[s.n]) return GUIDE[s.n];
  if (s.pn === 'Marble Fade' && MF_SAME[s.w])
    return { src: MF_SAME[s.w], lead: `Fire & Ice é a lâmina só vermelha e azul. Os guias usam para a ${s.w} a mesma lista da Karambit. O 412 é o #1.`, tiers: GUIDE['★ Karambit | Marble Fade'].tiers };
  if (s.pn === 'Marble Fade' && MF_NONE.includes(s.w))
    return { src: 'mfs', nofi: 1, lead: 'Segundo o guia de Fire & Ice mais citado da Steam, esta faca não tem Fire & Ice: só Karambit, Bayonet, Flip e Gut têm.', tiers: [] };
  if (s.pn === 'Case Hardened' && (CH_KNIFE[s.w] || CH_GOLD[s.w])) {
    const t = [];
    if (CH_KNIFE[s.w]) t.push(T('Blue gem #1', BLUE[0], 'Considerado o melhor blue gem deste modelo de faca.', CH_KNIFE[s.w]));
    t.push(...(CH_TIERS[s.w]?.tiers ?? []));
    if (CH_GOLD[s.w]) t.push(T('Gold gem', GOLD, 'Lâmina quase toda dourada, o melhor gold gem citado para este modelo.', CH_GOLD[s.w]));
    return { geral: 1, src: CH_KNIFE[s.w] ? 'bg' : 'gg', src2: [CH_GOLD[s.w] ? 'gg' : null, ...(CH_TIERS[s.w]?.src ?? [])], lead: 'Blue gem é o mais azul, gold gem é o mais dourado. Um seed bom numa faca pode ser comum em outra.', tiers: t };
  }
  return null;
}
export const faixaDe = (g, seed) => g?.tiers.find(t => t.seeds.includes(seed)) ?? null;
const CORFASE = { Ruby: '#e63946', Sapphire: '#1f5bff', Emerald: '#1f9e5a', 'Black Pearl': '#5b3a8c' };
export const corDaFase = p => CORFASE[p] ?? '#c94fb0';

/** O que dizer sobre um seed: título, texto e cor (cor nula = nada de especial). */
export function avaliar(s, seed) {
  const g = guiaDe(s), t = faixaDe(g, seed), ft = tabelaFade(s);
  if (t) return { cor: t.c, titulo: t.name, texto: t.d + (g.unv ? ' Lista de uma fonte só, ainda não confirmada.' : '') };
  if (g?.nofi) return { titulo: 'Sem Fire & Ice nesta faca', texto: g.lead };
  if (g?.same) return { titulo: 'Igual a todos os outros', texto: g.lead };
  if (ft) {
    const v = ft[seed], lugar = ft.filter(x => x > v).length + 1;
    return { cor: v >= 99 ? '#ff6b4a' : v >= 95 ? '#ff9f6b' : v >= 90 ? '#c59a2b' : null, titulo: v.toFixed(1).replace('.', ',') + '% de fade', texto: `${lugar}º lugar entre os 1.001 seeds deste modelo. Quanto mais perto de 100%, mais cor e menos metal claro na ponta.` };
  }
  if (g && s.ph && DOP[s.ph]) return { titulo: s.ph + ' comum', texto: 'Este seed não está nas listas desta faca. As marcas na régua mostram onde estão os melhores.' };
  if (s.ph && DOP[s.ph]) {
    const gama = /Gamma/.test(s.n), cara = gama && DOPG[s.ph] ? DOPG[s.ph] : DOP[s.ph][1];
    return { cor: corDaFase(s.ph), titulo: s.ph, texto: cara[0].toUpperCase() + cara.slice(1) + '. Na Doppler a fase pesa mais que o seed. ' + (gama && s.ph !== 'Emerald' ? 'Nas fases numeradas da Gamma, a Phase 2 costuma valer mais.' : 'Esta é ' + DOP[s.ph][0] + '.') };
  }
  if (g) return { titulo: 'Pattern comum', texto: s.pn === 'Case Hardened' ? 'Não aparece nas listas de blue gem, então deve ser a mistura comum de dourado, roxo e azul.' : 'Não aparece nas listas dos melhores seeds desta skin.' };
  if (s.pn === 'Marble Fade') return { titulo: 'Sem lista para esta skin', texto: 'Não achei lista de melhores seeds de Marble Fade para este item.' };
  if (!s.rng) return s.t === 'Gloves'
    ? { titulo: 'Sem lista para esta luva', texto: 'O seed muda a posição da estampa, mas os arquivos públicos do jogo não dizem quanto, e não achei lista de melhores seeds. O 3D real mostra a luva certa.' }
    : { titulo: 'Sem dados de pattern', texto: 'Esta skin é mais nova que os dados públicos de pattern. O 3D real mostra o que o seed muda, se mudar.' };
  if (fixa(s)) return { titulo: 'Igual a todos os outros', texto: 'Nesta skin o pattern não muda nada. Só o float altera a aparência.' };
  return { titulo: 'Pattern comum', texto: 'Nesta skin o seed só muda a posição e o giro da estampa. Não há seeds mais valorizados conhecidos.' };
}

/** Marcas da régua: um seed por entrada, com cor e altura de 0 a 1. */
const cacheMarcas = new Map();
export function marcasDe(s) {
  if (cacheMarcas.has(s)) return cacheMarcas.get(s);
  const m = new Map(), g = guiaDe(s), ft = tabelaFade(s);
  let tipo = null;
  if (g?.tiers.length) {
    tipo = 'lista';
    g.tiers.forEach((t, k) => t.seeds.forEach(sd => { if (!m.has(sd)) m.set(sd, { cor: t.c, h: [1, 0.78, 0.62, 0.5, 0.42][k] ?? 0.42 }); }));
  } else if (ft) {
    tipo = 'fade';
    const lo = Math.min(...ft);
    ft.forEach((v, i) => { const q = (v - lo) / (100 - lo); m.set(i, { cor: `hsl(${38 - q * 28} 92% ${62 - q * 6}%)`, h: 0.12 + q * q * 0.88 }); });
  }
  const r = { tipo, m };
  cacheMarcas.set(s, r);
  return r;
}
/** Seeds que valem um pulo com os botões "anterior" e "próximo". */
export function bonsDe(s) {
  const g = guiaDe(s);
  if (g?.tiers.length) return [...new Set(g.tiers.slice(0, 3).flatMap(t => t.seeds))].sort((a, b) => a - b);
  if (temFade(s)) return topoFade(s, 40).map(x => x[0]).sort((a, b) => a - b);
  return [];
}
export const melhorSeed = s => guiaDe(s)?.tiers[0]?.seeds[0] ?? (temFade(s) ? topoFade(s, 1)[0][0] : 0);
/** Skins em que a cor muda muito com o seed: nelas a prévia desenhada erra a cor. */
export const corDependeDoSeed = s => !!guiaDe(s)?.tiers.length || !!s.ph || temFade(s) || ['Case Hardened', 'Heat Treated', 'Marble Fade'].includes(s.pn);

/* Link de inspeção: CEconItemPreviewDataBlock (protobuf) + checksum, como o jogo lê */
const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const vint = (n, a) => { n >>>= 0; while (n > 127) { a.push((n & 127) | 128); n >>>= 7; } a.push(n); };
export function codigoInspecao(s, seed, flt) {
  const p = [], fb = new DataView(new ArrayBuffer(4));
  fb.setFloat32(0, flt, true);
  p.push(0x18); vint(s.d, p); p.push(0x20); vint(s.pi, p); p.push(0x28); vint(s.r || 1, p); p.push(0x30); vint(s.kn ? 3 : 4, p);
  p.push(0x38); vint(fb.getUint32(0, true), p); p.push(0x40); vint(seed, p);
  const buf = [0, ...p], c = crc32(buf), x = Number((BigInt(c & 0xffff) ^ (BigInt(p.length) * BigInt(c))) & 0xffffffffn);
  buf.push((x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255);
  return buf.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}
export const linkInspecao = (s, seed, flt) => 'steam://rungame/730/76561202255233023/+csgo_econ_action_preview%20' + codigoInspecao(s, seed, flt);
export const comandoInspecao = (s, seed, flt) => 'csgo_econ_action_preview ' + codigoInspecao(s, seed, flt);
