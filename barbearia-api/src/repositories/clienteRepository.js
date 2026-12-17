const BaseRepository = require('./BaseRepository');

class ClienteRepository extends BaseRepository {
  constructor() {
    super('clientes', 'Cliente');
  }

  buscarPorTelefone(telefone) {
    const cliente = this.db.buscarUm(this.tabela, (registro) => registro.telefone === telefone);
    this.logger.debug('Busca de cliente por telefone', { encontrado: Boolean(cliente) });
    return cliente;
  }
}

module.exports = new ClienteRepository();
