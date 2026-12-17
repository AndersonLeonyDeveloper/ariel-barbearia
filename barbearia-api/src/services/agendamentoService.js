const agendamentoRepository = require('../repositories/agendamentoRepository');
const servicoRepository = require('../repositories/servicoRepository');
const clienteService = require('./clienteService');
const whatsappService = require('./whatsappService');
const Agendamento = require('../models/Agendamento');
const { ValidationError, NotFoundError, ConflictError } = require('../utils/errors');
const { estaNoPassado, ehDataValida } = require('../utils/dataHora');
const { somarValores } = require('../utils/formatadores');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Service:Agendamento');

function paraResposta(agendamento) {
  return Agendamento.paraResposta(agendamento, clienteService.buscarRegistroPorId(agendamento.clienteId));
}

/**
 * Cria um pedido de agendamento (regras 10 a 19).
 * O site NÃO bloqueia horários (regra 15): o Ariel confirma pelo WhatsApp.
 */
function criar(dados) {
  const validacao = Agendamento.validar(dados);
  if (!validacao.valido) throw new ValidationError('Dados do agendamento inválidos.', validacao.erros);

  const { cliente: dadosCliente, servicoIds, data, horario } = validacao.valores;

  // Regra 14: não aceita dia/horário que já passou.
  if (estaNoPassado(data, horario)) {
    logger.warn('Pedido com data/horário no passado', { data, horario });
    throw new ValidationError('Dados do agendamento inválidos.', [
      { campo: 'data', mensagem: 'Não é possível agendar para um dia ou horário que já passou.' },
    ]);
  }

  // Regras 10 e 11: os serviços escolhidos precisam existir.
  const servicos = servicoIds.map((id) => servicoRepository.buscarPorId(id));
  const inexistentes = servicoIds.filter((_, indice) => !servicos[indice]);
  if (inexistentes.length) {
    logger.warn('Pedido com serviços inexistentes', { inexistentes });
    throw new ValidationError('Dados do agendamento inválidos.', [
      { campo: 'servicoIds', mensagem: `Serviço(s) não encontrado(s): ${inexistentes.join(', ')}.` },
    ]);
  }

  // Regra 9: reaproveita o cliente pelo telefone.
  const { cliente } = clienteService.obterOuCriar(dadosCliente);

  // Regra 12: valor total = soma dos serviços (guarda uma cópia do preço do momento).
  const servicosDoPedido = servicos.map(({ id, nome, categoria, valor }) => ({ id, nome, categoria, valor }));
  const valorTotal = somarValores(servicosDoPedido.map((servico) => servico.valor));

  const whatsapp = whatsappService.gerarPedido({
    nome: cliente.nome,
    servicos: servicosDoPedido,
    valorTotal,
    data,
    horario,
  });

  // Regra 16: fica registrado como "pendente" até o Ariel confirmar.
  const agendamento = agendamentoRepository.criar({
    clienteId: cliente.id,
    servicos: servicosDoPedido,
    valorTotal,
    data,
    horario,
    status: 'pendente',
    whatsapp,
  });

  logger.info('Pedido de agendamento criado', {
    id: agendamento.id,
    clienteId: cliente.id,
    servicoIds,
    valorTotal,
    data,
    horario,
  });
  return paraResposta(agendamento);
}

function listar({ status, data, clienteId } = {}) {
  const erros = [];
  if (status !== undefined && !Agendamento.ehStatusValido(status)) {
    erros.push({ campo: 'status', mensagem: `O status deve ser: ${Agendamento.STATUS.join(', ')}.` });
  }
  if (data !== undefined && !ehDataValida(data)) {
    erros.push({ campo: 'data', mensagem: 'Data inválida. Use o formato AAAA-MM-DD.' });
  }
  if (clienteId !== undefined && !/^[1-9]\d*$/.test(String(clienteId))) {
    erros.push({ campo: 'clienteId', mensagem: 'O clienteId deve ser um número inteiro positivo.' });
  }
  if (erros.length) throw new ValidationError('Filtros inválidos.', erros);

  const agendamentos = agendamentoRepository
    .listarComFiltros({ status, data, clienteId: clienteId ? Number(clienteId) : undefined })
    .map(paraResposta);
  logger.info('Agendamentos listados', { status, data, clienteId, total: agendamentos.length });
  return agendamentos;
}

function buscarPorId(id) {
  const agendamento = agendamentoRepository.buscarPorId(id);
  if (!agendamento) {
    logger.warn('Agendamento não encontrado', { id });
    throw new NotFoundError(`Agendamento ${id} não encontrado.`);
  }
  return paraResposta(agendamento);
}

/** O Ariel registra o que combinou no WhatsApp: confirmado ou cancelado. */
function atualizarStatus(id, dados) {
  const novoStatus = dados && typeof dados === 'object' ? dados.status : undefined;
  if (!Agendamento.ehStatusValido(novoStatus)) {
    throw new ValidationError('Status inválido.', [
      { campo: 'status', mensagem: `O status deve ser: ${Agendamento.STATUS.join(', ')}.` },
    ]);
  }

  const agendamento = agendamentoRepository.buscarPorId(id);
  if (!agendamento) throw new NotFoundError(`Agendamento ${id} não encontrado.`);

  if (!Agendamento.podeMudarStatus(agendamento.status, novoStatus)) {
    logger.warn('Mudança de status não permitida', { id, de: agendamento.status, para: novoStatus });
    throw new ConflictError(
      `Não é possível mudar o status de "${agendamento.status}" para "${novoStatus}".`,
      [{ campo: 'status', mensagem: `Permitido a partir de "${agendamento.status}": ${Agendamento.TRANSICOES[agendamento.status].join(', ') || 'nenhum'}.` }],
    );
  }

  const atualizado = agendamentoRepository.atualizar(id, { status: novoStatus });
  logger.info('Status do agendamento atualizado', { id, de: agendamento.status, para: novoStatus });
  return paraResposta(atualizado);
}

module.exports = { criar, listar, buscarPorId, atualizarStatus };
