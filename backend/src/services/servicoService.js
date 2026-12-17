const servicoRepository = require('../repositories/servicoRepository');
const Servico = require('../models/Servico');
const { ValidationError, NotFoundError, ConflictError } = require('../utils/errors');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Service:Servico');

function validarCategoriaDoFiltro(categoria) {
  if (categoria !== undefined && !Servico.ehCategoriaValida(categoria)) {
    throw new ValidationError('Filtro de categoria inválido.', [
      { campo: 'categoria', mensagem: 'A categoria deve ser: corte, barba ou extra.' },
    ]);
  }
}

/** Regra 4: lista pública de serviços e valores. */
function listar({ categoria } = {}) {
  validarCategoriaDoFiltro(categoria);
  const servicos = servicoRepository.listarPorCategoria(categoria).map(Servico.paraResposta);
  logger.info('Serviços listados', { categoria: categoria || 'todas', total: servicos.length });
  return servicos;
}

/** Regra 1: serviços agrupados nas três categorias. */
function listarAgrupadosPorCategoria() {
  const servicos = servicoRepository.listar();
  const categorias = Object.entries(Servico.CATEGORIAS).map(([codigo, descricao]) => ({
    categoria: codigo,
    descricao,
    servicos: servicos.filter((s) => s.categoria === codigo).map(Servico.paraResposta),
  }));
  logger.info('Serviços agrupados por categoria', { total: servicos.length });
  return categorias;
}

function buscarPorId(id) {
  const servico = servicoRepository.buscarPorId(id);
  if (!servico) {
    logger.warn('Serviço não encontrado', { id });
    throw new NotFoundError(`Serviço ${id} não encontrado.`);
  }
  return Servico.paraResposta(servico);
}

function garantirNomeUnico(nome, categoria, idIgnorado) {
  const existente = servicoRepository.buscarPorNomeECategoria(nome, categoria);
  if (existente && existente.id !== idIgnorado) {
    logger.warn('Serviço duplicado na mesma categoria', { nome, categoria, idExistente: existente.id });
    throw new ConflictError(`Já existe o serviço "${existente.nome}" na categoria ${categoria}.`);
  }
}

/** Regra 22: só o administrador chega aqui (rota protegida). */
function criar(dados) {
  const validacao = Servico.validar(dados);
  if (!validacao.valido) throw new ValidationError('Dados do serviço inválidos.', validacao.erros);

  garantirNomeUnico(validacao.valores.nome, validacao.valores.categoria);
  const servico = servicoRepository.criar(validacao.valores);
  logger.info('Serviço criado', { id: servico.id, nome: servico.nome });
  return Servico.paraResposta(servico);
}

function atualizar(id, dados) {
  if (!servicoRepository.buscarPorId(id)) throw new NotFoundError(`Serviço ${id} não encontrado.`);

  const validacao = Servico.validar(dados);
  if (!validacao.valido) throw new ValidationError('Dados do serviço inválidos.', validacao.erros);

  garantirNomeUnico(validacao.valores.nome, validacao.valores.categoria, id);
  const servico = servicoRepository.atualizar(id, validacao.valores);
  logger.info('Serviço atualizado', { id });
  return Servico.paraResposta(servico);
}

function remover(id) {
  if (!servicoRepository.remover(id)) {
    logger.warn('Tentativa de remover serviço inexistente', { id });
    throw new NotFoundError(`Serviço ${id} não encontrado.`);
  }
  logger.info('Serviço removido', { id });
}

module.exports = { listar, listarAgrupadosPorCategoria, buscarPorId, criar, atualizar, remover };
