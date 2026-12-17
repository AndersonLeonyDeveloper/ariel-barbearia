const { Router } = require('express');
const fotoService = require('../services/fotoService');
const autenticar = require('../middlewares/auth');
const validarId = require('../middlewares/validarId');
const asyncHandler = require('../utils/asyncHandler');
const { criarLogger } = require('../utils/logger');

const router = Router();
const logger = criarLogger('Controller:Fotos');

// GET /fotos?categoria=espaco|cortes -> público
router.get(
  '/fotos',
  asyncHandler((req, res) => {
    logger.info('Listar fotos', { query: req.query });
    const fotos = fotoService.listar({ categoria: req.query.categoria });
    res.status(200).json({ total: fotos.length, itens: fotos });
  }),
);

// GET /fotos/:id -> público
router.get(
  '/fotos/:id',
  validarId,
  asyncHandler((req, res) => {
    logger.info('Buscar foto', { id: req.idNumerico });
    res.status(200).json(fotoService.buscarPorId(req.idNumerico));
  }),
);

// POST /fotos -> admin
router.post(
  '/fotos',
  autenticar,
  asyncHandler((req, res) => {
    logger.info('Adicionar foto', { usuarioId: req.usuario.id });
    res.status(201).json(fotoService.criar(req.body));
  }),
);

// DELETE /fotos/:id -> admin
router.delete(
  '/fotos/:id',
  autenticar,
  validarId,
  asyncHandler((req, res) => {
    logger.info('Remover foto', { id: req.idNumerico, usuarioId: req.usuario.id });
    fotoService.remover(req.idNumerico);
    res.status(204).send();
  }),
);

module.exports = router;
