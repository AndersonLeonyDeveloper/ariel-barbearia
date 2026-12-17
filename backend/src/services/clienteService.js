const clienteRepository = require('../repositories/clienteRepository');
const Cliente = require('../models/Cliente');
const { ValidationError, NotFoundError } = require('../utils/errors');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Service:Cliente');

/**
 * Regra 9: se o telefone já existe, reaproveita o cliente (e atualiza o nome
 * se ele mudou) em vez de criar outro.
 * Recebe dados já validados ({ nome, telefone normalizado }).
 */
function obterOuCriar({ nome, telefone }) {
  const existente = clienteRepository.buscarPorTelefone(telefone);

  if (existente) {
    if (existente.nome !== nome) {
      const atualizado = clienteRepository.atualizar(existente.id, { nome });
      logger.info('Cliente existente reaproveitado com nome atualizado', { id: existente.id });
      return { cliente: atualizado, novo: false };
    }
    logger.info('Cliente existente reaproveitado', { id: existente.id });
    return { cliente: existente, novo: false };
  }

  const cliente = clienteRepository.criar({ nome, telefone });
  logger.info('Novo cliente cadastrado', { id: cliente.id });
  return { cliente, novo: true };
}

/** Regras 5 a 9: identificação só com nome e telefone, sem senha. */
function identificar(dados) {
  const validacao = Cliente.validar(dados);
  if (!validacao.valido) throw new ValidationError('Dados do cliente inválidos.', validacao.erros);

  const { cliente, novo } = obterOuCriar(validacao.valores);
  return { cliente: Cliente.paraResposta(cliente), novo };
}

function listar() {
  const clientes = clienteRepository.listar().map(Cliente.paraResposta);
  logger.info('Clientes listados', { total: clientes.length });
  return clientes;
}

function buscarRegistroPorId(id) {
  return clienteRepository.buscarPorId(id);
}

function buscarPorId(id) {
  const cliente = clienteRepository.buscarPorId(id);
  if (!cliente) {
    logger.warn('Cliente não encontrado', { id });
    throw new NotFoundError(`Cliente ${id} não encontrado.`);
  }
  return Cliente.paraResposta(cliente);
}

module.exports = { obterOuCriar, identificar, listar, buscarPorId, buscarRegistroPorId };
