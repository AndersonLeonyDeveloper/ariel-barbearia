const { Router } = require('express');
const authService = require('../services/authService');
const autenticar = require('../middlewares/auth');
const asyncHandler = require('../utils/asyncHandler');
const { criarLogger } = require('../utils/logger');

const router = Router();
const logger = criarLogger('Controller:Auth');

// POST /auth/login -> gera o token JWT do administrador
router.post(
  '/auth/login',
  asyncHandler((req, res) => {
    logger.info('Requisição de login recebida', { usuario: req.body?.usuario });
    const resultado = authService.login(req.body);
    res.status(200).json(resultado);
  }),
);

// GET /auth/me -> dados do usuário dono do token
router.get(
  '/auth/me',
  autenticar,
  asyncHandler((req, res) => {
    logger.info('Consulta do usuário autenticado', { usuarioId: req.usuario.id });
    res.status(200).json(req.usuario);
  }),
);

module.exports = router;
