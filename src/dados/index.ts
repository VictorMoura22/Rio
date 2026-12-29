import roteiro from './roteiro.json'
import creditos from './creditos.json'

const urls = import.meta.glob<string>('../fotos/*', { eager: true, query: '?url', import: 'default' })
export type Foto = keyof typeof creditos
export const foto = (f: Foto) => urls[`../fotos/${f}.jpg`]
export const todasAsFotos = Object.values(urls)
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
  { id: 'lagoa', nome: 'Lagoa', foto: 'lagoa', preco: 'Grátis', precoNota: 'Ciclovia de 7,5 km em volta.', hora: 'De dia', horaNota: 'Evitar depois de escurecer.', ida: 'A pé', idaNota: 'Cerca de 1,5 km até a ciclovia.', dica: 'Dá para fechar a volta e seguir para a praia.' },
  { id: 'centro-livrarias', nome: 'Centro e livrarias', foto: 'centro', preco: 'Grátis', precoNota: 'Real Gabinete, CCBB e livrarias.', hora: '10h às 17h', horaNota: 'Real Gabinete, de segunda a sexta. O CCBB fecha às terças.', ida: 'Ônibus', idaNota: '105 ou 309 até o Centro.', dica: 'Folha Seca: Rua do Ouvidor, 37. A Leonardo da Vinci, aos sábados, só abre até 13h30.' },
  { id: 'mar', nome: 'MAR e Amanhã', foto: 'mar', preco: 'R$ 10', precoNota: 'Meia no MAR, grátis às terças. No Museu do Amanhã, a meia é R$ 20.', hora: '11h às 18h', horaNota: 'O MAR fecha às quartas. O Amanhã abre às 10h; confirmar o dia em que fecha.', ida: 'Ônibus e VLT', idaNota: 'Até o Centro, depois VLT até a Praça Mauá.', dica: 'O MAR só aceita cartão.' },
  { id: 'mac-niteroi', nome: 'MAC Niterói', foto: 'mac', preco: 'R$ 10', precoNota: 'Meia, só em dinheiro. Grátis às quartas.', hora: '10h às 18h', horaNota: 'De terça a domingo.', ida: 'Ônibus e barca', idaNota: 'A barca sai da Praça XV e custa R$ 5.', dica: 'O pôr do sol dali tem vista para o Rio.' },
  { id: 'feira-yabas', nome: 'Feira das Yabás', foto: 'yabas', preco: 'Grátis', precoNota: 'Entrada livre.', hora: 'Desde 13h', horaNota: 'No segundo domingo do mês: 10/1 e 14/2.', ida: 'Trem', idaNota: 'Até Oswaldo Cruz, ou aplicativo.', dica: 'A página da Riotur é de 2024: confirmar antes de ir.' },
  { id: 'pedra-do-sal', nome: 'Pedra do Sal', foto: 'pedra-do-sal', preco: 'Grátis', precoNota: 'Roda de samba na rua.', hora: '19h às 23h', horaNota: 'Toda segunda-feira.', ida: 'Centro', idaNota: 'Largo João da Baiana.', dica: 'Confirmar no perfil da roda antes de sair.' },
  { id: 'bip-bip', nome: 'Bip Bip', foto: 'calcadao', preco: 'Barato', precoNota: 'A bebida é no balcão.', hora: 'Desde 20h', horaNota: 'De terça a quinta. Aos domingos, desde 19h.', ida: 'Copacabana', idaNota: 'De ônibus ou aplicativo.', dica: 'Encaixar numa noite sem aula cedo no dia seguinte.' },
  { id: 'floresta-tijuca', nome: 'Floresta da Tijuca', foto: 'floresta', preco: 'Grátis', precoNota: 'Cascatinha e Pico da Tijuca.', hora: '6h às 17h', horaNota: 'Entrada de pedestres. As trilhas, só até 15h.', ida: 'Ônibus', idaNota: 'Até a Praça Afonso Viseu, com baldeação, ou aplicativo.', dica: 'Reservar o dia inteiro.' },
  { id: 'paqueta', nome: 'Paquetá', foto: 'baia', preco: 'R$ 5', precoNota: 'A barca.', hora: '1 h de barca', horaNota: 'Conferir o horário da volta antes de ir.', ida: 'Barca', idaNota: 'Sai da Praça XV.', dica: 'A ilha não tem carros.' },
  { id: 'ensaios-tecnicos', nome: 'Ensaios técnicos', foto: 'sambodromo', preco: 'Grátis', precoNota: 'Arquibancadas do Sambódromo.', hora: '20h', horaNota: 'Sábados 23 e 30/1. Domingos: 24/1 às 19h e 31/1 com a Lavagem às 17h.', ida: 'Metrô', idaNota: 'Até Praça Onze ou Central.', dica: 'Aos sábados, as escolas mirins começam às 17h30.' },
  { id: 'carnaval', nome: 'Carnaval', foto: 'carnaval-aguia', preco: 'Grátis', precoNota: 'Blocos e Fan Fest. Sapucaí, meia por R$ 125.', hora: '6 a 10/2', horaNota: 'De sábado a Quarta de Cinzas.', ida: 'Pela cidade', idaNota: 'Blocos no Jardim Botânico e em Ipanema.', dica: 'A Fan Fest pede ingresso no app Rio Carnaval.' },
]
export const grupos = [
  { nome: 'No bairro', ids: ['jardim-botanico', 'parque-lage', 'lagoa', 'vista-chinesa'] },
  { nome: 'Praia e trilha', ids: ['ipanema-arpoador', 'urca', 'cristo-trilha', 'dois-irmaos', 'floresta-tijuca'] },
  { nome: 'Museu e centro', ids: ['santa-teresa', 'centro-livrarias', 'mar', 'mac-niteroi', 'paqueta'] },
  { nome: 'Samba', ids: ['pedra-do-sal', 'bip-bip', 'feira-yabas', 'ensaios-tecnicos', 'carnaval'] },
]
export const passeios = fichas.map(f => ({ ...f, fonte: passeioDe.get(f.id)!.fonte, lat: passeioDe.get(f.id)!.lat, lon: passeioDe.get(f.id)!.lon, datas: dias.filter(d => d.programa.some(p => p.id === f.id)) }))
export type Passeio = typeof passeios[number]

