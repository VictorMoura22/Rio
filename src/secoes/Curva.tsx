import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import silhueta from '../dados/silhueta.json'
import { foto } from '../dados'

const LARG = 1024, ALT = 576, R = 56, GRAF = 150
const S = silhueta as [number, number, number, number][]
const X0 = S[0][0], X1 = S[S.length - 1][0]
const num = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).replace('-', '−')

/** Curva (x, −y(x)), com o eixo vertical para cima. N é T girado de +90°, então κ tem sinal. T e N saem em coordenadas da tela. */
function frenet(t: number) {
  const f = t * (S.length - 1), i = Math.min(Math.floor(f), S.length - 2), u = f - i
  const [x, y, y1, y2] = S[i].map((a, k) => a + (S[i + 1][k] - a) * u)
  const v = Math.hypot(1, y1), k = -y2 / v ** 3
  const T = [1 / v, y1 / v], N = [y1 / v, -1 / v]
  return { x, y, T, N, k, c: [x + N[0] / k, y + N[1] / k], rho: Math.abs(1 / k) }
}
const kappa = S.map((_, i) => frenet(i / (S.length - 1)).k * LARG)
const teto = Math.max(...kappa.map(Math.abs)) * 1.08
const yk = (k: number) => GRAF / 2 - k / teto * GRAF / 2
const caminho = 'M' + S.map(([x, y]) => `${x} ${y}`).join('L')
const grafico = 'M' + S.map(([x], i) => `${x} ${yk(kappa[i]).toFixed(1)}`).join('L')

export function Curva() {
  const t = useMotionValue(.04), [f, setF] = useState(() => frenet(.04))
  const area = useRef<HTMLDivElement>(null), calmo = useReducedMotion(), solto = useRef<{ stop(): void } | null>(null)
  const visivel = useInView(area, { once: true, amount: .45 })
  useMotionValueEvent(t, 'change', v => setF(frenet(v)))
  useEffect(() => {
    if (!visivel) return
    if (calmo) { t.set(.545); return }
    const a = animate(t, .545, { duration: 4, delay: .9, ease: [.45, 0, .25, 1] }); solto.current = a
    return () => a.stop()
  }, [visivel, calmo])
  const ir = (e: React.PointerEvent) => {
    solto.current?.stop()
    const r = area.current!.getBoundingClientRect()
    t.set(Math.max(0, Math.min(1, ((e.clientX - r.left) / r.width * LARG - X0) / (X1 - X0))))
  }
  const seta = (v: number[], nome: string) => <g><line x1={f.x} y1={f.y} x2={f.x + v[0] * R} y2={f.y + v[1] * R} markerEnd="url(#seta)" /><text x={f.x + v[0] * (R + 17)} y={f.y + v[1] * (R + 17) + 8} textAnchor="middle">{nome}</text></g>
  const forma = Math.abs(f.k * LARG) < 1.5 ? 'Quase reta: o círculo cresce sem limite.' : f.k < 0 ? 'Curva para baixo, como num cume.' : 'Curva para cima, como num vale.'
  return <section id="curva">
    <div className="curva-topo"><h2>A curva do Dois Irmãos</h2><p>Geometria Diferencial vai de 11 de janeiro a 26 de fevereiro. Enquanto a aula não começa, dá para estudar a vista de Ipanema: passe o dedo ou o mouse pela silhueta.</p></div>
    <div className="curva-area" ref={area} onPointerMove={ir} onPointerDown={ir}>
      <div className="duo"><img src={foto('dois-irmaos-praia')} alt="Praia de Ipanema com o Morro Dois Irmãos ao fundo" draggable={false} loading="lazy" /></div>
      <svg viewBox={`0 0 ${LARG} ${ALT}`} aria-hidden>
        <defs><marker id="seta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0 10 5 0 10z" /></marker></defs>
        <motion.path className="linha" d={caminho} initial={{ pathLength: 0 }} animate={{ pathLength: visivel ? 1 : 0 }} transition={{ duration: 1.6, ease: 'easeInOut' }} />
        {f.rho < 6000 && <circle className="osc" cx={f.c[0]} cy={f.c[1]} r={f.rho} />}
        {seta(f.T, 'T')}{seta(f.N, 'N')}
        <circle className="pto" cx={f.x} cy={f.y} r="7" />
      </svg>
      <svg className="graf" viewBox={`0 0 ${LARG} ${GRAF}`} aria-hidden>
        <line x1="0" x2={LARG} y1={GRAF / 2} y2={GRAF / 2} /><path d={grafico} /><line className="fio" x1={f.x} x2={f.x} y1="0" y2={GRAF} /><circle className="pto" cx={f.x} cy={yk(f.k * LARG)} r="7" />
      </svg>
    </div>
    <input type="range" aria-label="Ponto da curva" min="0" max="1" step=".005" value={t.get()} onChange={e => { solto.current?.stop(); t.set(+e.target.value) }} />
    <div className="curva-pe"><p className="k"><i>κ</i> = {num(f.k * LARG)}</p><p><b>{forma}</b><br />O gráfico acompanha a curvatura <i>κ</i> ao longo do morro, com a largura da foto igual a 1. Onde ele cruza o zero, a curva tem uma inflexão.</p><p><i>T</i> é a tangente, <i>N</i> é a normal, e o círculo tracejado é o osculador, de raio 1/|<i>κ</i>|.</p></div>
  </section>
}
