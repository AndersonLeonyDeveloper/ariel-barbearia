const { Router } = require('express');
const healthService = require('../services/healthService');
const asyncHandler = require('../utils/asyncHandler');
const { criarLogger } = require('../utils/logger');

const router = Router();
const logger = criarLogger('Controller:Health');

// GET /health -> a API está de pé e saudável?
router.get(
  '/health',
  asyncHandler((req, res) => {
    const resultado = healthService.verificar();
    logger.debug('Health check respondido', { status: resultado.status });
    res.status(resultado.status === 'UP' ? 200 : 503).json(resultado);
  }),
);

module.exports = router;
