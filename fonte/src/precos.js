// Preço por seed e float, a partir dos anúncios do CSFloat. Quem consulta o CSFloat é o servidor (netlify/functions no site,
// servidor.mjs no computador), porque a chave não pode ir para o navegador.
import { useEffect, useMemo, useState } from 'react';
import { create } from 'zustand';
import { guiaDe, faixaDe, tabelaFade, temFade } from './motor.js';

export const usePrecos = create(() => ({ ligado: false, local: false, chave: false, dolar: null, c: {}, pedirChave: false, recusada: false }));
const set = usePrecos.setState, get = usePrecos.getState;
export const pedirChave = pedirChave => set({ pedirChave });

export async function ligarPrecos() {
  try { const j = await (await fetch('api/estado')).json(); if (j.seedscope && (j.chave || j.local)) set({ ligado: true, local: j.local, chave: j.chave, dolar: j.dolar }); } catch { /* sem servidor de preços: o site funciona sem eles */ }
}
export async function salvarChave(chave) {
  const j = await fetch('api/chave', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chave }) }).then(r => r.json()).catch(() => ({ erro: 'rede' }));
  if (j.ok) set({ chave: true, recusada: false, c: {}, pedirChave: false });
  return j.erro ?? null;
}

const VALE = 15 * 60e3, novo = x => x && (x.indo || (x.anuncios && Date.now() - x.em < VALE));
const pedidos = {};
export function buscar(k) { // k: "d=7&pi=44&seed=661"
  const tem = get().c[k];
  if (novo(tem)) return pedidos[k] ?? Promise.resolve(tem);
  const por = v => set(e => ({ c: { ...e.c, [k]: v } }));
  por({ indo: true, anuncios: tem?.anuncios });
  return (pedidos[k] = fetch('api/anuncios?' + k).then(r => (r.status === 429 ? { erro: 'limite', ate: Date.now() + 60e3 } : r.json())).catch(() => ({ erro: 'servidor' })).then(j => { por(j); if (j.erro === 'chave') set({ recusada: get().chave, chave: false }); return j; }));
}

/* Fatias de float: cada consulta cobre uma faixa estreita, então o preço muda ao longo do mesmo desgaste. */
const CORTES = [0, 0.01, 0.02, 0.04, 0.07, 0.09, 0.11, 0.15, 0.18, 0.21, 0.27, 0.38, 0.42, 0.45, 0.5, 0.6, 0.8, 1];
const DESG = [0, 0.07, 0.15, 0.38, 0.45, 1];
const entre = (cortes, s, f) => { let i = cortes.findIndex((c, k) => f < cortes[k + 1]); if (i < 0) i = cortes.length - 2; return [Math.max(cortes[i], s.mn), Math.min(cortes[i + 1], s.mx)]; };
export const kSeed = (s, seed) => `d=${s.d}&pi=${s.pi}&seed=${seed}`;
const kFaixa = (s, [a, b]) => `d=${s.d}&pi=${s.pi}&min=${a}&max=${b}`;
export const kFloat = (s, f) => kFaixa(s, entre(CORTES, s, f));
export const kDesgaste = (s, f) => kFaixa(s, entre(DESG, s, f));

const mediana = l => { if (!l.length) return null; const o = [...l].sort((a, b) => a - b), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
const fatorDe = a => (a.fator > 0 ? a.fator : a.previsto > 0 && a.base > 0 ? a.previsto / a.base : 1);
const temBase = a => a.base > 0;

/** Preço de um seed comum neste float: preço de referência do CSFloat para o desgaste vezes o ajuste do float. */
export function precoComum(anuncios, f) {
  const l = (anuncios ?? []).filter(temBase);
  if (!l.length) return null;
  const p = l.map(a => [a.float, fatorDe(a)]).sort((a, b) => a[0] - b[0]);
  let i = p.findIndex(x => x[0] >= f), fator;
  if (i === 0) fator = p[0][1]; else if (i < 0) fator = p[p.length - 1][1];
  else { const [x0, y0] = p[i - 1], [x1, y1] = p[i]; fator = x1 > x0 ? y0 + ((f - x0) / (x1 - x0)) * (y1 - y0) : y1; }
  const base = mediana(l.map(a => a.base));
  return { valor: base * fator, base, fator, qtd: Math.max(0, ...l.map(a => a.qtd ?? 0)) };
}
/** Quantas vezes o preço comum estão pedindo por este seed. Ignora anúncio com adesivo caro, se houver outro. */
export function premioDe(anuncios) {
  const l = (anuncios ?? []).filter(temBase), limpos = l.filter(a => a.adesivos < a.preco * 0.1), u = limpos.length ? limpos : l;
  if (!u.length) return null;
  const r = u.map(a => ({ a, x: a.preco / (a.base * fatorDe(a)) })).sort((p, q) => p.x - q.x)[0];
  return { vezes: r.x, anuncio: r.a, comAdesivo: !limpos.length };
}

/** Seeds parecidos com este: da mesma faixa da lista ou com fade parecido. */
export function parentes(s, seed, n = 6) {
  const t = faixaDe(guiaDe(s), seed);
  if (t) return { nome: t.name, seeds: t.seeds.filter(x => x !== seed).slice(0, n) };
  const ft = temFade(s) && tabelaFade(s);
  if (ft && ft[seed] >= 95) return { nome: 'fade parecido', seeds: ft.map((v, i) => [Math.abs(v - ft[seed]), i]).filter(x => x[1] !== seed).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]) };
  return null;
}

