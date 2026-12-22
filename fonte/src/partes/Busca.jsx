import { useMemo, useState } from 'react';
import { Dialog } from 'radix-ui';
import { Command } from 'cmdk';
import { LayoutGrid, Search } from 'lucide-react';
import { useLoja, abrirBusca, abrirSkin, ir, linkCat } from '../loja.js';
import { ST, achar, buscar, buscarCats, nome } from '../dados.js';
import { Arte } from './basicos.jsx';

const FAMOSAS = [['AK-47 | Case Hardened'], ['★ Karambit | Fade'], ['★ Karambit | Doppler', 'Ruby'], ['★ Butterfly Knife | Gamma Doppler', 'Emerald'], ['★ M9 Bayonet | Doppler', 'Sapphire'], ['★ Karambit | Marble Fade'], ['AWP | Dragon Lore'], ['★ Sport Gloves | Vice']];
const linha = 'flex min-h-14 cursor-pointer items-center gap-3 rounded px-2 py-1.5 data-[selected=true]:bg-chapa2';

function Lista() {
  const [q, setQ] = useState('');
  const cats = useMemo(() => buscarCats(q, 4), [q]), { skins, seed } = useMemo(() => buscar(q, 40), [q]);
  const mostra = q.trim() ? skins : FAMOSAS.map(f => achar(...f)).filter(Boolean);
  return (
    <Command shouldFilter={false} label="Buscar skin ou categoria" className="flex max-h-[inherit] flex-col">
      <div className="flex items-center gap-3 border-b border-linha px-4">
        <Search size={20} className="shrink-0 text-suave" aria-hidden="true" />
        <Command.Input autoFocus value={q} onValueChange={setQ} placeholder="AK Case Hardened 661" className="h-15 w-full bg-transparent text-lg outline-none placeholder:text-suave" />
        <Dialog.Close className="shrink-0 rounded px-2 py-1 text-sm text-suave hover:text-tinta">Fechar</Dialog.Close>
      </div>
      <Command.List className="overflow-y-auto overscroll-contain p-2">
        {q.trim() && !cats.length && !mostra.length && <p className="px-2 py-8 text-suave">Nada com “{q}”. Tente o nome em inglês da skin, como “Redline”, ou uma categoria, como “luvas”.</p>}
        {cats.length > 0 && <Command.Group>{cats.map(c => (
          <Command.Item key={c.id} value={'cat ' + c.id} onSelect={() => ir(linkCat(c.id))} className={linha}>
            <span className="grid h-10 w-13 shrink-0 place-items-center rounded-sm bg-bancada text-suave"><LayoutGrid size={18} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1 truncate font-semibold">Ver {c.kind === 'tipo' ? 'todas as ' + c.rotulo.toLowerCase() : 'tudo de ' + c.rotulo}</span>
            <span className="num shrink-0 text-sm text-suave">{c.skins.length} skins</span>
          </Command.Item>))}</Command.Group>}
        {mostra.length > 0 && <Command.Group heading={q.trim() ? undefined : 'Mais procuradas'} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:text-suave">{mostra.map(s => (
          <Command.Item key={s.i} value={'skin ' + s.i} onSelect={() => abrirSkin(s, seed ?? undefined)} className={linha}>
            <span className="celula w-13 shrink-0 [box-shadow:inset_0_-3px_0_var(--rc)]" style={{ '--rc': s.rc }}><Arte s={s} /></span>
            <span className="min-w-0 flex-1 truncate font-semibold">{nome(s)}</span>
            {seed != null && <span className="num shrink-0 text-sm font-semibold">seed {seed}</span>}
          </Command.Item>))}</Command.Group>}
      </Command.List>
    </Command>
  );
}

export default function Busca() {
  const aberta = useLoja(e => e.busca && ST.S.length > 0);
  return (
    <Dialog.Root open={aberta} onOpenChange={abrirBusca}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/55" />
        <Dialog.Content aria-describedby={undefined} className="fixed inset-x-0 top-0 z-50 mx-auto max-h-dvh w-full max-w-2xl overflow-hidden bg-chapa shadow-2xl sm:top-[9vh] sm:max-h-[76vh] sm:rounded-lg">
          <Dialog.Title className="sr-only">Buscar skin ou categoria</Dialog.Title>
          <Lista />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
