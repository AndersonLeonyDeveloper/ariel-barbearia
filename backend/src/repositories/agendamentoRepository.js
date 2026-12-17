const BaseRepository = require('./BaseRepository');

class AgendamentoRepository extends BaseRepository {
  constructor() {
    super('agendamentos', 'Agendamento');
  }

  listarComFiltros({ status, data, clienteId } = {}) {
    this.logger.debug('Listando agendamentos com filtros', { status, data, clienteId });
    return this.listar(
      (agendamento) =>
        (!status || agendamento.status === status) &&
        (!data || agendamento.data === data) &&
        (!clienteId || agendamento.clienteId === clienteId),
    );
  }
}

module.exports = new AgendamentoRepository();
