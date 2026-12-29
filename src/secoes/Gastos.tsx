import { useState } from 'react'
import { agora, chegada, curta, dentro, lerData, saida, ymd } from '../dados'
import { useGuardado } from '../guardado'

interface Gasto { id: string; data: string; valor: number; categoria: string; desc: string }
const CAT: Record<string, string> = { comida: 'Comida', transporte: 'Transporte', passeio: 'Passeios', casa: 'Casa e mercado', estudo: 'Estudo e livros', outro: 'Outros' }
const MESES = [['2027-01', 'Janeiro'], ['2027-02', 'Fevereiro']]
const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const lerValor = (s: string) => {
  const t = s.replace(/[^\d,.]/g, '')
  return t ? Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t) : NaN
}

export function Gastos() {
  const [gastos, setGastos] = useGuardado<Gasto[]>('gastos-local', []), [tetos, setTetos] = useGuardado<Record<string, number>>('tetos-local', {})
  const [mes, setMes] = useState(ymd(dentro(agora)).slice(0, 7)), [erro, setErro] = useState(''), [certo, setCerto] = useState('')
  const doMes = gastos.filter(g => g.data.startsWith(mes)).sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id))
  const total = doMes.reduce((s, g) => s + g.valor, 0), teto = tetos[mes] || 0
  const porCat = Object.keys(CAT).map(c => ({ c, v: doMes.filter(g => g.categoria === c).reduce((s, g) => s + g.valor, 0) })).filter(x => x.v).sort((a, b) => b.v - a.v)
  const anotar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form), valor = lerValor(String(f.get('valor'))), data = String(f.get('data'))
    if (!(valor > 0)) return setErro('Digite o valor, por exemplo 25,90.')
    if (!data) return setErro('Escolha a data.')
    setGastos([...gastos, { id: 'g' + Date.now().toString(36), data, valor: Math.round(valor * 100) / 100, categoria: String(f.get('categoria')), desc: String(f.get('desc')).trim() }])
    setErro(''); setMes(data.slice(0, 7)); for (const n of ['valor', 'desc']) (form.elements.namedItem(n) as HTMLInputElement).value = ''
  }
  return <section id="gastos">
    <div className="g-topo"><h2>Gastos</h2><div className="alterna" role="group" aria-label="Mês">{MESES.map(([v, n]) => <button key={v} aria-pressed={v === mes} onClick={() => setMes(v)}>{n}</button>)}</div></div>
    <div className="g-total"><b>{brl(total)}</b><p>{teto ? total <= teto ? `Restam ${brl(teto - total)} dos ${brl(teto)} do mês.` : `Passou ${brl(total - teto)} do teto de ${brl(teto)}.` : 'Defina um teto para acompanhar quanto resta no mês.'}</p>
      {teto > 0 && <div className={`g-barra${total > teto ? ' passou' : ''}`}><i style={{ width: Math.min(100, total / teto * 100) + '%' }} /></div>}</div>
    <div className="g-grade">
      <form onSubmit={anotar} noValidate>
        <div className="tres dois"><label>Valor (R$)<input name="valor" inputMode="decimal" placeholder="25,90" autoComplete="off" /></label><label>Data<input type="date" name="data" defaultValue={ymd(dentro(agora))} min={ymd(chegada)} max={ymd(saida)} /></label></div>
        <label>Categoria<select name="categoria">{Object.entries(CAT).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
        <label>Descrição<input name="desc" maxLength={80} placeholder="Opcional" autoComplete="off" /></label>
        <p className="erro" role="alert">{erro}</p>
        <button className="cheio">Anotar gasto</button>
        <label className="teto">Teto do mês (R$)<input key={mes + teto} inputMode="decimal" defaultValue={teto ? teto.toLocaleString('pt-BR') : ''} placeholder="1.500" onBlur={e => { const v = lerValor(e.target.value); setTetos({ ...tetos, [mes]: v > 0 ? v : 0 }) }} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), e.currentTarget.blur())} /></label>
      </form>
      <div>
        {porCat.map(({ c, v }) => <div className="g-cat" key={c}><span>{CAT[c]}</span><i><b style={{ width: v / porCat[0].v * 100 + '%' }} /></i><span>{brl(v)}</span></div>)}
        <ul>{doMes.map(g => <li key={g.id}><time>{curta(lerData(g.data))}</time><span>{g.desc || CAT[g.categoria]}</span><b>{brl(g.valor)}</b><button onClick={() => certo === g.id ? setGastos(gastos.filter(x => x.id !== g.id)) : setCerto(g.id)} aria-label={`Apagar ${g.desc || CAT[g.categoria]}`}>{certo === g.id ? 'Confirmar' : 'Apagar'}</button></li>)}</ul>
        {!doMes.length && <p className="g-vazio">Nenhum gasto anotado neste mês. O primeiro aparece aqui.</p>}
      </div>
    </div>
  </section>
}
