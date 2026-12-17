const config = require('../config');
const db = require('../database/inMemoryDatabase');
const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Service:Health');

function verificar() {
  let bancoDeDados;
  try {
    bancoDeDados = { status: 'UP', registros: db.estatisticas() };
  } catch (erro) {
    logger.error('Falha ao verificar o banco de dados em memória', erro);
    bancoDeDados = { status: 'DOWN', erro: erro.message };
  }

  const memoria = process.memoryUsage();
  const status = bancoDeDados.status === 'UP' ? 'UP' : 'DOWN';

  const resultado = {
    status,
    timestamp: new Date().toISOString(),
    uptimeSegundos: Math.round(process.uptime()),
    versao: config.versao,
    ambiente: config.ambiente,
    verificacoes: {
      bancoDeDados,
      memoria: {
        status: 'UP',
        heapUsadoMB: Number((memoria.heapUsed / 1024 / 1024).toFixed(2)),
        rssMB: Number((memoria.rss / 1024 / 1024).toFixed(2)),
      },
    },
  };

  if (status === 'UP') logger.debug('Health check OK');
  else logger.error('Health check com falha', resultado.verificacoes);

  return resultado;
}

module.exports = { verificar };
