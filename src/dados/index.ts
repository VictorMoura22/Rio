import roteiro from './roteiro.json'
import creditos from './creditos.json'

const urls = import.meta.glob<string>('../fotos/*', { eager: true, query: '?url', import: 'default' })
export type Foto = keyof typeof creditos
export const foto = (f: Foto) => urls[`../fotos/${f}.jpg`]
export const recorte = urls['../fotos/corcovado-recorte.webp']
export const fotosCreditadas = Object.values(creditos)

export type Tipo = 'livre' | 'aula' | 'fds' | 'feriado' | 'carnaval'
export interface Dia { data: Date; n: number; mes: number; semana: string; tipo: Tipo; eventos: string[]; programa: { id: string; nome: string; nota: string }[] }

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
    .map(p => ({ id: p.passeio_id, nome: passeioDe.get(p.passeio_id)?.nome ?? p.passeio_id, nota: p.nota }))
  dias.push({ data: d, n: d.getDate(), mes: d.getMonth(), semana: SEMANA[w], tipo, eventos: evs.map(e => e.nome), programa })
}
export const nomeTipo: Record<Tipo, string> = { livre: 'Livre', aula: 'Período de aulas no IMPA', fds: 'Fim de semana', feriado: 'Feriado', carnaval: 'Carnaval' }

const hoje = new Date(); hoje.setHours(0, 0, 0, 0)
const falta = Math.round((+chegada - +hoje) / 864e5)
export const contagem = falta > 1 ? `Faltam ${falta} dias` : falta === 1 ? 'É amanhã' : hoje <= saida ? `Dia ${1 - falta} de ${dias.length}` : 'Até a próxima'

// Fichas curtas: os textos do roteiro, separados em um valor principal e um detalhe.
interface Ficha { id: string; nome: string; foto: Foto; preco: string; precoNota: string; hora: string; horaNota: string; ida: string; idaNota: string; dica: string }
const fichas: Ficha[] = [
  { id: 'jardim-botanico', nome: 'Jardim Botânico', foto: 'jardim', preco: 'R$ 20', precoNota: 'Meia, com comprovante de matrícula. Não aceita Pix nem crédito.', hora: '8h às 17h', horaNota: 'Às quartas, só a partir das 11h.', ida: 'A pé', idaNota: 'Cerca de 700 m.', dica: 'O museu é grátis e fecha às quartas.' },
  { id: 'parque-lage', nome: 'Parque Lage', foto: 'parque-lage', preco: 'Grátis', precoNota: 'Entrada livre.', hora: '8h às 18h', horaNota: 'A trilha do Corcovado, só até 15h.', ida: 'A pé', idaNota: 'Cerca de 1,5 km pela Rua Jardim Botânico.', dica: 'A trilha para o Cristo começa aqui.' },
  { id: 'ipanema-arpoador', nome: 'Arpoador', foto: 'arpoador', preco: 'Grátis', precoNota: 'Praia de Ipanema e pedra.', hora: 'Até 10h', horaNota: 'Ou depois das 16h, quando o sol alivia.', ida: 'Ônibus', idaNota: 'R$ 5, ou de bicicleta pela Lagoa.', dica: 'Para o pôr do sol, chegar 40 minutos antes na Pedra do Arpoador.' },
  { id: 'urca', nome: 'Urca', foto: 'bondinho', preco: 'Grátis', precoNota: 'A pista e o morro. Bondinho: meia por cerca de R$ 102.', hora: '6h às 18h', horaNota: 'O bondinho vai das 8h às 21h.', ida: 'Metrô e ônibus', idaNota: '548 até o metrô Botafogo, depois 513.', dica: 'Terminar na Praia Vermelha e no Bar Urca.' },
  { id: 'cristo-trilha', nome: 'Cristo Redentor', foto: 'cristo', preco: 'R$ 32', precoNota: 'Pela trilha, com desconto; valor a confirmar. De trem, R$ 107 para estudante.', hora: 'Até 15h', horaNota: 'Limite para entrar na trilha. O trem vai das 8h às 19h.', ida: 'A pé', idaNota: 'Pela trilha do Parque Lage.', dica: 'Ir cedo e em grupo: há roubos na trilha.' },
  { id: 'santa-teresa', nome: 'Santa Teresa', foto: 'bonde', preco: 'R$ 20', precoNota: 'Bonde, ida e volta.', hora: '8h às 17h', horaNota: 'Nos fins de semana, a partir das 9h.', ida: 'Ônibus e bonde', idaNota: 'Até o Centro; o bonde sai da estação Carioca.', dica: 'Descer pela Escadaria Selarón até a Lapa, de dia.' },
  { id: 'vista-chinesa', nome: 'Vista Chinesa', foto: 'vista-chinesa', preco: 'Grátis', precoNota: 'Entrada livre.', hora: '7h às 19h', horaNota: 'Nos fins de semana, com a estrada fechada a carros.', ida: 'A pé', idaNota: 'Pela Estrada Dona Castorina, passando pelo IMPA.', dica: 'A subida é forte. Ir acompanhado.' },
  { id: 'dois-irmaos', nome: 'Dois Irmãos', foto: 'dois-irmaos', preco: 'Grátis', precoNota: 'O guia é à parte.', hora: 'De dia', horaNota: 'O plano é subir de manhã.', ida: 'Vidigal', idaNota: 'Entrada pela Avenida Niemeyer.', dica: 'A Riotur recomenda ir com um guia morador.' },
]
export const passeios = fichas.map(f => ({ ...f, fonte: passeioDe.get(f.id)!.fonte, datas: dias.filter(d => d.programa.some(p => p.id === f.id)) }))
export type Passeio = typeof passeios[number]

const secoes = [['café', 'Café da manhã'], ['almoço', 'Almoço'], ['boteco', 'Boteco'], ['jantar', 'Jantar']]
const piso = (t: string) => Number(t.match(/\d+/)?.[0] ?? 9999)
export const cardapio = secoes.map(([tipo, titulo]) => ({ titulo, itens: roteiro.comer.filter(c => c.tipo === tipo).sort((a, b) => piso(a.ticket) - piso(b.ticket)) }))
