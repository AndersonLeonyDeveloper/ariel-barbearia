const path = require('node:path');
const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require(path.resolve(__dirname, '..', '..', 'docs', 'swagger.json'));
const { criarLogger } = require('../utils/logger');

const router = Router();
const logger = criarLogger('Controller:Docs');

// GET /api-docs.json -> arquivo OpenAPI bruto (útil para gerar testes e importar no Postman)
router.get('/api-docs.json', (req, res) => {
  logger.debug('Swagger JSON solicitado');
  res.status(200).json(swaggerDocument);
});

// GET /api-docs -> Swagger UI
router.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, { customSiteTitle: 'API Barbearia Ariel Barbeiro' }),
);

module.exports = router;
