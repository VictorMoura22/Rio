import roteiro from './roteiro.json'
import creditos from './creditos.json'

const urls = import.meta.glob<string>('../fotos/*', { eager: true, query: '?url', import: 'default' })
export type Foto = keyof typeof creditos
export const foto = (f: Foto) => urls[`../fotos/${f}.jpg`]
export const recorte = urls['../fotos/corcovado-recorte.webp']
export const fotosCreditadas = Object.values(creditos)

export type Tipo = 'livre' | 'aula' | 'fds' | 'feriado' | 'carnaval'
export interface Dia { data: Date; n: number; mes: number; semana: string; tipo: Tipo; eventos: string[]; programa: { nome: string; nota: string }[] }

const ler = (s: string) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d) }
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
export const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
export const MESES = ['janeiro', 'fevereiro']
export const chegada = ler(roteiro.chegada), saida = ler(roteiro.saida)

const passeioDe = new Map(roteiro.passeios.map(p => [p.id, p]))
export const dias: Dia[] = []
for (let d = new Date(chegada); d <= saida; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
  const evs = roteiro.datas.filter(e => d >= ler(e.data) && d <= ler(('fim' in e && e.fim) || e.data))
  const w = d.getDay()
  const tipo: Tipo = evs.some(e => e.nome === 'Carnaval') ? 'carnaval'
    : evs.some(e => /feriado/i.test(e.nota)) ? 'feriado'
    : w === 0 || w === 6 ? 'fds'
    : d >= ler(roteiro.curso.inicio) && d <= ler(roteiro.curso.fim) ? 'aula' : 'livre'
  const bloco = roteiro.fins_de_semana.find(b => d >= ler(b.inicio) && d <= ler(b.fim))
  const programa = (bloco?.plano ?? []).filter(p => p.dia === DIAS[w] || p.dia.includes('–'))
    .map(p => ({ nome: passeioDe.get(p.passeio_id)?.nome ?? p.passeio_id, nota: p.nota }))
  dias.push({ data: d, n: d.getDate(), mes: d.getMonth(), semana: SEMANA[w], tipo, eventos: evs.map(e => e.nome), programa })
}
export const nomeTipo: Record<Tipo, string> = { livre: 'Livre', aula: 'Período de aulas no IMPA', fds: 'Fim de semana', feriado: 'Feriado', carnaval: 'Carnaval' }
export const DIA_INICIAL = 22

const hoje = new Date(); hoje.setHours(0, 0, 0, 0)
const falta = Math.round((+chegada - +hoje) / 864e5)
export const contagem = falta > 1 ? `Faltam ${falta} dias` : falta === 1 ? 'É amanhã' : hoje <= saida ? `Dia ${1 - falta} de ${dias.length}` : 'Até a próxima'

const vitrine: [string, string, Foto][] = [
  ['jardim-botanico', 'Jardim Botânico', 'jardim'], ['parque-lage', 'Parque Lage', 'parque-lage'],
  ['ipanema-arpoador', 'Arpoador', 'arpoador'], ['urca', 'Urca', 'bondinho'],
  ['cristo-trilha', 'Cristo Redentor', 'cristo'], ['santa-teresa', 'Santa Teresa', 'bonde'],
  ['vista-chinesa', 'Vista Chinesa', 'vista-chinesa'], ['dois-irmaos', 'Dois Irmãos', 'dois-irmaos'],
]
export const passeios = vitrine.map(([id, curto, f]) => ({ ...passeioDe.get(id)!, curto, foto: f }))

export const comer = roteiro.comer.filter(c => c.ticket).map(c => {
  const n = c.ticket.match(/\d+/g)!.map(Number)
  return { ...c, min: n[0], max: n[1] ?? null }
}).sort((a, b) => a.min - b.min || (a.max ?? 999) - (b.max ?? 999))
