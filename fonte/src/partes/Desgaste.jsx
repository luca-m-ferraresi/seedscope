import { useEffect, useState } from 'react';
import { Slider } from 'radix-ui';
import { DESGASTES, desgasteDe } from '../motor.js';
import { mudarFloat } from '../loja.js';

const TOM = ['86%', '66%', '46%', '30%', '18%'];
export default function Desgaste({ s, flt }) {
  const w = desgasteDe(flt), [txt, setTxt] = useState(null), vao = s.mx - s.mn;
  useEffect(() => setTxt(null), [flt, s]);
  const partes = DESGASTES.map((d, i) => ({ ...d, i, a: Math.max(d.de, s.mn), b: Math.min(d.ate, s.mx) })).filter(d => d.b > d.a);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-lg font-bold">Float</h2>
        <p className="mr-auto text-suave">{w.pt} ({w.sigla})</p>
        <input type="number" inputMode="decimal" min={s.mn} max={s.mx} step="0.001" aria-label="Valor do float" value={txt ?? flt} onChange={e => setTxt(e.target.value)} onBlur={() => { if (txt != null) mudarFloat(txt); setTxt(null); }} onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()}
          className="num h-11 w-28 rounded border border-linha bg-fundo px-3 text-right text-base font-semibold" />
      </div>
      <Slider.Root min={s.mn} max={s.mx} step={vao < 0.2 ? 0.0001 : 0.001} value={[flt]} onValueChange={([v]) => mudarFloat(v)} className="relative mt-2 flex h-11 touch-none items-center">
        <Slider.Track className="relative flex h-6 w-full gap-[2px] overflow-hidden rounded-sm">
          {partes.map(d => <span key={d.sigla} title={d.pt} style={{ flexGrow: ((d.b - d.a) / vao) * 100, flexBasis: 0, background: `color-mix(in oklab, var(--tinta) ${TOM[d.i]}, var(--chapa2))` }} />)}
        </Slider.Track>
        <Slider.Thumb aria-label="Float" className="block h-10 w-3 rounded-[3px] border-2 border-chapa bg-palha shadow" />
      </Slider.Root>
      <div className="flex gap-[2px] text-xs text-suave sm:text-sm">
        {partes.map(d => <button type="button" key={d.sigla} title={d.pt} onClick={() => mudarFloat(d.a + (d.b - d.a) * 0.3)} style={{ flexGrow: ((d.b - d.a) / vao) * 100, flexBasis: 0 }} className={'min-w-0 overflow-hidden text-left leading-6 hover:text-tinta ' + (d.sigla === w.sigla ? 'font-bold text-tinta' : '')}>{(d.b - d.a) / vao > 0.06 ? d.sigla : ''}</button>)}
      </div>
    </div>
  );
}
