import { Tooltip } from 'radix-ui';
import { COLUNAS, ST, nome, urlMini } from '../dados.js';
import { linkSkin } from '../loja.js';
import { usePrecos, extremos, reais } from '../precos.js';

export function estiloMini(s) {
  const u = urlMini(s);
  if (u) return { backgroundImage: `url(${u})`, backgroundSize: 'contain', backgroundPosition: 'center' };
  if (s.g == null) return {};
  const linhas = ST.linhas[s.g] || 1;
  return {
    backgroundImage: `url(sheets/${s.g}.webp)`, backgroundSize: COLUNAS * 100 + '% auto',
    backgroundPosition: `${((s.c % COLUNAS) / (COLUNAS - 1)) * 100}% ${linhas > 1 ? (Math.floor(s.c / COLUNAS) / (linhas - 1)) * 100 : 0}%`
  };
}
export const Arte = ({ s, className = '' }) => <div className={'arte ' + className} style={estiloMini(s)} aria-hidden="true" />;

export function Item({ s, comArma = true, atual }) {
  const x = usePrecos(e => e.precos), v = x && extremos(x, s);
  return (
    <a href={linkSkin(s)} aria-current={atual || undefined} className="item group block min-w-0" title={nome(s)}>
      <span className={'celula ' + (atual ? 'outline-2 outline-offset-2 outline-palha' : '')} style={{ '--rc': s.rc }}><Arte s={s} /></span>
      <span className="mt-2 block truncate font-semibold leading-tight">{s.pn}{s.ph ? ' ' + s.ph : ''}</span>
      {comArma && <span className="block truncate text-sm text-suave">{s.w}</span>}
      {v && <span className="num mt-0.5 block truncate text-sm">{v[1] > v[0] ? `${reais(v[0])} a ${reais(v[1])}` : reais(v[0])}</span>}
    </a>
  );
}

export function Dica({ texto, children }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal><Tooltip.Content sideOffset={6} className="z-50 rounded bg-tinta px-2.5 py-1.5 text-sm text-fundo">{texto}</Tooltip.Content></Tooltip.Portal>
    </Tooltip.Root>
  );
}

/** Cor de faixa que continua visível no fundo atual (preto no escuro, branco no claro). */
export function corVisivel(c, tema) {
  if (!c?.startsWith('#')) return c;
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (tema === 'escuro' && l < 0.3) return `color-mix(in srgb, ${c} ${l < 0.12 ? 35 : 70}%, white)`;
  if (tema === 'claro' && l > 0.72) return `color-mix(in srgb, ${c} 72%, black)`;
  return c;
}
