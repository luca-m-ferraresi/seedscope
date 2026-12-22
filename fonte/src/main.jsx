import './estilo.css';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Tooltip } from 'radix-ui';
import { MotionConfig, motion } from 'motion/react';
import { Toaster } from 'sonner';
import { Dices, House, LayoutGrid, Moon, Search, Sun, Trophy } from 'lucide-react';
import { useLoja, iniciar, abrirBusca, abrirSkin, linkCat, mudarSeed, mudarTema } from './loja.js';
import { ST } from './dados.js';
import { seMove } from './motor.js';
import { Dica } from './partes/basicos.jsx';
import Busca from './partes/Busca.jsx';
import { carregarPrecos, usePrecos } from './precos.js';
import Inicio from './telas/Inicio.jsx';
import Skin from './telas/Skin.jsx';
import Catalogo from './telas/Catalogo.jsx';
import Guia from './telas/Guia.jsx';

const sortear = () => { const l = ST.S.filter(seMove); abrirSkin(l[Math.floor(Math.random() * l.length)]); };
const Marca = () => <svg viewBox="0 0 24 20" className="h-6 w-auto" aria-hidden="true"><g fill="currentColor" opacity=".55"><rect x="0" y="10" width="2.2" height="10" /><rect x="4.4" y="7" width="2.2" height="13" /><rect x="17.4" y="7" width="2.2" height="13" /><rect x="21.8" y="10" width="2.2" height="10" /></g><rect x="10.3" width="3.4" height="20" fill="var(--palha)" /></svg>;

function Topo() {
  const { tela, tema } = useLoja();
  const aba = (id, href, t) => <a href={href} aria-current={tela === id ? 'page' : undefined} className="relative hidden h-16 items-center px-3 font-semibold text-suave hover:text-tinta aria-[current=page]:text-tinta md:flex">{t}{tela === id && <motion.span layoutId="aba" className="absolute inset-x-3 bottom-0 h-1 bg-palha" transition={{ type: 'spring', duration: 0.4, bounce: 0.1 }} />}</a>;
  return (
    <header className="sticky top-0 z-30 border-b border-linha bg-fundo">
      <div className="faixa flex h-16 items-center gap-1">
        <a href="#" className="mr-3 flex items-center gap-2.5 text-xl font-bold tracking-tight [font-stretch:116%]"><Marca />Seedscope</a>
        {aba('catalogo', linkCat(''), 'Catálogo')}{aba('guia', '#melhores-patterns', 'Melhores patterns')}
        <button type="button" onClick={() => abrirBusca(true)} className="ml-auto hidden h-11 w-[min(22rem,30vw)] items-center gap-2.5 rounded border border-linha bg-chapa px-3 text-suave hover:border-suave md:flex"><Search size={18} aria-hidden="true" />Buscar<kbd className="ml-auto rounded border border-linha px-1.5 font-sans text-sm">/</kbd></button>
        <div className="ml-auto flex md:ml-1">
          <Dica texto="Skin aleatória"><button type="button" aria-label="Skin aleatória" onClick={sortear} className="grid h-11 w-11 place-items-center rounded hover:bg-chapa2"><Dices size={20} /></button></Dica>
          <Dica texto={tema === 'escuro' ? 'Tema claro' : 'Tema escuro'}><button type="button" aria-label={tema === 'escuro' ? 'Usar tema claro' : 'Usar tema escuro'} onClick={() => mudarTema(tema === 'escuro' ? 'claro' : 'escuro')} className="grid h-11 w-11 place-items-center rounded hover:bg-chapa2">{tema === 'escuro' ? <Sun size={20} /> : <Moon size={20} />}</button></Dica>
        </div>
      </div>
    </header>
  );
}
function Rodape() {
  const precos = usePrecos(e => !!e.precos);
  return (
    <footer className="mt-20 border-t border-linha"><div className="faixa grid gap-x-12 gap-y-4 py-10 pb-28 text-[.95rem] text-suave md:grid-cols-2 md:pb-10">
      <p className="max-w-[60ch]"><strong className="text-tinta">3D real:</strong> visualizador do <a className="ligacao" href="https://inspekt.gg" target="_blank" rel="noopener">Inspekt</a>, que mostra a skin exata em cada seed e float. <strong className="text-tinta">Prévia:</strong> redistribui a pintura da foto com o deslocamento e o giro reais do seed. Mostra para onde o pattern anda, não a imagem exata do jogo.</p>
      <p className="max-w-[60ch]">Dados e imagens vêm de arquivos públicos do jogo e do Steam.{precos && <> Os preços vêm do <a className="ligacao" href="https://skinport.com" target="_blank" rel="noopener">Skinport</a> e, por seed, do <a className="ligacao" href="https://cs2pattern-prices.com" target="_blank" rel="noopener">cs2pattern-prices.com</a>. Servem só de referência.</>} Counter-Strike e as skins pertencem à Valve. Site sem ligação com a Valve nem com esses sites.</p>
    </div></footer>
  );
}
function BarraCelular() {
  const tela = useLoja(e => e.tela), c = 'flex flex-1 flex-col items-center justify-center gap-0.5 text-[.8rem] font-semibold text-suave aria-[current=page]:text-tinta';
  const aba = (id, href, Icone, t) => <a href={href} aria-current={tela === id ? 'page' : undefined} className={c}><Icone size={21} aria-hidden="true" />{t}</a>;
  return <nav aria-label="Menu" className="fixed inset-x-0 bottom-0 z-30 flex h-[calc(3.75rem+env(safe-area-inset-bottom))] border-t border-linha bg-chapa pb-[env(safe-area-inset-bottom)] md:hidden">{aba('inicio', '#', House, 'Início')}{aba('catalogo', linkCat(''), LayoutGrid, 'Catálogo')}{aba('guia', '#melhores-patterns', Trophy, 'Patterns')}<button type="button" onClick={() => abrirBusca(true)} className={c}><Search size={21} aria-hidden="true" />Buscar</button></nav>;
}

