import { useState } from 'react';
import { Dialog } from 'radix-ui';
import { ExternalLink } from 'lucide-react';
import { usePrecos, usePreco, pedirChave, salvarChave, estimarPeloGrupo, emDolar, emReal } from '../precos.js';
import { desgasteDe, fixa, guiaDe, temFade } from '../motor.js';

const n1 = v => v.toLocaleString('pt-BR', { maximumFractionDigits: v < 10 ? 1 : 0 }), nf = v => v.toFixed(4).replace('.', ',');
const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const buscaSite = (s, x) => `https://csfloat.com/search?def_index=${s.d}&paint_index=${s.pi}&category=1&sort_by=lowest_price${x}`;
const FALHAS = { rede: 'Não consegui falar com o CSFloat. Confira a internet.', servidor: 'Os preços não responderam. Tente de novo daqui a pouco.', csfloat: 'Os preços do CSFloat estão fora do ar. Tente de novo daqui a pouco.' };

/** Preço em destaque, ao lado da skin. */
export function PrecoResumo({ s, seed, flt }) {
  const { ligado, chave, dolar, recusada } = usePrecos(), p = usePreco(s, seed, flt), [ocupado, setOcupado] = useState(false);
  if (!ligado) return null;
  const caixa = 'mt-5 border-t border-linha pt-4';
  if (!chave) return <div className={caixa}><p className="text-suave">{recusada ? 'O CSFloat não aceitou a chave. Crie outra e conecte de novo.' : 'Para ver os preços, conecte a sua chave do CSFloat.'}</p><button type="button" onClick={() => pedirChave(true)} className="botao botao-leve mt-3">Conectar CSFloat</button></div>;
  const w = desgasteDe(flt), R = v => emReal(v, dolar);
  const falha = p.erro === 'limite' ? `Muitas consultas seguidas. Os preços voltam às ${hora(p.pausa)}.` : p.erro && (FALHAS[p.erro] ?? FALHAS.csfloat);
  const texto = {
    comum: `Estimativa para um ${w.sigla} com este float. ${fixa(s) ? 'Nesta skin o seed não muda nada.' : guiaDe(s)?.tiers.length || temFade(s) ? `O seed ${seed} é comum e não muda o preço.` : 'Não conheço lista de seeds mais caros para esta skin.'}`,
    pedido: `Estimativa. Um seed comum sai por ${p.comum && R(p.comum.valor)}, e o ${seed} mais barato à venda pede ${n1(p.vezes ?? 1)} vezes isso.`,
    grupo: p.de && `Estimativa. Nenhum ${seed} à venda. Usei ${p.n} seeds parecidos (${p.fam.nome}): de ${R(p.de)} a ${R(p.ate)}.`,
    piso: `Nenhum ${seed} à venda agora. Este é o preço de um seed comum; o ${seed} deve valer mais.`,
    nada: 'Nenhum anúncio neste float agora, então não dá para estimar.'
  }[p.tipo];
  return (
    <div className={caixa} aria-live="polite" aria-busy={p.carregando}>
      {p.valor ? <p className="num flex flex-wrap items-baseline gap-x-2"><span className="text-3xl font-bold tracking-tight">{p.tipo === 'piso' && <span className="text-lg font-semibold">a partir de </span>}{R(p.valor)}</span>{dolar && <span className="text-suave">{emDolar(p.valor)}</span>}</p>
        : <p className="text-3xl font-bold text-suave">{p.tipo === 'indo' && !falha ? 'Buscando…' : 'Sem preço'}</p>}
      <p className="mt-1.5 text-sm text-suave">{falha || (p.tipo === 'indo' ? 'Consultando o CSFloat.' : texto)}</p>
      {p.tipo === 'piso' && !p.erro && (p.tentou ? <p className="mt-1 text-sm text-suave">{p.achou ? `Só achei ${p.achou} ${p.achou > 1 ? 'parecidos' : 'parecido'} (${p.fam.nome}) à venda, pouco para estimar.` : `Também não há parecidos (${p.fam.nome}) à venda para comparar.`}</p>
        : <button type="button" disabled={ocupado} onClick={async () => { setOcupado(true); await estimarPeloGrupo(s, p.fam); setOcupado(false); }} className="botao botao-leve mt-3 !min-h-10 text-[.95rem]">{ocupado ? 'Comparando…' : 'Estimar por seeds parecidos'}</button>)}
    </div>
  );
}

