import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import silhueta from '../dados/silhueta.json'
import { comer, contagem, dias, DIA_INICIAL, foto, MESES, nomeTipo, passeios } from '../dados'
import { Creditos } from '../Creditos'
import './B.css'

const LARG = 1024, ALT = 576, R = 54
const S = silhueta as [number, number, number, number][]
const caminho = 'M' + S.map(([x, y]) => `${x} ${y}`).join('L')
const num = (v: number, c: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }).replace('-', '−')

/** Referencial de Frenet da curva (x, −y(x)), com o eixo vertical para cima. N é T girado de +90°; κ tem sinal. */
function frenet(t: number) {
  const f = t * (S.length - 1), i = Math.min(Math.floor(f), S.length - 2), u = f - i
  const [x, y, y1, y2] = S[i].map((a, k) => a + (S[i + 1][k] - a) * u)
  const v = Math.hypot(1, y1)
  const k = -y2 / v ** 3
  const T = [1 / v, y1 / v], N = [y1 / v, -1 / v] // em coordenadas da tela (y para baixo)
  return { x, y, T, N, k, c: [x + N[0] / k, y + N[1] / k], rho: Math.abs(1 / k) }
}

function Estudo() {
  const t = useMotionValue(.04), [f, setF] = useState(() => frenet(.04))
  const area = useRef<HTMLDivElement>(null), calmo = useReducedMotion(), solto = useRef<{ stop(): void } | null>(null)
  useMotionValueEvent(t, 'change', v => setF(frenet(v)))
  useEffect(() => {
    if (calmo) { t.set(.545); return }
    const a = animate(t, .545, { duration: 4.2, delay: 1, ease: [.45, 0, .25, 1] }); solto.current = a
    return () => a.stop()
  }, [calmo])
  const ir = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' && e.type === 'pointermove' && !e.buttons) return
    solto.current?.stop()
    const r = area.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * LARG
    t.set(Math.max(0, Math.min(1, (x - S[0][0]) / (S.at(-1)![0] - S[0][0]))))
  }
  const seta = (v: number[], rot: string) => {
    const [a, b] = [f.x + v[0] * R, f.y + v[1] * R]
    return <g><line x1={f.x} y1={f.y} x2={a} y2={b} markerEnd="url(#seta)" /><text x={a + v[0] * 17} y={b + v[1] * 17 + 8} textAnchor="middle">{rot}</text></g>
  }
  return <figure className="b-estudo">
    <div className="b-foto" ref={area} onPointerMove={ir} onPointerDown={ir}>
      <img src={foto('dois-irmaos-praia')} alt="Praia de Ipanema com o Morro Dois Irmãos ao fundo" draggable={false} />
      <svg viewBox={`0 0 ${LARG} ${ALT}`} aria-hidden>
        <defs><marker id="seta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" /></marker></defs>
        <motion.path className="b-curva" d={caminho} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: 'easeInOut' }} />
        {f.rho < 6000 && <circle className="b-osc" cx={f.c[0]} cy={f.c[1]} r={f.rho} />}
        {seta(f.T, 'T')}{seta(f.N, 'N')}
        <circle className="b-pto" cx={f.x} cy={f.y} r="7" />
      </svg>
    </div>
    <figcaption>
      <p>A silhueta do Dois Irmãos é uma curva plana. Passe o dedo ou o mouse sobre ela: o referencial de Frenet acompanha, com o círculo osculador.</p>
      <p className="b-k"><span><i>κ</i> = {num(f.k * LARG, 1)}</span><small>com a largura da foto igual a 1</small></p>
    </figcaption>
    <input type="range" aria-label="Ponto da curva" min="0" max="1" step=".005" value={t.get()} onChange={e => { solto.current?.stop(); t.set(+e.target.value) }} />
  </figure>
}

function Calendario() {
  const [i, setI] = useState(DIA_INICIAL), d = dias[i]
  return <section className="b-cal">
    {MESES.map((nome, m) => <div key={nome}><h3>{nome}</h3><div className="b-grade">
      {['d', 's', 't', 'q', 'q', 's', 's'].map((l, k) => <i key={k}>{l}</i>)}
      {dias.map((x, k) => x.mes === m && <button key={k} className={x.tipo} style={x.n === 1 ? { gridColumnStart: x.data.getDay() + 1 } : undefined}
        aria-pressed={k === i} aria-label={`${x.n} de ${nome}, ${nomeTipo[x.tipo]}`} onClick={() => setI(k)}>
        {x.n}
        {x.programa.length > 0 && x.tipo !== 'carnaval' && <svg viewBox="0 0 48 48" aria-hidden><motion.path d="M31 6C17 2 5 11 5 24s11 20 22 18 17-13 15-23S31 5 19 7" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: .5, delay: (k % 31) * .03 }} /></svg>}
      </button>)}
    </div></div>)}
    <aside aria-live="polite">
      <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .3 }}>
        <h3>{d.semana}, {d.n} de {MESES[d.mes]}</h3>
        <p>{d.eventos[0] ?? nomeTipo[d.tipo]}</p>
        {d.programa.map((p, k) => <p key={k} className="b-nota"><b>{p.nome}.</b> {p.nota}</p>)}
        {!d.programa.length && <p className="b-nota">Nada anotado.</p>}
      </motion.div>
      <ul className="b-chave"><li className="circ">com passeio</li><li className="aula">aulas</li><li className="carnaval">Carnaval</li></ul>
    </aside>
  </section>
}

const giro = [-1.6, 1.2, .8, -1.1, 1.7, -.7, 1, -1.4]
export function B() {
  return <main className="b">
    <header><h1>Rio, verão 2027</h1><p>Caderno de dois meses entre o IMPA e o Jardim Botânico, de 1º de janeiro a 27 de fevereiro. <b>{contagem}.</b></p></header>
    <Estudo />
    <h2>Calendário</h2>
    <Calendario />
    <h2>Passeios</h2>
    <section className="b-pas">{passeios.map((p, k) => <article key={p.id}>
      <motion.div className="b-cola" drag dragSnapToOrigin whileDrag={{ scale: 1.05, rotate: 0, zIndex: 5 }} initial={{ rotate: giro[k] }} whileHover={{ rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
        <img src={foto(p.foto)} alt={p.nome} loading="lazy" draggable={false} /></motion.div>
      <h3>{p.curto}</h3>
      <p>{p.horario}. {p.como_chegar}.</p>
      <p className="b-custo">{p.custo}</p>
      {p.nota && <p className="b-nota">{p.nota}.</p>}
    </article>)}</section>
    <h2>Onde comer</h2>
    <ul className="b-com">{comer.map(c => <li key={c.nome}><p><b>{c.nome}</b><i /><span>{c.ticket}</span></p><small>{c.tipo}, {c.bairro}. {c.nota}.</small></li>)}</ul>
    <footer><Creditos /></footer>
  </main>
}
