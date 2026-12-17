const { version } = require('../../package.json');

const env = process.env;

const config = {
  ambiente: env.NODE_ENV || 'development',
  versao: version,
  porta: Number(env.PORT) || 3000,
  jwt: {
    segredo: env.JWT_SECRET || 'barbearia-ariel-segredo-dev',
    expiraEm: env.JWT_EXPIRES_IN || '1h',
  },
  whatsapp: {
    // Número da barbearia no formato internacional, só dígitos (55 + DDD + número).
    numero: env.WHATSAPP_NUMERO || '5585999999999',
    nomeBarbeiro: 'Ariel',
  },
  fusoHorario: {
    nome: 'America/Fortaleza',
    offset: env.TZ_OFFSET || '-03:00',
  },
  log: {
    nivel: (env.LOG_LEVEL || 'info').toLowerCase(),
    diretorio: env.LOG_DIR || 'logs',
    salvarEmArquivo: env.LOG_TO_FILE !== 'false',
  },
};

module.exports = config;
