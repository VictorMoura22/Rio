import { cardapio } from '../dados'
export function Cardapio() {
  return <section id="comer">
    <h2>Onde comer</h2>
    <p className="porpessoa">Preço médio por pessoa.</p>
    <div className="cardapio">{cardapio.map(s => <div key={s.titulo}><h3>{s.titulo}</h3><ul>{s.itens.map(c => <li key={c.nome}>
      <p><b>{c.nome}</b><i /><span>{c.ticket || 'sem preço'}</span></p><small>{c.nota}.{c.bairro !== 'Jardim Botânico' && ` ${c.bairro}.`}</small></li>)}</ul></div>)}</div>
  </section>
}
