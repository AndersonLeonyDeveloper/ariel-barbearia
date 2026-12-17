const { Router } = require('express');
const config = require('../config');
const { criarLogger } = require('../utils/logger');

const router = Router();
const logger = criarLogger('Controller:Inicio');

// GET / -> informações básicas e links úteis
router.get('/', (req, res) => {
  logger.debug('Página inicial da API acessada');
  res.status(200).json({
    nome: 'API Barbearia Ariel Barbeiro',
    versao: config.versao,
    documentacao: '/api-docs',
    health: '/health',
  });
});

module.exports = router;
