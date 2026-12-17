const { AppError } = require('../utils/errors');
const contexto = require('../utils/requestContext');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Middleware:ErrorHandler');

/**
 * Padroniza todas as respostas de erro:
 * { "erro": "mensagem", "detalhes": [ { "campo", "mensagem" } ], "requestId": "..." }
 */
// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(erro, req, res, next) {
  return contexto.executar({ requestId: req.requestId }, () => tratar(erro, req, res));
};

function tratar(erro, req, res) {
  const { requestId } = req;

  if (erro.type === 'entity.parse.failed') {
    logger.warn('Corpo da requisição com JSON inválido');
    return res.status(400).json({ erro: 'O corpo da requisição não é um JSON válido.', requestId });
  }

  if (erro.type === 'entity.too.large') {
    logger.warn('Corpo da requisição grande demais');
    return res.status(413).json({ erro: 'O corpo da requisição é grande demais.', requestId });
  }

  if (erro instanceof AppError) {
    logger.warn(`${erro.status} - ${erro.message}`, erro.detalhes ? { detalhes: erro.detalhes } : undefined);
    const corpo = { erro: erro.message };
    if (erro.detalhes) corpo.detalhes = erro.detalhes;
    corpo.requestId = requestId;
    return res.status(erro.status).json(corpo);
  }

  logger.error('Erro inesperado', erro);
  return res.status(500).json({ erro: 'Erro interno do servidor.', requestId });
}
