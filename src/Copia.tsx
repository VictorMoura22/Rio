import { useState } from 'react'
import { exportar, importar } from './guardado'

/** Horários e gastos ficam só no aparelho; isto leva tudo de um para outro. */
export function Copia() {
  const [t, setT] = useState(''), [msg, setMsg] = useState('')
  const copiar = async () => { const s = exportar(); setT(s); try { await navigator.clipboard.writeText(s); setMsg('Copiado. Cole no outro aparelho.') } catch { setMsg('Copie o texto abaixo e cole no outro aparelho.') } }
  const colar = () => { try { importar(t); setMsg('Pronto: horários e gastos restaurados neste aparelho.') } catch { setMsg('Esse texto não é uma cópia do site. Cole o texto inteiro, sem cortes.') } }
  return <details className="creditos"><summary>Levar horários e gastos para outro aparelho</summary>
    <p>Eles ficam salvos só neste aparelho. Restaurar substitui o que houver no outro.</p>
    <textarea aria-label="Cópia dos dados" value={t} onChange={e => setT(e.target.value)} rows={3} placeholder="Cole aqui a cópia feita no outro aparelho" />
    <p><button onClick={copiar}>Copiar meus dados</button> <button onClick={colar} disabled={!t.trim()}>Restaurar</button></p><p role="status">{msg}</p></details>
}
