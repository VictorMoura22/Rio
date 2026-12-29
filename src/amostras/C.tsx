import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef, useState } from 'react'
import { comer, contagem, dias, foto, MESES, nomeTipo, passeios, type Foto } from '../dados'
import { Creditos } from '../Creditos'
import './C.css'

interface Cena { h: number; foto: Foto; titulo: string; texto: string; pos?: string }
const cenas: Cena[] = [
  { h: 6.5, foto: 'lagoa', titulo: 'Caminhada na Lagoa', texto: 'Cinco quilômetros, uma hora, antes do calor.' },
  { h: 9, foto: 'arpoador', titulo: 'Praia cedo', texto: 'Ipanema e Arpoador antes das 10h, ou só depois das 16h.', pos: '70% 60%' },
  { h: 14, foto: 'parque-lage', titulo: 'Sombra no Parque Lage', texto: 'Grátis, das 8h às 18h, a pé pela Rua Jardim Botânico.' },
  { h: 18.67, foto: 'por-do-sol', titulo: 'Pôr do sol', texto: 'Em janeiro, por volta das 18h40. Chegar 40 minutos antes.' },
  { h: 20, foto: 'carnaval', titulo: 'Ensaio no Sambódromo', texto: 'Grátis, às 20h dos sábados 23 e 30 de janeiro.', pos: '60% 30%' },
  { h: 22, foto: 'lua-lagoa', titulo: 'Lua sobre a Lagoa', texto: 'De longe: depois de escurecer, evitar a margem.' },
]
const N = cenas.length + 1
const hora = (h: number) => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }

function Quadro({ p, i, src, pos, children }: { p: MotionValue<number>; i: number; src: string; pos?: string; children: React.ReactNode }) {
  const c = i / (N - 1), d = 1 / (N - 1)
  // Funções em vez de faixas: na primeira e na última cena as faixas sairiam de [0, 1].
  const entre = (v: number, a: number, b: number) => Math.max(0, Math.min(1, (v - a) / (b - a)))
  const opacity = useTransform(p, v => i ? entre(v, c - d * .62, c - d * .38) : 1)
  const scale = useTransform(p, v => 1.14 - .14 * entre(v, c - d, c + d))
  const entra = (v: number) => i ? entre(v, c - d * .4, c - d * .2) : 1
  const sai = (v: number) => i < N - 1 ? entre(v, c + d * .26, c + d * .42) : 0
  const texto = useTransform(p, v => entra(v) * (1 - sai(v)))
  const y = useTransform(p, v => 50 * (1 - entra(v)) - 50 * sai(v))
  return <motion.div className="c-quadro" style={{ opacity }}>
    <motion.img src={src} alt="" style={{ scale, objectPosition: pos }} />
    <motion.div className="c-texto" style={{ opacity: texto, y }}>{children}</motion.div>
  </motion.div>
}

function Dia() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [h, setH] = useState(5)
  const marcos = [5, ...cenas.map(c => c.h)]
  useMotionValueEvent(p, 'change', v => {
    const f = v * (N - 1), i = Math.min(Math.floor(f), N - 2), u = f - i, s = u * u * (3 - 2 * u)
    setH(marcos[i] + (marcos[i + 1] - marcos[i]) * s)
  })
  return <header className="c-dia" ref={ref} style={{ height: `${N * 100}svh` }}>
    <div className="c-palco">
      <Quadro p={p} i={0} src={foto('leblon')} pos="50% 70%"><h1>Rio, verão 2027</h1><p>{contagem}. Role para atravessar um dia.</p></Quadro>
      {cenas.map((c, k) => <Quadro key={c.foto} p={p} i={k + 1} src={foto(c.foto)} pos={c.pos}><h2>{c.titulo}</h2><p>{c.texto}</p></Quadro>)}
      <div className="c-relogio" aria-hidden>{hora(h)}</div>
      <div className="c-trilho" aria-hidden><motion.i style={{ scaleX: p }} /></div>
    </div>
  </header>
}

function Fita() {
  const ref = useRef<HTMLDivElement>(null)
  const anda = (s: number) => ref.current?.scrollBy({ left: s * ref.current.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })
  return <section className="c-fita">
    <div className="c-topo"><h2>58 dias</h2><div><button onClick={() => anda(-1)} aria-label="Dias anteriores">‹</button><button onClick={() => anda(1)} aria-label="Próximos dias">›</button></div></div>
    <div className="c-rolo" ref={ref} tabIndex={0} role="group" aria-label="Dias da viagem">{dias.map((d, i) => <article key={i} className={`${d.tipo}${d.programa.length ? ' com' : ''}`}>
      <p>{d.semana}</p>
      <b>{d.n}</b>
      <p className="c-mes">{MESES[d.mes]}</p>
      <p className="c-ev">{d.eventos[0] ?? (d.programa.length ? '' : nomeTipo[d.tipo])}</p>
      {d.programa.map((p, k) => <p key={k} className="c-pr">{p.nome}</p>)}
    </article>)}</div>
  </section>
}

function Passeios() {
  const [i, setI] = useState(3)
  return <section className="c-pas"><h2>Passeios</h2>
    <div className="c-tiras">{passeios.map((p, k) => <motion.button layout key={p.id} className={k === i ? 'on' : ''} aria-expanded={k === i} onClick={() => setI(k)} onMouseEnter={() => matchMedia('(hover:hover)').matches && setI(k)} transition={{ layout: { duration: .6, ease: [.76, 0, .24, 1] } }}>
      <motion.img layout src={foto(p.foto)} alt="" loading="lazy" transition={{ layout: { duration: .6, ease: [.76, 0, .24, 1] } }} />
      <motion.span layout="position" className="c-nome">{p.curto}</motion.span>
    </motion.button>)}</div>
    <motion.div className="c-det" key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .4 }}>
      <h3>{passeios[i].nome}</h3><p>{passeios[i].custo}</p><p>{passeios[i].horario}</p><p>{passeios[i].como_chegar}</p>
    </motion.div>
  </section>
}

export function C() {
  return <main className="c"><Dia /><Fita /><Passeios />
    <section className="c-com"><h2>Onde comer</h2><ul>{comer.map(c => <li key={c.nome}><b>{c.nome}</b><span>{c.ticket}</span><small>{c.tipo}, {c.bairro}</small></li>)}</ul></section>
    <footer><Creditos /></footer></main>
}