const vazio = {}, MINIMO = 3; // com menos de 3 seeds parecidos à venda, um anúncio fora da curva mandaria no preço
export function usePreco(s, seed, flt) {
  const { ligado, chave, c } = usePrecos(), [alvo, setAlvo] = useState(null);
  const kf = kFloat(s, flt), kd = kDesgaste(s, flt), ks = kSeed(s, seed), ativo = ligado && chave;
  useEffect(() => { // espera a régua parar antes de consultar
    if (!ativo) return;
    const t = setTimeout(() => setAlvo({ kf, kd, ks }), 600);
    return () => clearTimeout(t);
  }, [ativo, kf, kd, ks]);
  useEffect(() => {
    if (!alvo || !ativo) return;
    let v = true;
    buscar(alvo.kf).then(j => { if (v && j.anuncios && !j.anuncios.some(temBase) && alvo.kd !== alvo.kf) buscar(alvo.kd); }); // fatia vazia: usa o desgaste inteiro
    buscar(alvo.ks);
    return () => { v = false; };
  }, [alvo, ativo]);
  const ate = (alvo && (c[alvo.kf]?.ate || c[alvo.ks]?.ate)) || 0;
  useEffect(() => { // acabou a pausa: tenta de novo, cada visitante num momento
    if (!ate) return;
    const t = setTimeout(() => setAlvo(a => a && { ...a }), Math.max(1000, ate - Date.now()) + Math.random() * 4000);
    return () => clearTimeout(t);
  }, [ate]);
  return useMemo(() => {
    const f = c[kf] ?? vazio, d = c[kd] ?? vazio, x = c[ks] ?? vazio, fam = parentes(s, seed);
    const comum = precoComum(f.anuncios, flt) ?? precoComum(d.anuncios, flt), premio = premioDe(x.anuncios);
    const grupo = fam ? fam.seeds.map(i => premioDe(c[kSeed(s, i)]?.anuncios)?.vezes).filter(Boolean) : [], vistos = fam ? fam.seeds.filter(i => c[kSeed(s, i)]?.anuncios).length : 0;
    const erro = f.erro || x.erro || d.erro, ate = f.ate || x.ate || d.ate;
    const carregando = !erro && (!f.anuncios || f.indo || !x.anuncios || x.indo || (!comum && d.indo));
    let r;
    if (!comum) r = { tipo: carregando ? 'indo' : 'nada' };
    else if (!fam) r = { tipo: 'comum', valor: comum.valor };
    else if (premio) r = { tipo: 'pedido', valor: comum.valor * Math.max(1, premio.vezes), vezes: Math.max(1, premio.vezes) };
    else if (grupo.length >= MINIMO) { const m = v => comum.valor * Math.max(1, v); r = { tipo: 'grupo', valor: m(mediana(grupo)), de: m(Math.min(...grupo)), ate: m(Math.max(...grupo)), n: grupo.length }; }
    else r = { tipo: x.anuncios ? 'piso' : 'indo', valor: comum.valor, tentou: vistos === fam.seeds.length, achou: grupo.length };
    return { ...r, comum, premio, fam, carregando, erro, pausa: ate, noSeed: x.anuncios ?? [], noFloat: (f.anuncios?.length ? f : d).anuncios ?? [], em: f.em };
  }, [c, kf, kd, ks, s, seed, flt]);
}
export const estimarPeloGrupo = async (s, fam) => { for (const i of fam.seeds) { const j = await buscar(kSeed(s, i)); if (j.erro) return j.erro; } return null; };

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }), centavos = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dol = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }), dolC = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const emDolar = c => 'US$ ' + (c < 10000 ? dolC : dol).format(c / 100);
export const emReal = (c, d) => (d ? ((c / 100) * d.valor < 100 ? centavos : reais).format((c / 100) * d.valor) : emDolar(c));
