import { useRef, useState } from 'react'
import { agora, chegada, curta, dentro, dias, lerData, SEMANA, soma, ymd } from '../dados'
import { useGuardado } from '../guardado'

interface Horario { id: string; titulo: string; tipo: string; inicio: string | null; fim: string | null; nota: string; confirmar: boolean; data?: string; dias?: number[]; de?: string | null; ate?: string | null }
const TIPOS: Record<string, string> = { aula: 'Aula', estudo: 'Estudo', caminhada: 'Caminhada', passeio: 'Passeio', refeicao: 'Refeição', outro: 'Outro' }
const UTEIS = [1, 2, 3, 4, 5], TODOS = [0, 1, 2, 3, 4, 5, 6]
const iniciais: Horario[] = [
  { id: 'burocracias-impa', titulo: 'Burocracias no IMPA', tipo: 'outro', inicio: null, fim: null, nota: '', confirmar: false, data: '2027-01-04' },
  { id: 'seed-aula-inicio', titulo: 'Início das aulas de Geometria Diferencial', tipo: 'aula', inicio: null, fim: null, nota: 'O IMPA ainda não publicou dias, horário e sala.', confirmar: true, data: '2027-01-11' },
  { id: 'seed-caminhada', titulo: 'Caminhada matinal', tipo: 'caminhada', inicio: '06:30', fim: '07:30', nota: '', confirmar: false, dias: UTEIS, de: '2027-01-04', ate: '2027-02-26' },
  { id: 'seed-estudo-superficies', titulo: 'Revisão: superfícies', tipo: 'estudo', inicio: '09:00', fim: '12:00', nota: '', confirmar: false, dias: TODOS, de: '2027-01-01', ate: '2027-01-04' },
  { id: 'seed-estudo-gauss-bonnet', titulo: 'Revisão: até Gauss-Bonnet', tipo: 'estudo', inicio: '09:00', fim: '12:00', nota: '', confirmar: false, dias: TODOS, de: '2027-01-05', ate: '2027-01-10' },
  { id: 'seed-estudo-diario', titulo: 'Estudo de Geometria Diferencial', tipo: 'estudo', inicio: null, fim: null, nota: '', confirmar: true, dias: UTEIS, de: '2027-01-11', ate: '2027-02-26' },
]
const vale = (h: Horario, d: Date) => {
  const k = ymd(d)
  return h.data ? h.data === k : !!h.dias?.includes(d.getDay()) && (!h.de || k >= h.de) && (!h.ate || k <= h.ate)
}
export const segunda = (d: Date) => soma(d, -((d.getDay() + 6) % 7))
const primeira = segunda(chegada), ultima = segunda(dias[dias.length - 1].data)
const [MIN, MAX] = [ymd(chegada), ymd(dias[dias.length - 1].data)]
export const semanaAtual = segunda(dentro(agora))

