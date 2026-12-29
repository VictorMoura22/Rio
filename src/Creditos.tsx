import { fotosCreditadas } from './dados'
export function Creditos() {
  return <details className="creditos">
    <summary>Créditos das fotos</summary>
    <p>Fotos provisórias, sob licença <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a>, com cortes e ajustes de cor.</p>
    <ul>{fotosCreditadas.map(c => <li key={c.url}><a href={c.url} target="_blank" rel="noopener">{c.titulo}</a>, {c.autor}</li>)}</ul>
  </details>
}
