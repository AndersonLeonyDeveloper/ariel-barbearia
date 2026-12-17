const jwt = require('jsonwebtoken');
const config = require('../config');
const usuarioRepository = require('../repositories/usuarioRepository');
const Usuario = require('../models/Usuario');
const senha = require('../utils/senha');
const { ValidationError, UnauthorizedError } = require('../utils/errors');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Service:Auth');

function login(dados) {
  const validacao = Usuario.validarLogin(dados);
  if (!validacao.valido) throw new ValidationError('Dados de login inválidos.', validacao.erros);

  const { usuario, senha: senhaInformada } = validacao.valores;
  const registro = usuarioRepository.buscarPorUsuario(usuario);

  if (!registro || !senha.verificar(senhaInformada, registro.senhaHash)) {
    logger.warn('Tentativa de login falhou', { usuario });
    throw new UnauthorizedError('Usuário ou senha inválidos.');
  }

  const token = jwt.sign(
    { sub: String(registro.id), usuario: registro.usuario, perfil: registro.perfil },
    config.jwt.segredo,
    { expiresIn: config.jwt.expiraEm },
  );

  logger.info('Login realizado com sucesso', { usuarioId: registro.id });
  return {
    token,
    tipo: 'Bearer',
    expiraEm: config.jwt.expiraEm,
    usuario: Usuario.paraResposta(registro),
  };
}

function verificarToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, config.jwt.segredo);
  } catch (erro) {
    if (erro.name === 'TokenExpiredError') {
      logger.warn('Token expirado recebido');
      throw new UnauthorizedError('Token expirado. Faça login novamente.');
    }
    logger.warn('Token inválido recebido', { motivo: erro.message });
    throw new UnauthorizedError('Token inválido.');
  }

  const registro = usuarioRepository.buscarPorId(Number(payload.sub));
  if (!registro) {
    logger.warn('Token de usuário que não existe mais', { sub: payload.sub });
    throw new UnauthorizedError('Token inválido.');
  }

  return Usuario.paraResposta(registro);
}

module.exports = { login, verificarToken };