const secoes = [['café', 'Café da manhã'], ['almoço', 'Almoço'], ['boteco', 'Boteco'], ['jantar', 'Jantar']]
const piso = (t: string) => Number(t.match(/\d+/)?.[0] ?? 9999)
export const cardapio = secoes.map(([tipo, titulo]) => ({ titulo, itens: roteiro.comer.filter(c => c.tipo === tipo).sort((a, b) => piso(a.ticket) - piso(b.ticket)) }))

export const impa = roteiro.impa
export const comer = roteiro.comer

export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const curta = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`
export const soma = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const lerData = ler
export const dentro = (d: Date) => d < chegada ? chegada : d > saida ? saida : d
export const agora = hoje

const diasDe = (t: string) => {
  const [a, b] = t.split(' a ').map(x => DIAS.indexOf(x)), r = [a]
  for (let i = a; b !== undefined && i !== b;) r.push(i = (i + 1) % 7)
  return r
}
export const agendaFixa = roteiro.agenda.flatMap(a => a.dia_semana ? [{ ...a, dias: diasDe(a.dia_semana) }] : [])
export const agendaDatas = roteiro.agenda.flatMap(a => a.data ? [{ ...a, quando: ler(a.data) }] : []).sort((a, b) => +a.quando - +b.quando)
export const dicas = [['clima', 'Clima'], ['transporte', 'Transporte'], ['segurança', 'Segurança'], ['carnaval', 'Carnaval']]
  .map(([tema, titulo]) => ({ titulo, textos: roteiro.dicas.filter(d => d.tema === tema).map(d => d.texto) }))
export const atualizado = ler(roteiro.atualizado)
