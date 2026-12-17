const { Router } = require('express');
const clienteService = require('../services/clienteService');
const autenticar = require('../middlewares/auth');
const validarId = require('../middlewares/validarId');
const asyncHandler = require('../utils/asyncHandler');
const { criarLogger } = require('../utils/logger');

const router = Router();
const logger = criarLogger('Controller:Clientes');

// POST /clientes -> público. 201 se for novo, 200 se o telefone já existia.
router.post(
  '/clientes',
  asyncHandler((req, res) => {
    logger.info('Identificar cliente');
    const { cliente, novo } = clienteService.identificar(req.body);
    res.status(novo ? 201 : 200).json(cliente);
  }),
);

// GET /clientes -> admin
router.get(
  '/clientes',
  autenticar,
  asyncHandler((req, res) => {
    logger.info('Listar clientes', { usuarioId: req.usuario.id });
    const clientes = clienteService.listar();
    res.status(200).json({ total: clientes.length, itens: clientes });
  }),
);

// GET /clientes/:id -> admin
router.get(
  '/clientes/:id',
  autenticar,
  validarId,
  asyncHandler((req, res) => {
    logger.info('Buscar cliente', { id: req.idNumerico, usuarioId: req.usuario.id });
    res.status(200).json(clienteService.buscarPorId(req.idNumerico));
  }),
);

module.exports = router;
