import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { useState } from 'react'
import './fontes.css'
import './site.css'
import { Creditos } from './Creditos'
import { passeios } from './dados'
import { Dia } from './secoes/Dia'
import { Passeios } from './secoes/Passeios'
import { Dias } from './secoes/Dias'
import { Curva } from './secoes/Curva'
import { Cardapio } from './secoes/Cardapio'

function App() {
  const [passeio, setPasseio] = useState(3)
  const abrir = (id: string) => {
    setPasseio(passeios.findIndex(p => p.id === id))
    document.getElementById('passeios')!.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })
  }
  return <MotionConfig reducedMotion="user">
    <main><Dia /><Passeios i={passeio} setI={setPasseio} /><Dias abrir={abrir} /><Curva /><Cardapio /></main>
    <footer><Creditos /></footer>
    <nav aria-label="Seções"><a href="#dia">Um dia</a><a href="#passeios">Passeios</a><a href="#dias">58 dias</a><a href="#curva">A curva</a><a href="#comer">Comer</a></nav>
  </MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App />)