export function Semana({ s, setS, abrir }: { s: Date; setS: (d: Date) => void; abrir: (id: string) => void }) {
  const [itens, setItens] = useGuardado<Horario[]>('cronograma-local', iniciais)
  const [ed, setEd] = useState<Horario | null>(null)
  const [unico, setUnico] = useState(false), [erro, setErro] = useState(''), [certo, setCerto] = useState(false)
  const dlg = useRef<HTMLDialogElement>(null)
  const editar = (h: Horario | null, dia?: Date) => {
    setEd(h ?? { id: '', titulo: '', tipo: 'estudo', inicio: '', fim: '', nota: '', confirmar: false, data: ymd(dentro(dia ?? s)), dias: dia ? [dia.getDay()] : [] })
    setUnico(!!h?.data); setErro(''); setCerto(false); dlg.current!.showModal()
  }
  const salvar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget), t = (k: string) => String(f.get(k) ?? '').trim()
    const ds = f.getAll('dias').map(Number)
    if (!t('titulo')) return setErro('Dê um nome ao horário.')
    if (!unico && !ds.length) return setErro('Escolha ao menos um dia da semana.')
    if (unico && !t('data')) return setErro('Escolha o dia.')
    if (t('inicio') && t('fim') && t('fim') <= t('inicio')) return setErro('O fim precisa ser depois do início.')
    if (!unico && t('de') && t('ate') && t('ate') < t('de')) return setErro('A data final precisa ser depois da inicial.')
    const h: Horario = { id: ed!.id || 'b' + Date.now().toString(36), titulo: t('titulo'), tipo: t('tipo'), inicio: t('inicio') || null, fim: t('fim') || null, nota: t('nota'), confirmar: f.has('confirmar'),
      ...(unico ? { data: t('data') } : { dias: ds, de: t('de') || null, ate: t('ate') || null }) }
    setItens([...itens.filter(x => x.id !== h.id), h]); dlg.current!.close()
  }
  const apagar = () => { if (!certo) return setCerto(true); setItens(itens.filter(x => x.id !== ed!.id)); dlg.current!.close() }
  return <section id="semana">
    <div className="sem-topo"><h2>{curta(s)} a {curta(soma(s, 6))}</h2>
      <div><button className="seta" onClick={() => setS(soma(s, -7))} disabled={+s <= +primeira} aria-label="Semana anterior">‹</button><button className="seta" onClick={() => setS(soma(s, 7))} disabled={+s >= +ultima} aria-label="Próxima semana">›</button><button className="cheio" onClick={() => editar(null)}>Novo horário</button></div></div>
    <div className="sem">{TODOS.map(i => soma(s, i)).map(d => {
      const info = dias.find(x => +x.data === +d), hs = itens.filter(h => info && vale(h, d)).sort((a, b) => (a.inicio ?? '99').localeCompare(b.inicio ?? '99'))
      return <article key={+d} className={`${info ? '' : 'fora'}${+d === +agora ? ' hoje' : ''}`}>
        <header><b>{d.getDate()}</b><span>{SEMANA[d.getDay()]}{info && ['feriado', 'carnaval'].includes(info.tipo) && <em>{info.tipo === 'carnaval' ? 'Carnaval' : 'feriado'}</em>}</span>
          {info && <button onClick={() => editar(null, d)} aria-label={`Novo horário em ${curta(d)}`}>+</button>}</header>
        {hs.map(h => <button key={h.id} className={`bl ${h.tipo}`} onClick={() => editar(h)}><small>{h.inicio ? h.inicio + (h.fim ? ' às ' + h.fim : '') : h.confirmar ? 'horário a confirmar' : 'sem horário'}</small><b>{h.titulo}</b>{h.nota && <span>{h.nota}</span>}</button>)}
        {info?.programa.map((p, k) => <button key={k} className="bl plano-dia" onClick={() => abrir(p.id)}><small>passeio</small><b>{p.nome}</b>{p.nota && <span>{p.nota}</span>}</button>)}
        {info && !hs.length && !info.programa.length && <p>Livre</p>}
      </article>
    })}</div>
    <dialog ref={dlg} aria-label="Horário" onClick={e => e.target === dlg.current && dlg.current.close()}>{ed && <form key={ed.id + ed.data} onSubmit={salvar} noValidate>
      <h3>{ed.id ? 'Editar horário' : 'Novo horário'}</h3>
      <label>Nome<input name="titulo" defaultValue={ed.titulo} maxLength={80} placeholder="Ex.: Aula de Geometria Diferencial" autoFocus /></label>
      <div className="tres"><label>Tipo<select name="tipo" defaultValue={ed.tipo}>{Object.entries(TIPOS).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
        <label>Início<input type="time" name="inicio" defaultValue={ed.inicio ?? ''} /></label><label>Fim<input type="time" name="fim" defaultValue={ed.fim ?? ''} /></label></div>
      <div className="alterna" role="group" aria-label="Repetição"><button type="button" aria-pressed={!unico} onClick={() => setUnico(false)}>Toda semana</button><button type="button" aria-pressed={unico} onClick={() => setUnico(true)}>Só num dia</button></div>
      {unico ? <label>Dia<input type="date" name="data" defaultValue={ed.data} min={MIN} max={MAX} /></label> : <>
        <fieldset><legend>Dias</legend>{[1, 2, 3, 4, 5, 6, 0].map(n => <label key={n}><input type="checkbox" name="dias" value={n} defaultChecked={ed.dias?.includes(n)} /><span>{SEMANA[n].slice(0, 3)}</span></label>)}</fieldset>
        <div className="tres dois"><label>A partir de<input type="date" name="de" defaultValue={ed.de ?? ''} min={MIN} max={MAX} /></label><label>Até<input type="date" name="ate" defaultValue={ed.ate ?? ''} min={MIN} max={MAX} /></label></div></>}
      <label>Nota<input name="nota" defaultValue={ed.nota} maxLength={140} placeholder="Sala, professor, o que levar" /></label>
      <label className="chk"><input type="checkbox" name="confirmar" defaultChecked={ed.confirmar} />Horário ainda a confirmar</label>
      <p className="erro" role="alert">{erro}</p>
      <div className="acoes"><button className="cheio">Salvar</button><button type="button" onClick={() => dlg.current!.close()}>Cancelar</button>{ed.id && <button type="button" className="perigo" onClick={apagar}>{certo ? 'Toque de novo para apagar' : 'Apagar'}</button>}</div>
    </form>}</dialog>
  </section>
}
export const semanaDe = (k: string) => segunda(lerData(k))
