// Carrega as skins, monta as categorias e faz a busca.
export const COLUNAS = 8;
export const ST = { S: [], cats: [], cat: {}, linhas: {}, porSlug: new Map() };

const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[★|]/g, ' ').replace(/\s+/g, ' ').trim();
const junto = x => norm(x).replace(/[^a-z0-9]/g, '');
export const nome = s => s.n.replace('★ ', '').replace(' | ', ' ') + (s.ph ? ' ' + s.ph : '');
export const slugDe = s => norm(s.n + (s.ph ? ' ' + s.ph : '')).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const achar = (n, ph) => ST.S.find(s => s.n === n && (!ph || s.ph === ph));

export const TIPOS = [
  ['luvas', 'Luvas', 'Gloves', ['luvas', 'luva', 'gloves', 'glove'], '★ Sport Gloves | Vice'],
  ['facas', 'Facas', 'Knife', ['facas', 'faca', 'knives', 'knife', 'canivete', 'canivetes'], '★ Karambit | Fade'],
  ['rifles', 'Rifles', 'Rifle', ['rifles', 'rifle', 'fuzil', 'fuzis'], 'AK-47 | Fire Serpent'],
  ['snipers', 'Snipers', 'Sniper Rifle', ['snipers', 'sniper', 'sniper rifle', 'rifle de precisao'], 'AWP | Dragon Lore'],
  ['pistolas', 'Pistolas', 'Pistol', ['pistolas', 'pistola', 'pistols', 'pistol'], 'Desert Eagle | Blaze'],
  ['smgs', 'SMGs', 'SMG', ['submetralhadoras', 'submetralhadora', 'smgs', 'smg'], 'MP7 | Bloodsport'],
  ['escopetas', 'Escopetas', 'Shotgun', ['escopetas', 'escopeta', 'shotguns', 'shotgun', 'doze'], 'Nova | Hyper Beast'],
  ['metralhadoras', 'Metralhadoras', 'Machine Gun', ['metralhadoras', 'metralhadora', 'machine gun', 'machine guns', 'lmg'], 'Negev | Mjölnir'],
  ['equipamento', 'Equipamento', 'Equipment', ['equipamento', 'equipamentos', 'equipment', 'taser'], 'Zeus x27 | Olympus']
];
const TR = { luvas: 'gloves', luva: 'gloves', facas: 'knife', faca: 'knife', canivete: 'knife', canivetes: 'knife', pistola: 'pistol', pistolas: 'pistol', fuzil: 'rifle', fuzis: 'rifle', escopeta: 'shotgun', escopetas: 'shotgun', metralhadora: 'machine', metralhadoras: 'machine', submetralhadora: 'smg', submetralhadoras: 'smg', deagle: 'desert eagle', borboleta: 'butterfly', baioneta: 'bayonet' };

const palavras = q => norm(q).split(' ').filter(Boolean).flatMap(w => (TR[w] || w).split(' '));
const indice = s => { const t = norm(s).split(' ').filter(Boolean), o = new Set(t); t.forEach(w => w.split(/[^a-z0-9]+/).forEach(x => x && o.add(x))); return [...o]; };
const contem = (s, ws) => ws.every(x => s._w.some(y => y.startsWith(x)));
export const filtrar = (lista, q) => { const w = palavras(q); return w.length ? lista.filter(s => contem(s, w)) : lista; };

export async function carregar() {
  const r = await fetch('skins.json');
  if (!r.ok) throw new Error('skins.json ' + r.status);
  const S = await r.json();
  S.forEach((s, i) => {
    s.i = i; s.slug = slugDe(s); s._w = indice(s.n + ' ' + (s.ph ?? '') + ' ' + s.t);
    ST.porSlug.set(s.slug, s);
    if (s.g != null) ST.linhas[s.g] = Math.max(ST.linhas[s.g] || 0, Math.floor(s.c / COLUNAS) + 1);
  });
  ST.S = S;
  const juntar = f => S.reduce((o, s) => ((o[s[f]] ??= []).push(s), o), {});
  const porT = juntar('t'), porW = juntar('w'), porF = juntar('pn');
  const rep = l => l.reduce((a, b) => (b.r > a.r ? b : a));
  for (const [id, rotulo, t, chaves, capa] of TIPOS) if (porT[t]) ST.cats.push({ id, rotulo, kind: 'tipo', t, chaves, skins: porT[t], capa: S.find(s => s.n === capa) ?? rep(porT[t]) });
  for (const w of Object.keys(porW).sort()) ST.cats.push({ id: 'arma-' + junto(w), rotulo: w, kind: 'arma', t: porW[w][0].t, skins: porW[w], capa: rep(porW[w]) });
  for (const f of Object.keys(porF).filter(f => porF[f].length >= 4).sort()) ST.cats.push({ id: 'acabamento-' + junto(f), rotulo: f, kind: 'acabamento', skins: porF[f], capa: rep(porF[f]) });
  ST.cats.forEach(c => { ST.cat[c.id] = c; c._w = norm(c.rotulo).split(/[\s-]+/); c._c = junto(c.rotulo); });
}

export function buscarCats(q, n) {
  const qc = junto(q), ws = palavras(q);
  if (!qc) return [];
  const o = [];
  for (const c of ST.cats) {
    let p = 0;
    if (c.kind === 'tipo') { const k = c.chaves.map(junto); p = k.includes(qc) ? 100 : qc.length >= 3 && k.some(x => x.startsWith(qc)) ? 80 : 0; }
    else if (qc.length >= 2) { const arma = c.kind === 'arma'; p = c._c === qc ? 90 : c._c.startsWith(qc) ? (arma ? 70 : 60) : qc.length >= 3 && ws.every(x => c._w.some(y => y.startsWith(x))) ? (arma ? 65 : 55) : 0; }
    if (p) o.push([p, c]);
  }
  return o.sort((a, b) => b[0] - a[0] || b[1].skins.length - a[1].skins.length).slice(0, n).map(x => x[1]);
}
/** Busca com seed opcional no fim: "ak case hardened 661" abre a skin já no 661. */
export function buscar(q, n) {
  const lista = filtrar(ST.S, q);
  if (q.trim() && lista.length) return { skins: lista.slice(0, n), seed: null };
  const m = q.trim().match(/^(.*\S)\s+#?(\d{1,4})$/);
  if (m && +m[2] <= 1000) { const l = filtrar(ST.S, m[1]); if (l.length) return { skins: l.slice(0, n), seed: +m[2] }; }
  return { skins: [], seed: null };
}

const folhas = {};
export const carregarFolha = g => (folhas[g] ??= new Promise((ok, erro) => { const im = new Image(); im.onload = () => ok(im); im.onerror = erro; im.src = `sheets/${g}.webp`; }));

/* Fotos oficiais em tamanho grande, no servidor de imagens do Steam */
const PREFIXO = 'https://community.akamai.steamstatic.com/economy/image/';
const fotos = {};
export const carregarFotos = k => (fotos[k] ??= fetch(`img/${k}.json`).then(r => (r.ok ? r.json() : {})).catch(() => ({})));
export const urlFoto = (f, nivel) => { const h = f && (f[nivel] ?? f.m ?? f.l ?? f.h); return h ? PREFIXO + h : null; };
export const urlMini = s => (s.u ? PREFIXO + s.u : null);
