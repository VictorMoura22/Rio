import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import mapa from '../dados/mapa.json'
import { comer, impa, passeios } from '../dados'

// Mesma projeção usada para gerar mapa.json: equiretangular em torno de 22,9° S.
const K = 3100, COS = Math.cos(22.9 * Math.PI / 180), X0 = -620, X1 = 1470, Y0 = -450, Y1 = 1130 // limites do desenho
const xy = (lat: number, lon: number) => ({ x: (lon + 43.4) * COS * K, y: (-22.73 - lat) * K })
type Tipo = 'passeio' | 'comer' | 'impa'
interface Lugar { id: string; nome: string; tipo: Tipo; info: string; lat: number; lon: number; x: number; y: number }
const lugares: Lugar[] = [
  ...comer.map(c => ({ id: c.nome, nome: c.nome, tipo: 'comer' as const, info: [c.tipo, c.ticket].filter(Boolean).join(', '), lat: c.lat, lon: c.lon })),
  ...passeios.flatMap(p => p.lat === undefined || p.lon === undefined ? [] : [{ id: p.id, nome: p.nome, tipo: 'passeio' as const, info: `${p.preco}, ${p.hora.toLowerCase()}`, lat: p.lat, lon: p.lon }]),
  { id: 'impa', nome: 'IMPA', tipo: 'impa' as const, info: 'O curso', lat: impa[0], lon: impa[1] },
].map(p => ({ ...p, ...xy(p.lat, p.lon) }))
const vistas = { 'Jardim Botânico': { ...xy(-22.9655, -43.2225), w: 62 }, 'Zona Sul': { ...xy(-22.963, -43.205), w: 270 }, 'Cidade': { ...xy(-22.885, -43.225), w: 860 } }
type Vista = { x: number; y: number; w: number }
/** Em tela larga o painel cobre a esquerda: desloca o centro. Em 'Cidade', garante a altura até Paquetá. */
const enquadra = (n: keyof typeof vistas): Vista => {
  const a = vistas[n], largo = innerWidth > 899, w = n === 'Cidade' && largo ? Math.max(a.w, 800 * innerWidth / Math.min(innerHeight, 980)) : a.w
  return { w, y: a.y, x: a.x - (largo ? w * .1 : 0) }
}

