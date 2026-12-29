import { AnimatePresence, motion } from 'motion/react'
import { foto, passeios, type Passeio } from '../dados'

const Ficha = ({ p }: { p: Passeio }) => <div className="ficha">
  <dl>
    <div><dt>Quanto</dt><dd><b>{p.preco}</b>{p.precoNota}</dd></div>
    <div><dt>Quando</dt><dd><b>{p.hora}</b>{p.horaNota}</dd></div>
    <div><dt>Como ir</dt><dd><b>{p.ida}</b>{p.idaNota}</dd></div>
  </dl>
  <div className="ficha-pe">
    <p className="dica">{p.dica}</p>
    <p className="plano">{p.datas.length ? <>No plano: {p.datas.map(d => <span key={+d.data}>{d.semana.slice(0, 3)} {d.n}/{d.mes + 1}</span>)}</> : 'Ainda sem data no plano.'}
      {p.fonte && <a href={p.fonte} target="_blank" rel="noopener">Conferir na fonte</a>}</p>
  </div>
</div>

export function Passeios({ i, setI }: { i: number; setI: (i: number) => void }) {
  const p = passeios[i]
  return <section id="passeios">
    <h2>Passeios</h2>
    <ul className="tiras">{passeios.map((q, k) => <li key={q.id} className={k === i ? 'on' : ''}>
      <button aria-expanded={k === i} onClick={() => setI(k)}><img src={foto(q.foto)} alt="" loading="lazy" /><span>{q.nome}</span></button>
      <div className="dobra" inert={k !== i}><div><Ficha p={q} /></div></div>
    </li>)}</ul>
    <div className="ficha-larga" aria-live="polite"><AnimatePresence mode="wait" initial={false}>
      <motion.div key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .22 }}><Ficha p={p} /></motion.div>
    </AnimatePresence></div>
  </section>
}