function Site() {
  const { pronto, falhou, tela, skin, tema } = useLoja(), [abriuSkin, setAbriu] = useState(false);
  useEffect(() => { if (skin) setAbriu(true); }, [skin]);
  useEffect(() => {
    const f = e => {
      if (e.target.closest?.('input,textarea,select,[role=slider],[role=dialog],[role=radiogroup],[role=group],[role=listbox]') || e.ctrlKey && e.key !== 'k' || e.metaKey && e.key !== 'k' || e.altKey) return;
      if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key === 'k')) { e.preventDefault(); abrirBusca(true); }
      const l = useLoja.getState();
      if (l.tela === 'skin' && !l.busca && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) mudarSeed(l.seed + (e.key === 'ArrowRight' ? 1 : -1));
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, []);
  if (falhou) return <div className="faixa grid min-h-dvh place-content-center text-center"><p className="text-lg font-semibold">Não consegui carregar as skins.</p><button type="button" onClick={iniciar} className="botao botao-forte mx-auto mt-4">Tentar de novo</button></div>;
  if (!pronto) return <div className="grid min-h-dvh place-content-center"><motion.div className="text-suave" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>Carregando as skins…</motion.div></div>;
  return (
    <MotionConfig reducedMotion="user"><Tooltip.Provider delayDuration={300}>
      <Topo />
      <main>
        {/* A tela da skin fica montada, para o 3D não recarregar a cada ida ao catálogo. */}
        {(abriuSkin || tela === 'skin') && <div hidden={tela !== 'skin'}><Skin /></div>}
        {tela === 'inicio' && <Inicio />}{tela === 'catalogo' && <Catalogo />}{tela === 'guia' && <Guia />}
      </main>
      <Rodape /><BarraCelular /><Busca />
      <Toaster theme={tema === 'escuro' ? 'dark' : 'light'} position="bottom-right" mobileOffset={{ bottom: 76 }} toastOptions={{ style: { background: 'var(--chapa)', color: 'var(--tinta)', border: '1px solid var(--linha)', fontFamily: 'inherit', fontSize: '1rem' } }} />
    </Tooltip.Provider></MotionConfig>
  );
}
createRoot(document.getElementById('site')).render(<Site />);
iniciar();
carregarPrecos();
