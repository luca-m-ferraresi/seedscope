// O palco da skin: 3D real (Inspekt), foto oficial (Steam) ou prévia desenhada do seed.
import { useEffect, useRef, useState } from 'react';
import { ToggleGroup } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { useLoja, mudarModo } from '../loja.js';
import { carregarFotos, urlFoto, nome } from '../dados.js';
import { codigoInspecao, corDependeDoSeed, fotoDe, seMove } from '../motor.js';
import { preparar, desenhar } from '../previa.js';
import { estiloMini } from './basicos.jsx';

export const CHAVE = (window.INSPEKT_KEY || '').trim();
export const tem3d = !!CHAVE && 'gpu' in navigator;
const ERROS = {
  origin_not_allowed: 'O 3D está bloqueado neste endereço. Quem cuida do site precisa cadastrar o endereço na chave do Inspekt.',
  quota_exceeded: 'O limite grátis de 3D deste mês acabou. Ele volta no mês que vem.',
  'no-webgpu': 'O 3D precisa de um navegador com WebGPU, como Chrome ou Edge atualizados.'
};
/** Sem escolha da pessoa: 3D se der. Senão a prévia, ou a foto quando a prévia erraria a cor. */
export const modoDe = (modo, s) => modo ?? (tem3d ? '3d' : seMove(s) && !corDependeDoSeed(s) ? 'previa' : 'foto');

function Tresd({ s, seed, flt, onErro, onPronto }) {
  const caixa = useRef(null), em = useRef(null), agora = useRef();
  const link = 'steam://rungame/730/76561202255233023/+csgo_econ_action_preview ' + codigoInspecao(s, seed, flt);
  agora.current = { link, onErro, onPronto };
  useEffect(() => { // monta uma vez só: cada montagem conta como um carregamento no plano do Inspekt
    let vivo = true;
    import('@inspekt-gg/embed').then(({ mountEmbed }) => {
      if (!vivo) return;
      const e = (em.current = mountEmbed(caixa.current, { key: CHAVE, inspect: agora.current.link, bg: 'rarity', view: 'hero', controls: 'basic', lazy: false, title: 'Skin em 3D' }));
      e.on('loaded', () => agora.current.onPronto());
      e.on('error', x => agora.current.onErro(ERROS[x.code] ?? `O 3D não abriu (${x.code}).`));
      e.on('fallback', x => agora.current.onErro(ERROS[x.code] ?? 'O 3D não conseguiu desenhar esta skin.'));
      e.loader().catch(() => vivo && agora.current.onErro('Não consegui carregar o 3D. Confira a internet e tente de novo.'));
    }).catch(() => vivo && agora.current.onErro('Não consegui carregar o 3D. Confira a internet e tente de novo.'));
    return () => { vivo = false; em.current?.destroy?.(); em.current = null; };
  }, []);
  useEffect(() => { const t = setTimeout(() => { try { em.current?.update({ inspect: link }); } catch { /* o visualizador ainda está abrindo */ } }, 180); return () => clearTimeout(t); }, [link]);
  return <div ref={caixa} className="absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full [&_iframe]:border-0" />;
}

