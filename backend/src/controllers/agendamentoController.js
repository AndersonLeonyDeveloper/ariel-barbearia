const { Router } = require('express');
const agendamentoService = require('../services/agendamentoService');
const autenticar = require('../middlewares/auth');
const validarId = require('../middlewares/validarId');
const asyncHandler = require('../utils/asyncHandler');
const { criarLogger } = require('../utils/logger');

const router = Router();
const logger = criarLogger('Controller:Agendamentos');

// POST /agendamentos -> público. Cria o pedido e devolve o link do WhatsApp.
router.post(
  '/agendamentos',
  asyncHandler((req, res) => {
    logger.info('Criar pedido de agendamento', { servicoIds: req.body?.servicoIds, data: req.body?.data });
    const agendamento = agendamentoService.criar(req.body);
    res.status(201).location(`/agendamentos/${agendamento.id}`).json(agendamento);
  }),
);

// GET /agendamentos?status=&data=&clienteId= -> admin
router.get(
  '/agendamentos',
  autenticar,
  asyncHandler((req, res) => {
    logger.info('Listar agendamentos', { query: req.query, usuarioId: req.usuario.id });
    const { status, data, clienteId } = req.query;
    const agendamentos = agendamentoService.listar({ status, data, clienteId });
    res.status(200).json({ total: agendamentos.length, itens: agendamentos });
  }),
);

// GET /agendamentos/:id -> admin
router.get(
  '/agendamentos/:id',
  autenticar,
  validarId,
  asyncHandler((req, res) => {
    logger.info('Buscar agendamento', { id: req.idNumerico, usuarioId: req.usuario.id });
    res.status(200).json(agendamentoService.buscarPorId(req.idNumerico));
  }),
);

// PATCH /agendamentos/:id/status -> admin (registra o que foi combinado no WhatsApp)
router.patch(
  '/agendamentos/:id/status',
  autenticar,
  validarId,
  asyncHandler((req, res) => {
    logger.info('Atualizar status do agendamento', {
      id: req.idNumerico,
      status: req.body?.status,
      usuarioId: req.usuario.id,
    });
    res.status(200).json(agendamentoService.atualizarStatus(req.idNumerico, req.body));
  }),
);

module.exports = router;