export function Mapa({ abrir }: { abrir: (id: string) => void }) {
  const cx = useRef<HTMLDivElement>(null), calmo = useReducedMotion()
  const [prop, setProp] = useState(.6), [v, setV] = useState<Vista>(() => enquadra('Zona Sul')), [filtro, setFiltro] = useState<Tipo | 'tudo'>('tudo'), [sel, setSel] = useState<string>('impa')
  const vivo = useRef(v); vivo.current = v
  const an = useRef<{ stop(): void } | null>(null)
  useEffect(() => { const ro = new ResizeObserver(([e]) => setProp(e.contentRect.height / e.contentRect.width)); ro.observe(cx.current!); return () => ro.disconnect() }, [])
  const prende = (n: Vista): Vista => { const w = Math.max(24, Math.min(X1 - X0, (Y1 - Y0) / prop, n.w)), h = w * prop; return { w, x: Math.max(X0 + w / 2, Math.min(X1 - w / 2, n.x)), y: Math.max(Y0 + h / 2, Math.min(Y1 - h / 2, n.y)) } }
  const voar = (n: Vista) => {
    an.current?.stop(); const a = vivo.current, b = prende(n)
    if (calmo) return setV(b)
    an.current = animate(0, 1, { duration: .9, ease: [.5, 0, .15, 1], onUpdate: t => setV({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w * (b.w / a.w) ** t }) })
  }
  const pts = useRef(new Map<number, [number, number]>()), andou = useRef(0)
  const esc = () => vivo.current.w / cx.current!.clientWidth
  const desce = (e: React.PointerEvent) => { an.current?.stop(); andou.current = 0; pts.current.set(e.pointerId, [e.clientX, e.clientY]) }
  const move = (e: React.PointerEvent) => {
    const p = pts.current.get(e.pointerId); if (!p) return
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; andou.current += Math.abs(dx) + Math.abs(dy)
    if (andou.current > 6) cx.current!.setPointerCapture(e.pointerId)
    const outro = [...pts.current].find(([k]) => k !== e.pointerId)?.[1]
    pts.current.set(e.pointerId, [e.clientX, e.clientY])
    const a = vivo.current, z = outro ? Math.hypot(p[0] - outro[0], p[1] - outro[1]) / Math.max(1, Math.hypot(e.clientX - outro[0], e.clientY - outro[1])) : 1
    const f = outro ? .5 : 1, n = prende({ x: a.x - dx * esc() * f, y: a.y - dy * esc() * f, w: a.w * z }); vivo.current = n; setV(n)
  }
  const sobe = (e: React.PointerEvent) => pts.current.delete(e.pointerId)
  const h = v.w * prop, u = v.w / (cx.current?.clientWidth || 1200)
  const mostra = lugares.filter(l => filtro === 'tudo' || l.tipo === filtro || l.tipo === 'impa')
  const l = lugares.find(x => x.id === sel)!
  const fundo = useMemo(() => <><path className="terra" d={mapa.terra} /><path className="mata" fillRule="evenodd" d={mapa.mata} /><path className="agua" d={mapa.agua} /></>, [])
  const vias = useMemo(() => <><path className="miudas" d={mapa.miudas} /><path className="ruas" d={mapa.ruas} /><path className="vias" d={mapa.vias} /><path className="metro" d={mapa.metro} /></>, [])
  const escolhe = (q: Lugar) => { setSel(q.id); voar({ x: q.x, y: q.y, w: Math.min(v.w, 200) }) }
  return <section id="mapa">
    <div className="mapa-cx" ref={cx} onPointerDown={desce} onPointerMove={move} onPointerUp={sobe} onPointerCancel={sobe}>
      <svg viewBox={`${v.x - v.w / 2} ${v.y - h / 2} ${v.w} ${h}`} role="group" aria-label="Mapa do Rio com os lugares do guia">
        {fundo}{vias}
        {mostra.sort((a, b) => +(a.id === sel) - +(b.id === sel)).map(q => {
          const on = q.id === sel, r = on ? 11 : q.tipo === 'impa' ? 9 : u > .5 ? 5 : 7
          return <g key={q.id} className={`pino ${q.tipo}${on ? ' on' : ''}`} transform={`translate(${q.x} ${q.y}) scale(${u})`} role="button" tabIndex={0} aria-label={q.nome}
            onClick={() => andou.current < 7 && setSel(q.id)} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), escolhe(q))}>
            <circle r="20" fill="transparent" /><circle className="b" r={r} />
            {(on || q.tipo === 'impa' || (q.tipo === 'passeio' && u < .35) || u < .03) && <text y={-r - 7} textAnchor="middle">{q.nome}</text>}
          </g>
        })}
      </svg>
    </div>
    <div className="mapa-painel">
      <h2>Mapa</h2>
      <div role="group" aria-label="Área">{(Object.keys(vistas) as (keyof typeof vistas)[]).map(n => <button key={n} onClick={() => voar(enquadra(n))}>{n}</button>)}</div>
      <div role="group" aria-label="Mostrar">{([['tudo', 'Tudo'], ['passeio', 'Passeios'], ['comer', 'Comer']] as const).map(([k, n]) => <button key={k} aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{n}</button>)}</div>
      <div className="mapa-sel" aria-live="polite"><b>{l.nome}</b><p>{l.info}</p>
        <p>{l.tipo === 'passeio' && <button className="lk" onClick={() => abrir(l.id)}>Ver ficha</button>}<a href={`https://www.google.com/maps/search/?api=1&query=${l.lat}%2C${l.lon}`} target="_blank" rel="noopener">Abrir no Maps</a></p></div>
    </div>
    <div className="mapa-zoom"><button onClick={() => voar({ ...v, w: v.w / 2 })} aria-label="Aproximar">+</button><button onClick={() => voar({ ...v, w: v.w * 2 })} aria-label="Afastar">−</button></div>
    <p className="mapa-cred">Linha vinho: metrô. © OpenStreetMap, Overture Maps</p>
  </section>
}
