import { dicas } from '../dados'
export const Dicas = () => <section id="dicas"><h2>Bom saber</h2><div>{dicas.map(d => <article key={d.titulo}><h3>{d.titulo}</h3>{d.textos.map(t => <p key={t}>{t}</p>)}</article>)}</div></section>
