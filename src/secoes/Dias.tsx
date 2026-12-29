import { useRef } from 'react'
import { dias, MESES, nomeTipo } from '../dados'

const saltos: [string, number][] = [['Chegada', 0], ['Aulas', dias.findIndex(d => d.tipo === 'aula')], ['Carnaval', dias.findIndex(d => d.tipo === 'carnaval')], ['Volta', dias.length - 1]]

export function Dias({ abrir, verSemana }: { abrir: (id: string) => void; verSemana: (d: Date) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const jeito = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' as const : 'smooth' as const
  const anda = (s: number) => ref.current!.scrollBy({ left: s * ref.current!.clientWidth * .8, behavior: jeito() })
  const vai = (k: number) => { const r = ref.current!, a = r.children[k] as HTMLElement, b = r.children[0] as HTMLElement; r.scrollTo({ left: a.offsetLeft - b.offsetLeft, behavior: jeito() }) }
  return <section id="dias">
    <h2>58 dias</h2>
    <div className="saltos">{saltos.map(([n, k]) => <button key={n} onClick={() => vai(k)}>{n}</button>)}
      <span><button onClick={() => anda(-1)} aria-label="Dias anteriores">‹</button><button onClick={() => anda(1)} aria-label="Próximos dias">›</button></span></div>
    <div className="rolo" ref={ref} tabIndex={0} role="group" aria-label="Dias da viagem">{dias.map((d, i) => <article key={i} className={d.tipo}>
      <p>{d.semana}</p><button className="num" onClick={() => verSemana(d.data)} aria-label={`Ver a semana de ${d.n} de ${MESES[d.mes]}`}><b>{d.n}</b></button><p>{MESES[d.mes]}</p>
      <p className="ev">{d.eventos[0] ?? (d.programa.length ? '' : nomeTipo[d.tipo])}</p>
      {d.tipo === 'carnaval' && dias[i - 1].tipo !== 'carnaval' && <p className="ev">{d.programa[0].nota}.</p>}
      {d.programa.filter(p => p.id !== 'carnaval').map((p, k) => <button key={k} className="pr" onClick={() => abrir(p.id)}>{p.nome}</button>)}
    </article>)}</div>
  </section>
}
