const contexto = require('../utils/requestContext');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Middleware:RequestLogger');

/** Registra a entrada e a saída de cada requisição, com status e duração. */
module.exports = function requestLogger(req, res, next) {
  const inicio = process.hrtime.bigint();
  const { requestId } = req;

  logger.info(`--> ${req.method} ${req.originalUrl}`, { ip: req.ip, userAgent: req.get('User-Agent') });

  res.on('finish', () => {
    const duracaoMs = Number(process.hrtime.bigint() - inicio) / 1e6;
    const nivel = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    contexto.executar({ requestId }, () => {
      logger[nivel](`<-- ${req.method} ${req.originalUrl} ${res.statusCode} (${duracaoMs.toFixed(1)} ms)`);
    });
  });

  next();
};
