const express = require('express');
const requestContext = require('./middlewares/requestContext');
const requestLogger = require('./middlewares/requestLogger');
const cors = require('./middlewares/cors');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const { popularBanco } = require('./database/seed');

// Cada controller registra as próprias rotas e verbos.
const controllers = [
  require('./controllers/inicioController'),
  require('./controllers/healthController'),
  require('./controllers/docsController'),
  require('./controllers/authController'),
  require('./controllers/servicoController'),
  require('./controllers/fotoController'),
  require('./controllers/clienteController'),
  require('./controllers/agendamentoController'),
];

popularBanco();

const app = express();
app.disable('x-powered-by');

app.use(requestContext);
app.use(requestLogger);
app.use(cors);
app.use(express.json({ limit: '100kb' }));
app.use(requestContext.restaurarContexto);

controllers.forEach((controller) => app.use(controller));

app.use(notFound);
app.use(errorHandler);

// Exportado sem "listen" para facilitar testes com supertest no futuro.
module.exports = app;
