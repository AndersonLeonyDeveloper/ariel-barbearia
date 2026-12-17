// Datas no fuso da barbearia (America/Fortaleza, UTC-3, sem horário de verão).
const OFFSET = '-03:00';
const OFFSET_MINUTOS = -180;

const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const DIAS_CURTOS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function hoje(agora = new Date()) {
  return new Date(agora.getTime() + OFFSET_MINUTOS * 60000).toISOString().slice(0, 10);
}

export function adicionarDias(data: string, dias: number) {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia + dias)).toISOString().slice(0, 10);
}

function utc(data: string) {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia));
}

export function ehDataValida(data: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const [ano, mes, dia] = data.split('-').map(Number);
  const dt = utc(data);
  return dt.getUTCFullYear() === ano && dt.getUTCMonth() === mes - 1 && dt.getUTCDate() === dia;
}

export function estaNoPassado(data: string, horario: string, agora = new Date()) {
  return new Date(`${data}T${horario}:00${OFFSET}`).getTime() <= agora.getTime();
}

export const diaDaSemana = (data: string) => DIAS[utc(data).getUTCDay()];
export const diaDaSemanaCurto = (data: string) => DIAS_CURTOS[utc(data).getUTCDay()];
export const diaDoMes = (data: string) => utc(data).getUTCDate();
export const mesCurto = (data: string) => MESES[utc(data).getUTCMonth()];

/** 2026-12-20 -> 20/12/2026 */
export function formatarDataBR(data: string) {
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

/** Horários sugeridos de 30 em 30 minutos. O Ariel confirma pelo WhatsApp. */
export function horariosSugeridos(inicio = 8, fim = 20) {
  const lista: string[] = [];
  for (let hora = inicio; hora < fim; hora += 1) {
    lista.push(`${String(hora).padStart(2, '0')}:00`, `${String(hora).padStart(2, '0')}:30`);
  }
  return lista;
}