function Lista({ titulo, itens, vazio, link, s, dolar, mostra }) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3 className="text-lg font-bold">{titulo}</h3><a className="ligacao text-[.95rem]" href={link} target="_blank" rel="noopener">Ver no CSFloat</a></div>
      {itens.length ? <ul className="num mt-2 divide-y divide-linha border-y border-linha">{itens.slice(0, 5).map(a => (
        <li key={a.id}><a href={`https://csfloat.com/item/${a.id}`} target="_blank" rel="noopener" className="flex min-h-12 items-center gap-3 px-1 hover:bg-chapa">
          <span className="w-24 shrink-0 font-semibold">{mostra === 'seed' ? 'Seed ' + a.seed : desgasteDe(a.float).sigla}</span><span className="text-suave">{nf(a.float)}</span>{a.adesivos > a.preco * 0.1 && <span className="truncate text-sm text-suave">com adesivos</span>}
          <span className="ml-auto font-bold">{emReal(a.preco, dolar)}</span><ExternalLink size={15} className="shrink-0 text-suave" aria-hidden="true" /></a></li>))}</ul>
        : <p className="mt-2 text-suave">{vazio}</p>}
    </div>
  );
}

/** Anúncios reais que sustentam o preço. */
export function Anuncios({ s, seed, flt }) {
  const { ligado, chave, dolar } = usePrecos(), p = usePreco(s, seed, flt);
  if (!ligado || !chave) return null;
  const w = desgasteDe(flt), fl = p.noFloat, lo = fl.length ? Math.min(...fl.map(a => a.float)) : flt, hi = fl.length ? Math.max(...fl.map(a => a.float)) : flt;
  return (
    <section className="faixa pt-12">
      <h2 className="titulo text-2xl">À venda agora no CSFloat</h2>
      <div className="mt-5 grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <Lista s={s} dolar={dolar} titulo={`Seed ${seed}, qualquer float`} itens={p.noSeed} vazio={p.carregando ? 'Buscando…' : `Nenhum ${seed} à venda agora.`} link={buscaSite(s, `&paint_seed=${seed}`)} />
        <Lista s={s} dolar={dolar} mostra="seed" titulo={fl.length ? `Float perto de ${String(flt).replace('.', ',')}, qualquer seed` : `${w.pt}, qualquer seed`} itens={fl} vazio={p.carregando ? 'Buscando…' : 'Nenhum anúncio neste float agora.'} link={buscaSite(s, `&min_float=${+lo.toFixed(4)}&max_float=${+Math.min(1, hi + 0.0001).toFixed(4)}`)} />
      </div>
      <p className="mt-4 max-w-[80ch] text-sm text-suave">São preços pedidos por quem vende, não vendas fechadas, e só de versões normais, sem StatTrak nem Souvenir.{dolar && ` Conversão pelo dólar do Banco Central de ${dolar.data}: R$ ${dolar.valor.toFixed(2).replace('.', ',')}.`}{p.em && ` Consulta das ${hora(p.em)}.`}</p>
    </section>
  );
}

export function JanelaChave() {
  const aberta = usePrecos(e => e.pedirChave), [t, setT] = useState(''), [erro, setErro] = useState(''), [indo, setIndo] = useState(false);
  const enviar = async e => {
    e.preventDefault(); setIndo(true);
    const r = await salvarChave(t.trim()); setIndo(false);
    if (r) setErro(r === 'formato' ? 'Isso não parece uma chave do CSFloat. Copie a chave inteira, sem espaços.' : 'Não consegui salvar. Confira se o iniciar.bat ainda está aberto.'); else { setT(''); setErro(''); }
  };
  return (
    <Dialog.Root open={aberta} onOpenChange={v => { pedirChave(v); setT(''); setErro(''); }}><Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-black/55" />
      <Dialog.Content className="fixed inset-x-4 top-[12vh] z-50 mx-auto max-w-lg rounded-lg bg-chapa p-6 shadow-2xl">
        <Dialog.Title className="titulo text-2xl">Conectar o CSFloat</Dialog.Title>
        <Dialog.Description className="mt-2 text-suave">Entre em <a className="ligacao" href="https://csfloat.com/profile" target="_blank" rel="noopener">csfloat.com/profile</a>, abra a aba Developer, crie uma chave e cole aqui.</Dialog.Description>
        <form onSubmit={enviar} className="mt-5">
          <label className="font-semibold" htmlFor="chave">Chave do CSFloat</label>
          <input id="chave" type="password" autoComplete="off" spellCheck="false" value={t} onChange={e => { setT(e.target.value); setErro(''); }} aria-describedby="sobre-chave" aria-invalid={!!erro} className="mt-1.5 h-12 w-full rounded border border-linha bg-fundo px-3 text-base" />
          {erro && <p role="alert" className="mt-2 font-medium">{erro}</p>}
          <p id="sobre-chave" className="mt-3 text-sm text-suave">Ela fica só no seu computador, no arquivo chave-csfloat.txt, que não vai para o GitHub. Não mande essa chave para ninguém: ela também dá acesso à sua conta de vendas.</p>
          <div className="mt-5 flex justify-end gap-2"><Dialog.Close className="botao botao-leve" type="button">Cancelar</Dialog.Close><button type="submit" disabled={!t.trim() || indo} className="botao botao-forte disabled:opacity-50">{indo ? 'Salvando…' : 'Salvar chave'}</button></div>
        </form>
      </Dialog.Content>
    </Dialog.Portal></Dialog.Root>
  );
}
