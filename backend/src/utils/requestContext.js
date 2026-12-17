const { AsyncLocalStorage } = require('node:async_hooks');

// Guarda dados da requisição atual (ex.: requestId) para que qualquer camada
// consiga registrar logs ligados à mesma requisição sem passar parâmetros.
const armazenamento = new AsyncLocalStorage();

function executar(contexto, funcao) {
  return armazenamento.run(contexto, funcao);
}

function obter() {
  return armazenamento.getStore() || {};
}

module.exports = { executar, obter };
