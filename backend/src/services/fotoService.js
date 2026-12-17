const fotoRepository = require('../repositories/fotoRepository');
const Foto = require('../models/Foto');
const { ValidationError, NotFoundError } = require('../utils/errors');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Service:Foto');

/** Regra 21: qualquer visitante vê as fotos. */
function listar({ categoria } = {}) {
  if (categoria !== undefined && !Foto.ehCategoriaValida(categoria)) {
    throw new ValidationError('Filtro de categoria inválido.', [
      { campo: 'categoria', mensagem: 'A categoria deve ser: espaco ou cortes.' },
    ]);
  }
  const fotos = fotoRepository.listarPorCategoria(categoria).map(Foto.paraResposta);
  logger.info('Fotos listadas', { categoria: categoria || 'todas', total: fotos.length });
  return fotos;
}

function buscarPorId(id) {
  const foto = fotoRepository.buscarPorId(id);
  if (!foto) {
    logger.warn('Foto não encontrada', { id });
    throw new NotFoundError(`Foto ${id} não encontrada.`);
  }
  return Foto.paraResposta(foto);
}

/** Regra 22: só o administrador adiciona fotos. */
function criar(dados) {
  const validacao = Foto.validar(dados);
  if (!validacao.valido) throw new ValidationError('Dados da foto inválidos.', validacao.erros);

  const foto = fotoRepository.criar(validacao.valores);
  logger.info('Foto adicionada', { id: foto.id, categoria: foto.categoria });
  return Foto.paraResposta(foto);
}

/** Regra 22: só o administrador remove fotos. */
function remover(id) {
  if (!fotoRepository.remover(id)) {
    logger.warn('Tentativa de remover foto inexistente', { id });
    throw new NotFoundError(`Foto ${id} não encontrada.`);
  }
  logger.info('Foto removida', { id });
}

module.exports = { listar, buscarPorId, criar, remover };
