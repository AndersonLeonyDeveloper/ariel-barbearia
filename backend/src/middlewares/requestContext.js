const crypto = require('node:crypto');
const contexto = require('../utils/requestContext');

/**
 * Dá um ID único a cada requisição (ou reaproveita o X-Request-Id enviado pelo
 * cliente/pipeline) e devolve no header da resposta. Todos os logs daquela
 * requisição levam esse ID, em todas as camadas.
 */
function requestContext(req, res, next) {
  const recebido = req.get('X-Request-Id');
  const requestId = recebido && /^[\w.-]{1,64}$/.test(recebido) ? recebido : crypto.randomUUID();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  contexto.executar({ requestId }, () => next());
}

/**
 * O leitor de JSON (express.json) termina em um callback de stream, fora do
 * contexto da requisição. Este middleware roda logo depois dele e devolve o
 * requestId ao contexto, para os logs de Controller/Service/Repository.
 */
function restaurarContexto(req, res, next) {
  contexto.executar({ requestId: req.requestId }, () => next());
}

module.exports = requestContext;
module.exports.restaurarContexto = restaurarContexto;
