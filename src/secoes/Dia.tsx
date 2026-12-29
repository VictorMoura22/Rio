import { motion, useMotionTemplate, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef, useState } from 'react'
import { contagem, foto, recorte, type Foto } from '../dados'

interface Cena { h: number; foto: Foto; titulo: string; texto: string; pos?: string }
const cenas: Cena[] = [
  { h: 6.5, foto: 'lagoa', titulo: 'Caminhada na Lagoa', texto: 'Cinco quilômetros, uma hora, antes do calor.' },
  { h: 9, foto: 'arpoador', titulo: 'Praia cedo', texto: 'Ipanema e Arpoador antes das 10h, ou só depois das 16h.', pos: '70% 60%' },
  { h: 14, foto: 'parque-lage', titulo: 'Sombra no Parque Lage', texto: 'Grátis, das 8h às 18h, a pé pela Rua Jardim Botânico.' },
  { h: 18.67, foto: 'por-do-sol', titulo: 'Pôr do sol', texto: 'Em janeiro, por volta das 18h40. Chegar 40 minutos antes.' },
  { h: 20, foto: 'carnaval', titulo: 'Ensaio no Sambódromo', texto: 'Grátis, às 20h dos sábados 23 e 30 de janeiro.', pos: '60% 30%' },
  { h: 22, foto: 'lua-lagoa', titulo: 'Lua sobre a Lagoa', texto: 'De longe: depois de escurecer, evitar a margem.' },
]
const N = cenas.length + 1, PASSO = 1 / (N - 1)
const marcos = [5, ...cenas.map(c => c.h)]
const hora = (h: number) => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
const entre = (v: number, a: number, b: number) => Math.max(0, Math.min(1, (v - a) / (b - a)))

function Capa({ p }: { p: MotionValue<number> }) {
  const rio = useTransform(p, v => `${entre(v, 0, PASSO) * 12}%`)
  const morro = useTransform(p, v => `${entre(v, 0, PASSO) * -7}%`)
  const mola = { type: 'spring', stiffness: 90, damping: 18 } as const
  return <div className="capa">
    <motion.h1 style={{ y: rio }} aria-label="Rio, verão 2027"><span aria-hidden>{[...'Rio'].map((l, i) =>
      <motion.span key={i} initial={{ y: '-110%' }} animate={{ y: 0 }} transition={{ ...mola, delay: .15 + i * .09 }}>{l}</motion.span>)}</span></motion.h1>
    <motion.div className="morro" style={{ y: morro }}><motion.img src={recorte} alt="Corcovado e Cristo Redentor" initial={{ y: '60%' }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 55, damping: 16 }} /></motion.div>
    <div className="capa-txt"><p className="ano">verão 2027</p><p>De 1º de janeiro a 27 de fevereiro,<br />entre o IMPA e o Jardim Botânico.</p><p className="conta">{contagem}</p></div>
  </div>
}

function Quadro({ p, i, c }: { p: MotionValue<number>; i: number; c: Cena }) {
  const m = i * PASSO, ultimo = i === N - 1
  const opacity = useTransform(p, v => i === 1 ? 1 : entre(v, m - PASSO * .62, m - PASSO * .38))
  // A primeira foto abre como um sol nascendo atrás do Cristo.
  const raio = useTransform(p, v => i === 1 ? entre(v, m - PASSO * .8, m - PASSO * .2) ** 1.6 * 130 : 150)
  const clipPath = useMotionTemplate`circle(${raio}% at var(--nasce))`
  const scale = useTransform(p, v => 1.14 - .14 * entre(v, m - PASSO, m + PASSO))
  const entra = (v: number) => entre(v, m - PASSO * .36, m - PASSO * .16)
  const sai = (v: number) => ultimo ? 0 : entre(v, m + PASSO * .26, m + PASSO * .42)
  const texto = useTransform(p, v => entra(v) * (1 - sai(v)))
  const y = useTransform(p, v => 50 * (1 - entra(v)) - 50 * sai(v))
  return <motion.div className="quadro" style={{ opacity, clipPath }}>
    <motion.img src={foto(c.foto)} alt="" style={{ scale, objectPosition: c.pos }} />
    <motion.div className="quadro-txt" style={{ opacity: texto, y }}><h2>{c.titulo}</h2><p>{c.texto}</p></motion.div>
  </motion.div>
}

export function Dia() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const relogio = useTransform(p, v => entre(v, PASSO * .62, PASSO * .85))
  const [h, setH] = useState(marcos[0])
  useMotionValueEvent(p, 'change', v => {
    const f = v * (N - 1), i = Math.min(Math.floor(f), N - 2), u = f - i, s = u * u * (3 - 2 * u)
    setH(marcos[i] + (marcos[i + 1] - marcos[i]) * s)
  })
  return <header id="dia" ref={ref} style={{ height: `${N * 100}svh` }}>
    <div className="palco">
      <Capa p={p} />
      {cenas.map((c, k) => <Quadro key={c.foto} p={p} i={k + 1} c={c} />)}
      <motion.div className="relogio" style={{ opacity: relogio }} aria-hidden>{hora(h)}</motion.div>
      <div className="trilho" aria-hidden><motion.i style={{ scaleX: p }} /></div>
    </div>
  </header>
}