function Foto({ s, flt }) {
  const [u, setU] = useState(null), [ok, setOk] = useState(false), nivel = fotoDe(flt);
  useEffect(() => { let v = true; carregarFotos(s.k).then(f => v && setU(urlFoto(f[s.pi], nivel))); return () => { v = false; }; }, [s, nivel]);
  useEffect(() => setOk(false), [s]);
  return (
    <div className="cabe absolute inset-0">
      <div>
        {!ok && <div className="absolute inset-0 bg-no-repeat" style={estiloMini(s)} />}
        <AnimatePresence initial={false}>
          {u && <motion.img key={u} src={u} alt={`Foto oficial: ${nome(s)}`} draggable={false} onLoad={() => setOk(true)} initial={{ opacity: 0 }} animate={{ opacity: ok ? 1 : 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,.28)]" />}
        </AnimatePresence>
      </div>
    </div>
  );
}
export { Foto };

function Previa({ s, seed, flt }) {
  const r = useRef(null);
  useEffect(() => {
    let v = true;
    const id = requestAnimationFrame(async () => {
      const p = await preparar(s).catch(() => null);
      if (!v || !p || !r.current) return;
      const c = r.current.getContext('2d'); desenhar(p, seed, flt);
      c.clearRect(0, 0, 960, 720); c.imageSmoothingQuality = 'high'; c.drawImage(p.saida, 0, 0, 960, 720);
    });
    return () => { v = false; cancelAnimationFrame(id); };
  }, [s, seed, flt]);
  return <div className="cabe absolute inset-0"><canvas ref={r} width="960" height="720" aria-label={`Prévia aproximada do seed ${seed}`} /></div>;
}

export default function Palco({ s, seed, flt, cor, className = '' }) {
  const escolha = useLoja(e => e.modo), modo = modoDe(escolha, s);
  const [erro, setErro] = useState(''), [abrindo, setAbrindo] = useState(modo === '3d');
  const [montou3d, setMontou] = useState(modo === '3d');
  useEffect(() => { if (modo === '3d' && !montou3d) { setErro(''); setAbrindo(true); setMontou(true); } }, [modo, montou3d]);
  const [demora, setDemora] = useState(false);
  useEffect(() => { setDemora(false); if (!abrindo) return; const t = setTimeout(() => setDemora(true), 15000); return () => clearTimeout(t); }, [abrindo]);
  const falhou = t => { setErro(t); setAbrindo(false); setMontou(false); mudarModo('foto'); };
  const escolher = m => {
    if (!m) return;
    if (m === '3d' && !tem3d) { setErro(CHAVE ? ERROS['no-webgpu'] : 'Falta a chave do Inspekt no arquivo config.js.'); return; }
    setErro(''); mudarModo(m);
  };
  const aviso = erro || (modo === 'previa' && s.g != null && corDependeDoSeed(s) ? 'A prévia erra a cor desta skin. Para ver o seed de verdade, use o 3D real.' : '');
  const legenda = modo === 'foto' ? 'Foto do jogo. Muda com o desgaste, não com o seed.' : modo === 'previa' ? 'Prévia aproximada deste seed e float.' : abrindo ? (demora ? 'O 3D está demorando. Por enquanto, esta é a foto do jogo.' : 'Abrindo a skin em 3D…') : '';
  return (
    <div className={'flex flex-col ' + className}>
      {/* Nada do site fica por cima do 3D: a marca e os controles do Inspekt precisam aparecer. */}
      <div className="palco min-h-0 flex-1" style={{ '--luz': modo === '3d' && !abrindo ? 'transparent' : cor || 'transparent' }}>
        {montou3d && <div className={'absolute inset-0 ' + (modo === '3d' ? '' : 'invisible')}><Tresd s={s} seed={seed} flt={flt} onErro={falhou} onPronto={() => setAbrindo(false)} /></div>}
        {(modo === 'foto' || (modo === '3d' && abrindo)) && <div className="pointer-events-none absolute inset-4"><Foto s={s} flt={flt} /></div>}
        {modo === 'previa' && <div className="pointer-events-none absolute inset-4">{s.g != null ? <Previa s={s} seed={seed} flt={flt} /> : <Foto s={s} flt={flt} />}</div>}
      </div>
      <div className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t border-linha px-5 py-1.5">
        <ToggleGroup.Root type="single" value={modo} onValueChange={escolher} aria-label="Como ver a skin" className="-ml-1 flex">
          {[['3d', '3D real'], ['foto', 'Foto'], ['previa', 'Prévia']].map(([v, t]) => (
            <ToggleGroup.Item key={v} value={v} className="relative min-h-10 rounded px-3.5 text-[.95rem] font-semibold data-[state=off]:hover:bg-chapa2 data-[state=on]:text-fundo">
              {modo === v && <motion.span layoutId="modo" className="absolute inset-0 rounded bg-tinta" transition={{ type: 'spring', duration: 0.35, bounce: 0.12 }} />}
              <span className="relative">{t}</span>
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
        <p role="status" className={'max-w-[62ch] flex-1 basis-60 text-sm leading-snug ' + (aviso ? 'font-medium text-tinta' : 'text-suave')}>{aviso || legenda || 'A skin exata deste seed e float. Arraste para girar.'}</p>
      </div>
    </div>
  );
}
