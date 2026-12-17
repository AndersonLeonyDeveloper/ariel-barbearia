const authService = require('../services/authService');
const { UnauthorizedError } = require('../utils/errors');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Middleware:Auth');

/**
 * Protege rotas do administrador (regra 22).
 * Espera o header: Authorization: Bearer <token>
 */
module.exports = function autenticar(req, res, next) {
  const header = req.get('Authorization');

  if (!header) {
    logger.warn('Acesso a rota protegida sem token', { rota: `${req.method} ${req.originalUrl}` });
    return next(new UnauthorizedError('Token de autenticação não informado.'));
  }

  const [tipo, token, ...resto] = header.split(' ');
  if (tipo !== 'Bearer' || !token || resto.length) {
    logger.warn('Header Authorization em formato inválido');
    return next(new UnauthorizedError('Formato do token inválido. Use: Bearer <token>.'));
  }

  try {
    req.usuario = authService.verificarToken(token);
    logger.debug('Usuário autenticado', { usuarioId: req.usuario.id });
    return next();
  } catch (erro) {
    return next(erro);
  }
};
