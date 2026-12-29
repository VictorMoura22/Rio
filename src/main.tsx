import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import './fontes.css'
import './site.css'
import { Copia } from './Copia'
import { Creditos } from './Creditos'
import { atualizado, curta, todasAsFotos } from './dados'
import { Dia } from './secoes/Dia'
import { Passeios } from './secoes/Passeios'
import { Dias } from './secoes/Dias'
import { Semana, segunda, semanaAtual } from './secoes/Semana'
import { Mapa } from './secoes/Mapa'
import { Agenda } from './secoes/Agenda'
import { Curva } from './secoes/Curva'
import { Cardapio } from './secoes/Cardapio'
import { Gastos } from './secoes/Gastos'
import { Dicas } from './secoes/Dicas'

const secoes = [['dia', 'Um dia'], ['passeios', 'Passeios'], ['dias', '58 dias'], ['semana', 'Semana'], ['mapa', 'Mapa'], ['agenda', 'De graça'], ['curva', 'A curva'], ['comer', 'Comer'], ['gastos', 'Gastos'], ['dicas', 'Bom saber']]
const diretos = ['passeios', 'semana', 'mapa', 'comer']
const ir = (id: string) => document.getElementById(id)!.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })

function App() {
  const [atual, setAtual] = useState('dia'), [passeio, setPasseio] = useState('urca'), [semana, setSemana] = useState(semanaAtual)
  const indice = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setAtual(e.target.id)), { rootMargin: '-50% 0px -50% 0px' })
    secoes.forEach(([id]) => io.observe(document.getElementById(id)!))
    return () => io.disconnect()
  }, [])
  const abrir = (id: string) => { setPasseio(id); ir('passeios') }
  return <MotionConfig reducedMotion="user">
    <main>
      <Dia /><Passeios id={passeio} setId={setPasseio} /><Dias abrir={abrir} verSemana={d => { setSemana(segunda(d)); ir('semana') }} />
      <Semana s={semana} setS={setSemana} abrir={abrir} /><Mapa abrir={abrir} /><Agenda /><Curva /><Cardapio /><Gastos /><Dicas />
    </main>
    <footer><p>Roteiro atualizado em {curta(atualizado)}/{atualizado.getFullYear()}. Preços e horários mudam: vale conferir na fonte antes de sair.</p><Copia /><Creditos /></footer>
    <nav aria-label="Atalhos">{secoes.filter(([id]) => diretos.includes(id)).map(([id, nome]) => <a key={id} href={'#' + id} aria-current={id === atual || undefined}>{nome}</a>)}
      <button onClick={() => indice.current!.showModal()}>Índice</button></nav>
    <dialog className="indice" ref={indice} aria-label="Índice" onClick={() => indice.current!.close()}>
      <ul>{secoes.map(([id, nome]) => <li key={id}><a href={'#' + id} aria-current={id === atual || undefined}>{nome}</a></li>)}</ul><button>Fechar</button></dialog>
  </MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App />)
// Depois da primeira visita, guarda a página, o código e todas as fotos para abrir sem sinal.
if ('serviceWorker' in navigator && 'caches' in window && (location.protocol === 'https:' || location.hostname === 'localhost'))
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(async () => {
    const c = await caches.open('rio-1'), codigo = [...document.scripts].map(x => x.src).filter(x => x.startsWith(location.origin))
    for (const u of [location.pathname, ...codigo, ...todasAsFotos]) if (!(await c.match(u))) await c.add(u)
  }).catch(() => { /* quadro isolado ou sem espaço: segue sem modo offline */ })
