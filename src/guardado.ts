import { useEffect, useState } from 'react'

export const CHAVES = ['cronograma-local', 'gastos-local', 'tetos-local', 'feitos'] as const
type Chave = typeof CHAVES[number]
const ler = <T,>(k: Chave, padrao: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') ?? padrao } catch { return padrao } }

/** Estado salvo no aparelho. Sem armazenamento disponível, vale só até fechar a página. */
export function useGuardado<T>(k: Chave, padrao: T) {
  const [v, setV] = useState(() => ler(k, padrao))
  useEffect(() => {
    const f = () => setV(ler(k, padrao))
    addEventListener('restaurado', f); addEventListener('storage', f)
    return () => { removeEventListener('restaurado', f); removeEventListener('storage', f) }
  }, [k])
  const salvar = (n: T) => { setV(n); try { localStorage.setItem(k, JSON.stringify(n)) } catch { /* segue só em memória */ } }
  return [v, salvar] as const
}
export const exportar = () => JSON.stringify(Object.fromEntries(CHAVES.flatMap(k => { const v = ler<unknown>(k, null); return v === null ? [] : [[k, v]] })))
export function importar(texto: string) {
  const d = JSON.parse(texto)
  const boas = CHAVES.filter(k => k in d && typeof d[k] === 'object' && d[k] !== null && Array.isArray(d[k]) === (k !== 'tetos-local'))
  if (!boas.length) throw new Error('vazio')
  boas.forEach(k => localStorage.setItem(k, JSON.stringify(d[k])))
  dispatchEvent(new Event('restaurado'))
}
