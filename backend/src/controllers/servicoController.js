const { Router } = require('express');
const servicoService = require('../services/servicoService');
const autenticar = require('../middlewares/auth');
const validarId = require('../middlewares/validarId');
const asyncHandler = require('../utils/asyncHandler');
const { criarLogger } = require('../utils/logger');

const router = Router();
const logger = criarLogger('Controller:Servicos');

// GET /servicos?categoria=corte|barba|extra -> público
router.get(
  '/servicos',
  asyncHandler((req, res) => {
    logger.info('Listar serviços', { query: req.query });
    const servicos = servicoService.listar({ categoria: req.query.categoria });
    res.status(200).json({ total: servicos.length, itens: servicos });
  }),
);

// GET /servicos/categorias -> público, agrupado nas 3 categorias
router.get(
  '/servicos/categorias',
  asyncHandler((req, res) => {
    logger.info('Listar serviços agrupados por categoria');
    res.status(200).json(servicoService.listarAgrupadosPorCategoria());
  }),
);

// GET /servicos/:id -> público
router.get(
  '/servicos/:id',
  validarId,
  asyncHandler((req, res) => {
    logger.info('Buscar serviço', { id: req.idNumerico });
    res.status(200).json(servicoService.buscarPorId(req.idNumerico));
  }),
);

// POST /servicos -> admin
router.post(
  '/servicos',
  autenticar,
  asyncHandler((req, res) => {
    logger.info('Criar serviço', { usuarioId: req.usuario.id });
    res.status(201).json(servicoService.criar(req.body));
  }),
);

// PUT /servicos/:id -> admin
router.put(
  '/servicos/:id',
  autenticar,
  validarId,
  asyncHandler((req, res) => {
    logger.info('Atualizar serviço', { id: req.idNumerico, usuarioId: req.usuario.id });
    res.status(200).json(servicoService.atualizar(req.idNumerico, req.body));
  }),
);

// DELETE /servicos/:id -> admin
router.delete(
  '/servicos/:id',
  autenticar,
  validarId,
  asyncHandler((req, res) => {
    logger.info('Remover serviço', { id: req.idNumerico, usuarioId: req.usuario.id });
    servicoService.remover(req.idNumerico);
    res.status(204).send();
  }),
);

module.exports = router;
