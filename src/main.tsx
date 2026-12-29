import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { useEffect, useState } from 'react'
import './fontes.css'
import './site.css'
import { Creditos } from './Creditos'
import { passeios } from './dados'
import { Dia } from './secoes/Dia'
import { Passeios } from './secoes/Passeios'
import { Dias } from './secoes/Dias'
import { Curva } from './secoes/Curva'
import { Cardapio } from './secoes/Cardapio'

const secoes = [['dia', 'Um dia'], ['passeios', 'Passeios'], ['dias', '58 dias'], ['curva', 'A curva'], ['comer', 'Comer']]

function App() {
  const [atual, setAtual] = useState('dia')
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setAtual(e.target.id)), { rootMargin: '-50% 0px -50% 0px' })
    secoes.forEach(([id]) => io.observe(document.getElementById(id)!))
    return () => io.disconnect()
  }, [])
  const [passeio, setPasseio] = useState(3)
  const abrir = (id: string) => {
    setPasseio(passeios.findIndex(p => p.id === id))
    document.getElementById('passeios')!.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })
  }
  return <MotionConfig reducedMotion="user">
    <main><Dia /><Passeios i={passeio} setI={setPasseio} /><Dias abrir={abrir} /><Curva /><Cardapio /></main>
    <footer><Creditos /></footer>
    <nav aria-label="Seções">{secoes.map(([id, nome]) => <a key={id} href={'#' + id} aria-current={id === atual || undefined}>{nome}</a>)}</nav>
  </MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App />)
