const db = require('../database/inMemoryDatabase');
const { criarLogger } = require('../utils/logger');

class BaseRepository {
  constructor(tabela, nomeDaCamada) {
    this.tabela = tabela;
    this.db = db;
    this.logger = criarLogger(`Repository:${nomeDaCamada}`);
  }

  listar(filtro) {
    const registros = this.db.buscarTodos(this.tabela, filtro);
    this.logger.debug(`Listando registros de "${this.tabela}"`, { total: registros.length });
    return registros;
  }

  buscarPorId(id) {
    const registro = this.db.buscarPorId(this.tabela, id);
    if (!registro) this.logger.debug(`Registro não encontrado em "${this.tabela}"`, { id });
    return registro;
  }

  criar(dados) {
    const agora = new Date().toISOString();
    const registro = this.db.inserir(this.tabela, { ...dados, criadoEm: agora, atualizadoEm: agora });
    this.logger.info(`Registro criado em "${this.tabela}"`, { id: registro.id });
    return registro;
  }

  atualizar(id, dados) {
    const registro = this.db.atualizar(this.tabela, id, { ...dados, atualizadoEm: new Date().toISOString() });
    if (registro) this.logger.info(`Registro atualizado em "${this.tabela}"`, { id });
    return registro;
  }

  remover(id) {
    const removido = this.db.remover(this.tabela, id);
    if (removido) this.logger.info(`Registro removido de "${this.tabela}"`, { id });
    return removido;
  }

  contar() {
    return this.db.contar(this.tabela);
  }
}

module.exports = BaseRepository;
