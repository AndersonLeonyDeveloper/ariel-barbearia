const { ValidationError } = require('../utils/errors');

/** Garante que :id seja um inteiro positivo e o converte para número. */
module.exports = function validarId(req, res, next) {
  const { id } = req.params;
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    return next(
      new ValidationError('Parâmetro inválido.', [
        { campo: 'id', mensagem: 'O id deve ser um número inteiro positivo.' },
      ]),
    );
  }
  req.idNumerico = Number(id);
  return next();
};
