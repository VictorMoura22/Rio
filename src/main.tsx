import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { useEffect, useState } from 'react'
import './fontes.css'
import './base.css'
import { A } from './amostras/A'
import { B } from './amostras/B'
import { C } from './amostras/C'

const amostras = { a: ['Modernismo Carioca', A], b: ['Caderno de Campo', B], c: ['Rio Noturno', C] } as const
type Id = keyof typeof amostras
const daUrl = (): Id => { const h = location.hash.slice(1); return h in amostras ? h as Id : 'a' }

function App() {
  const [id, setId] = useState<Id>(daUrl)
  useEffect(() => {
    const f = () => { setId(daUrl()); scrollTo(0, 0) }
    addEventListener('hashchange', f); return () => removeEventListener('hashchange', f)
  }, [])
  const Amostra = amostras[id][1]
  return <MotionConfig reducedMotion="user">
    <Amostra key={id} />
    <nav className="troca" aria-label="Amostras">
      {(Object.keys(amostras) as Id[]).map(k =>
        <a key={k} href={'#' + k} aria-current={k === id ? 'page' : undefined}><b>{k.toUpperCase()}</b><span>{amostras[k][0]}</span></a>)}
    </nav>
  </MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App />)
