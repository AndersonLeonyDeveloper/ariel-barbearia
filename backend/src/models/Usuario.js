const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Model:Usuario');

/** Usuário administrador (o barbeiro). Clientes não fazem login. */
class Usuario {
  static validarLogin(dados) {
    const erros = [];
    const corpo = dados && typeof dados === 'object' && !Array.isArray(dados) ? dados : {};

    if (typeof corpo.usuario !== 'string' || !corpo.usuario.trim()) {
      erros.push({ campo: 'usuario', mensagem: 'O usuário é obrigatório.' });
    }
    if (typeof corpo.senha !== 'string' || !corpo.senha) {
      erros.push({ campo: 'senha', mensagem: 'A senha é obrigatória.' });
    }

    if (erros.length) logger.debug('Validação de login falhou', { erros });

    return {
      valido: erros.length === 0,
      erros,
      valores: erros.length ? null : { usuario: corpo.usuario.trim(), senha: corpo.senha },
    };
  }

  static paraResposta(usuario) {
    return {
      id: usuario.id,
      nome: usuario.nome,
      usuario: usuario.usuario,
      perfil: usuario.perfil,
    };
  }
}

module.exports = Usuario;
