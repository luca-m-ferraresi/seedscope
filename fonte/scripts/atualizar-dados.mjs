// Atualiza ../skins.json e ../img/ com os dados públicos do CS2 (github.com/ByMykel/CSGO-API, MIT).
// Rode "npm run dados" quando sair caixa ou coleção nova. As faixas de pattern (rng) e as posições
// nas folhas de miniaturas (g, c) que já estão no skins.json são mantidas.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';

const API = 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/';
const RAIZ = new URL('../../', import.meta.url);
const NIVEL = { 'Consumer Grade': 1, 'Industrial Grade': 2, 'Mil-Spec Grade': 3, Restricted: 4, Classified: 5, Covert: 6, Extraordinary: 6, Contraband: 7 };
const TIPO = { Knives: 'Knife', Gloves: 'Gloves', Rifles: 'Rifle', Pistols: 'Pistol', SMGs: 'SMG', Shotguns: 'Shotgun', 'Sniper Rifles': 'Sniper Rifle', 'Machine Guns': 'Machine Gun', Equipment: 'Equipment' };
const PREFIXO = 'https://community.akamai.steamstatic.com/economy/image/';
const baixar = async f => { const r = await fetch(API + f); if (!r.ok) throw new Error(f + ': ' + r.status); return r.json(); };

const local = process.argv[2]; // opcional: pasta com os dois arquivos já baixados
const ler = f => (local ? readFile(local + '/' + f, 'utf8').then(JSON.parse) : baixar(f));
const [api, porDesgaste] = await Promise.all([ler('skins.json'), ler('skins_not_grouped.json')]);
const antigas = JSON.parse(await readFile(new URL('skins.json', RAIZ), 'utf8'));
const chave = (d, pi) => d + ':' + pi;
const antes = new Map(antigas.map(s => [chave(s.d, s.pi), s]));
const porArma = new Map(antigas.map(s => [s.d, s]));

const itens = new Map();
for (const x of api) {
  if (!x.paint_index) continue; // faca sem pintura
  const d = x.weapon.weapon_id, pi = +x.paint_index, a = antes.get(chave(d, pi)), arma = porArma.get(d);
  const s = {
    n: x.name, w: x.weapon.name, k: x.weapon.id, t: arma?.t ?? TIPO[x.category.name] ?? x.category.name,
    r: NIVEL[x.rarity.name] ?? 1, rn: x.rarity.name, rc: x.rarity.color, mn: +(x.min_float ?? 0).toFixed(4), mx: +(x.max_float ?? 1).toFixed(4),
    pi, d, ph: a?.ph ?? x.phase ?? null, pn: x.pattern.name, g: a?.g ?? null, c: a?.c ?? null, rng: a?.rng ?? null, kn: arma?.kn ?? (x.name.startsWith('★') ? 1 : 0)
  };
  // Algumas facas têm dois códigos de pintura com o mesmo nome (ex.: Case Hardened 44 e 1482). O jogo
  // trata os dois como a mesma skin, então fica só o original.
  const nome = s.n + '|' + (s.ph ?? '');
  const ja = itens.get(nome);
  if (!ja || pi < ja.pi) itens.set(nome, s);
}
const ordem = new Map(antigas.map((s, i) => [chave(s.d, s.pi), i]));
const pos = s => ordem.get(chave(s.d, s.pi)) ?? (Math.max(...antigas.filter(a => a.d === s.d).map(a => ordem.get(chave(a.d, a.pi))), -1) + 0.5);
const skins = [...itens.values()].sort((a, b) => pos(a) - pos(b));

// Fotos oficiais do Steam: uma para pouco uso, uma para uso médio e uma para muito uso.
const fotos = {}, faixa = ['l', 'l', 'm', 'm', 'h'];
const querida = new Set(skins.map(s => chave(s.d, s.pi)));
for (const x of porDesgaste) {
  if (!x.paint_index || !x.wear || !x.image?.startsWith(PREFIXO)) continue;
  if (!querida.has(chave(x.weapon.weapon_id, +x.paint_index))) continue;
  const f = ((fotos[x.weapon.id] ??= {})[+x.paint_index] ??= {});
  f[faixa[+x.wear.id.at(-1)]] ??= x.image.slice(PREFIXO.length);
}
for (const s of skins) if (s.g == null) s.u = Object.values(fotos[s.k]?.[s.pi] ?? {})[0] ?? null;

await writeFile(new URL('skins.json', RAIZ), JSON.stringify(skins));
await writeFile(new URL('servidor/catalogo.mjs', RAIZ), '// Gerado por fonte/scripts/atualizar-dados.mjs: arma:pintura -> [float mínimo, float máximo]\nexport const CATALOGO = ' + JSON.stringify(Object.fromEntries(skins.map(s => [chave(s.d, s.pi), [s.mn, s.mx]]))) + ';\n');
await rm(new URL('img/', RAIZ), { recursive: true, force: true });
await mkdir(new URL('img/', RAIZ), { recursive: true });
for (const [k, v] of Object.entries(fotos)) await writeFile(new URL(`img/${k}.json`, RAIZ), JSON.stringify(v));
console.log(`${skins.length} skins (antes ${antigas.length}), ${Object.keys(fotos).length} arquivos de fotos`);
