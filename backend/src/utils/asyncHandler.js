// Garante que erros (síncronos ou de Promises) cheguem ao middleware de erros.
module.exports = function asyncHandler(funcao) {
  return (req, res, next) => {
    try {
      const resultado = funcao(req, res, next);
      if (resultado && typeof resultado.catch === 'function') resultado.catch(next);
    } catch (erro) {
      next(erro);
    }
  };
};
