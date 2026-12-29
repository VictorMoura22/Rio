import { AnimatePresence, motion, useScroll, useTransform, useSpring } from 'motion/react'
import { useRef, useState } from 'react'
import { comer, contagem, dias, DIA_INICIAL, foto, MESES, nomeTipo, passeios, recorte } from '../dados'
import { Creditos } from '../Creditos'
import './A.css'

const mola = { type: 'spring', stiffness: 90, damping: 18 } as const

function Capa() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const tipo = useTransform(scrollYProgress, [0, 1], ['0%', '55%'])
  const morro = useTransform(scrollYProgress, [0, 1], ['0%', '-8%'])
  return <header className="a-capa" ref={ref}>
    <motion.h1 style={{ y: tipo }} aria-label="Rio, verão 2027">
      <span className="a-rio" aria-hidden>{'Rio'.split('').map((l, i) =>
        <motion.span key={i} initial={{ y: '-110%' }} animate={{ y: 0 }} transition={{ ...mola, delay: .15 + i * .09 }}>{l}</motion.span>)}</span>
    </motion.h1>
    <motion.div className="a-morro" style={{ y: morro }}>
      <motion.img src={recorte} alt="Corcovado e Cristo Redentor em alto contraste" initial={{ y: '60%' }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 55, damping: 16 }} />
    </motion.div>
    <div className="a-legenda">
      <p className="a-ano">verão 2027</p>
      <p>De 1º de janeiro a 27 de fevereiro,<br />entre o IMPA e o Jardim Botânico.</p>
      <p className="a-conta">{contagem}</p>
    </div>
  </header>
}

/** Ondas do calçadão de Copacabana: faixas paralelas que correm com a rolagem. */
function Calcadao() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useSpring(useTransform(scrollYProgress, [0, 1], [0, -480]), { stiffness: 80, damping: 24 })
  const L = 240, onda = (y: number, s: number) => {
    let d = `M-${L} ${y}`
    for (let i = -1; i < 14; i++) d += ` c${L * .19} 0 ${L * .31} ${s} ${L / 2} ${s} s${L * .31} ${-s} ${L / 2} ${-s}`
    return d
  }
  return <div className="a-calcadao" ref={ref} aria-hidden>
    <svg viewBox="0 0 1440 260" preserveAspectRatio="xMidYMid slice">
      <motion.g style={{ x }}>{[-90, 10, 110, 210].map(y => <path key={y} d={onda(y, 96)} />)}</motion.g>
    </svg>
  </div>
}

function Calendario() {
  const [i, setI] = useState(DIA_INICIAL)
  const d = dias[i]
  return <section className="a-cal">
    <div className="a-lado">
      <h2>58 dias</h2>
      <div className="a-dia" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p key={i} className="a-num" initial={{ y: '70%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-70%', opacity: 0 }} transition={{ duration: .28, ease: [.16, 1, .3, 1] }}>{d.n}</motion.p>
        </AnimatePresence>
        <p className="a-quando">{d.semana}, {d.n} de {MESES[d.mes]}</p>
        <p>{d.eventos[0] ?? nomeTipo[d.tipo]}</p>
        <ul>{d.programa.map((p, k) => <li key={k}><b>{p.nome}</b>{p.nota && <span>{p.nota}</span>}</li>)}</ul>
      </div>
    </div>
    <div className="a-meses">{MESES.map((nome, m) => {
      const doMes = dias.map((x, k) => ({ x, k })).filter(o => o.x.mes === m)
      return <div key={nome}><h3>{nome}</h3>
        <motion.div className="a-grade" initial="fora" whileInView="dentro" viewport={{ once: true, amount: .2 }} transition={{ staggerChildren: .014 }}>
          {doMes.map(({ x, k }, q) => <motion.button key={k} className={`a-p ${x.tipo}`} style={q ? undefined : { gridColumnStart: x.data.getDay() + 1 }}
            variants={{ fora: { scale: 0 }, dentro: { scale: 1, transition: { type: 'spring', stiffness: 260, damping: 18 } } }}
            aria-pressed={k === i} aria-label={`${x.n} de ${nome}, ${nomeTipo[x.tipo]}`} onClick={() => setI(k)} onMouseEnter={() => setI(k)} onFocus={() => setI(k)}>{x.n}</motion.button>)}
        </motion.div></div>
    })}
      <ul className="a-chave"><li className="aula">Aulas</li><li className="fds">Fim de semana</li><li className="livre">Livre</li><li className="feriado">Feriado</li><li className="carnaval">Carnaval</li></ul>
    </div>
  </section>
}

function Passeios() {
  const [i, setI] = useState(2)
  return <section className="a-pas">
    <h2>Passeios</h2>
    <ul className="a-lista">{passeios.map((p, k) => <li key={p.id} className={k === i ? 'on' : ''}>
      <button aria-expanded={k === i} onClick={() => setI(k)} onMouseEnter={() => matchMedia('(hover:hover) and (min-width:900px)').matches && setI(k)}>{p.curto}</button>
      <div className="a-mob" aria-hidden={k !== i}><div><img src={foto(p.foto)} alt="" loading="lazy" /><Info p={p} /></div></div>
    </li>)}</ul>
    <div className="a-quadro">
      <div className="a-foto">
        <AnimatePresence initial={false}>
          <motion.img key={i} src={foto(passeios[i].foto)} alt={passeios[i].nome} initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} exit={{ opacity: .99 }} transition={{ duration: .5, ease: [.76, 0, .24, 1] }} />
        </AnimatePresence>
      </div>
      <Info p={passeios[i]} />
    </div>
  </section>
}
const Info = ({ p }: { p: typeof passeios[number] }) => <dl><div><dt>Custo</dt><dd>{p.custo}</dd></div><div><dt>Horário</dt><dd>{p.horario}</dd></div><div><dt>Como chegar</dt><dd>{p.como_chegar}</dd></div></dl>

function Comer() {
  const esc = (n: number) => Math.min(n, 220) / 220 * 100
  return <section className="a-com">
    <h2>Onde comer</h2>
    <ul>{comer.map(c => <li key={c.nome}>
      <b>{c.nome}</b><span className="a-tipo">{c.tipo}</span>
      <span className="a-barra"><motion.i style={{ left: esc(c.min) + '%', width: esc(c.max ?? 220) - esc(c.min) + '%' }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: .7, ease: [.16, 1, .3, 1] }} /></span>
      <span className="a-preco">{c.ticket}</span></li>)}</ul>
  </section>
}

export function A() {
  return <main className="a"><Capa /><Calendario /><Calcadao /><Passeios /><Comer /><footer><Creditos /></footer></main>
}
