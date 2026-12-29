import { useState } from 'react'
import { agendaDatas, agendaFixa, agora, curta, SEMANA } from '../dados'

const maius = (s: string) => s[0].toUpperCase() + s.slice(1)
const ORDEM = [1, 2, 3, 4, 5, 6, 0]
export function Agenda() {
  const [d, setD] = useState(agora.getDay())
  const fixos = agendaFixa.filter(a => a.dias.includes(d)), datas = agendaDatas.filter(a => a.quando >= agora)
  return <section id="agenda">
    <h2>De graça</h2>
    <div className="ag-dias" role="group" aria-label="Dia da semana">{ORDEM.map(n => <button key={n} aria-pressed={n === d} onClick={() => setD(n)}>{SEMANA[n].slice(0, 3)}</button>)}</div>
    <div className="ag-grade">
      <ul aria-live="polite">{fixos.map(a => <li key={a.nome}><h3>{a.nome}</h3><p><b>{maius(a.horario)}</b></p><p>{a.onde}</p><p>{a.nota}</p><a href={a.fonte} target="_blank" rel="noopener">Conferir na fonte</a></li>)}</ul>
      {datas.length > 0 && <div><h3>Com data marcada</h3><ol>{datas.map((a, k) => <li key={k}><time>{curta(a.quando)}</time><p><b>{a.nome}</b><br />{maius(a.horario)}. {a.onde}.{a.nota && ` ${a.nota}.`} <a href={a.fonte} target="_blank" rel="noopener">Fonte</a></p></li>)}</ol></div>}
    </div>
  </section>
}
