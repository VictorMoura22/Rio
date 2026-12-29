import { AnimatePresence, motion } from 'motion/react'
import { curta, foto, grupos, passeios, type Passeio } from '../dados'
import { useGuardado } from '../guardado'

const porId = new Map(passeios.map(p => [p.id, p]))
interface FichaProps { p: Passeio; feito: boolean; marcar: () => void }

const Ficha = ({ p, feito, marcar }: FichaProps) => <div className="ficha">
  <dl>
    <div><dt>Quanto</dt><dd><b>{p.preco}</b>{p.precoNota}</dd></div>
    <div><dt>Quando</dt><dd><b>{p.hora}</b>{p.horaNota}</dd></div>
    <div><dt>Como ir</dt><dd><b>{p.ida}</b>{p.idaNota}</dd></div>
  </dl>
  <div className="ficha-pe">
    <p className="dica">{p.dica}</p>
    <div className="plano">{p.datas.length ? <>No plano: {p.datas.map(d => <span key={+d.data}>{d.semana.slice(0, 3)} {curta(d.data)}</span>)}</> : 'Ainda sem data no plano.'}
      <button className="feito" aria-pressed={feito} onClick={marcar}>{feito ? 'Já fui ✓' : 'Marcar como feito'}</button>
      {p.lat !== undefined && <a href={`https://www.google.com/maps/search/?api=1&query=${p.lat}%2C${p.lon}`} target="_blank" rel="noopener">Abrir no Maps</a>}
      {p.fonte && <a href={p.fonte} target="_blank" rel="noopener">Conferir na fonte</a>}</div>
  </div>
</div>

export function Passeios({ id, setId }: { id: string; setId: (id: string) => void }) {
  const [feitos, setFeitos] = useGuardado<string[]>('feitos', [])
  const grupo = grupos.find(g => g.ids.includes(id))!, p = porId.get(id)!
  const props = (q: Passeio) => ({ p: q, feito: feitos.includes(q.id), marcar: () => setFeitos(feitos.includes(q.id) ? feitos.filter(x => x !== q.id) : [...feitos, q.id]) })
  return <section id="passeios">
    <div className="passeios-topo"><h2>Passeios</h2>
      <div className="fichas-abas" role="group" aria-label="Tipo de passeio">{grupos.map(g => <button key={g.nome} aria-pressed={g === grupo} onClick={() => setId(g.ids[g === grupo ? g.ids.indexOf(id) : 0])}>{g.nome}</button>)}</div>
      <p>{feitos.length} de {passeios.length} feitos</p></div>
    <ul className="tiras" key={grupo.nome}>{grupo.ids.map(k => porId.get(k)!).map(q => <li key={q.id} className={q.id === id ? 'on' : ''}>
      <button aria-expanded={q.id === id} onClick={() => setId(q.id)}><img src={foto(q.foto)} alt="" loading="lazy" /><span>{q.nome}</span></button>
      <div className="dobra" inert={q.id !== id}><div><Ficha {...props(q)} /></div></div>
    </li>)}</ul>
    <div className="ficha-larga"><AnimatePresence mode="wait" initial={false}>
      <motion.div key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}><Ficha {...props(p)} /></motion.div>
    </AnimatePresence></div>
  </section>
}
