const config = require('../config');

const DIAS_DA_SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

function offsetEmMinutos(offset = config.fusoHorario.offset) {
  const [, sinal, horas, minutos] = /^([+-])(\d{2}):(\d{2})$/.exec(offset) || [null, '-', '03', '00'];
  const total = Number(horas) * 60 + Number(minutos);
  return sinal === '-' ? -total : total;
}

/** Data no formato YYYY-MM-DD que existe no calendário (rejeita 2026-02-30). */
function ehDataValida(data) {
  if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
  const [ano, mes, dia] = data.split('-').map(Number);
  const dt = new Date(Date.UTC(ano, mes - 1, dia));
  return dt.getUTCFullYear() === ano && dt.getUTCMonth() === mes - 1 && dt.getUTCDate() === dia;
}

/** Horário no formato HH:mm (00:00 a 23:59). */
function ehHorarioValido(horario) {
  return typeof horario === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(horario);
}

/** Converte data + horário (no fuso da barbearia) para Date. */
function paraDate(data, horario) {
  return new Date(`${data}T${horario}:00${config.fusoHorario.offset}`);
}

function estaNoPassado(data, horario, agora = new Date()) {
  return paraDate(data, horario).getTime() <= agora.getTime();
}

/** Data de hoje (YYYY-MM-DD) no fuso da barbearia. */
function hoje(agora = new Date()) {
  return new Date(agora.getTime() + offsetEmMinutos() * 60000).toISOString().slice(0, 10);
}

function adicionarDias(data, dias) {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia + dias)).toISOString().slice(0, 10);
}

function diaDaSemana(data) {
  const [ano, mes, dia] = data.split('-').map(Number);
  return DIAS_DA_SEMANA[new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay()];
}

/** 2026-12-20 -> 20/12/2026 */
function formatarDataBR(data) {
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

module.exports = {
  ehDataValida,
  ehHorarioValido,
  estaNoPassado,
  hoje,
  adicionarDias,
  diaDaSemana,
  formatarDataBR,
};
