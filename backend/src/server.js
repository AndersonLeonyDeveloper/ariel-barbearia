const config = require('./config');
const { criarLogger } = require('./utils/logger');

const logger = criarLogger('Server');

process.on('unhandledRejection', (motivo) => {
  logger.error('Promise rejeitada sem tratamento', motivo instanceof Error ? motivo : { motivo });
});

process.on('uncaughtException', (erro) => {
  logger.error('Exceção não tratada. Encerrando o processo.', erro);
  process.exit(1);
});

function iniciar() {
  const app = require('./app');

  const servidor = app.listen(config.porta, () => {
    logger.info(`API Barbearia Ariel Barbeiro rodando em http://localhost:${config.porta}`, {
      ambiente: config.ambiente,
      versao: config.versao,
    });
    logger.info(`Swagger: http://localhost:${config.porta}/api-docs`);
    logger.info(`Health:  http://localhost:${config.porta}/health`);
  });

  servidor.on('error', (erro) => {
    if (erro.code === 'EADDRINUSE') {
      logger.error(`A porta ${config.porta} já está em uso. Defina outra com a variável PORT.`);
    } else {
      logger.error('Erro ao iniciar o servidor', erro);
    }
    process.exit(1);
  });

  // Encerramento limpo (Ctrl+C ou parada da pipeline).
  const encerrar = (sinal) => {
    logger.info(`Sinal ${sinal} recebido. Encerrando o servidor...`);
    servidor.close(() => {
      logger.info('Servidor encerrado.');
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGINT', () => encerrar('SIGINT'));
  process.on('SIGTERM', () => encerrar('SIGTERM'));

  return servidor;
}

if (require.main === module) iniciar();

module.exports = { iniciar };
