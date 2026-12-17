const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Database');

/**
 * Banco de dados em memória: cada tabela é um Map (id -> registro) com IDs
 * sequenciais. Os registros são sempre copiados na entrada e na saída, para
 * que nenhuma camada altere o banco sem passar pelo repositório.
 * Os dados são perdidos quando a API é reiniciada.
 */
class InMemoryDatabase {
  constructor(nomesDasTabelas = []) {
    this.tabelas = new Map();
    this.sequencias = new Map();
    nomesDasTabelas.forEach((nome) => this.criarTabela(nome));
  }

  criarTabela(nome) {
    if (!this.tabelas.has(nome)) {
      this.tabelas.set(nome, new Map());
      this.sequencias.set(nome, 0);
      logger.debug(`Tabela "${nome}" criada`);
    }
  }

  #tabela(nome) {
    const tabela = this.tabelas.get(nome);
    if (!tabela) throw new Error(`Tabela "${nome}" não existe no banco em memória.`);
    return tabela;
  }

  inserir(nome, registro) {
    const tabela = this.#tabela(nome);
    const id = this.sequencias.get(nome) + 1;
    this.sequencias.set(nome, id);
    const novo = { id, ...registro };
    tabela.set(id, structuredClone(novo));
    logger.debug(`INSERT em "${nome}"`, { id });
    return structuredClone(novo);
  }

  buscarTodos(nome, filtro = () => true) {
    const registros = [...this.#tabela(nome).values()].filter(filtro);
    logger.debug(`SELECT em "${nome}"`, { encontrados: registros.length });
    return registros.map((registro) => structuredClone(registro));
  }

  buscarPorId(nome, id) {
    const registro = this.#tabela(nome).get(id);
    logger.debug(`SELECT por id em "${nome}"`, { id, encontrado: Boolean(registro) });
    return registro ? structuredClone(registro) : null;
  }

  buscarUm(nome, filtro) {
    const registro = [...this.#tabela(nome).values()].find(filtro);
    return registro ? structuredClone(registro) : null;
  }

  atualizar(nome, id, dados) {
    const tabela = this.#tabela(nome);
    const atual = tabela.get(id);
    if (!atual) return null;
    const atualizado = { ...atual, ...dados, id };
    tabela.set(id, structuredClone(atualizado));
    logger.debug(`UPDATE em "${nome}"`, { id, campos: Object.keys(dados) });
    return structuredClone(atualizado);
  }

  remover(nome, id) {
    const removido = this.#tabela(nome).delete(id);
    logger.debug(`DELETE em "${nome}"`, { id, removido });
    return removido;
  }

  contar(nome) {
    return this.#tabela(nome).size;
  }

  estatisticas() {
    const resultado = {};
    for (const [nome, tabela] of this.tabelas) resultado[nome] = tabela.size;
    return resultado;
  }

  limpar() {
    for (const [nome, tabela] of this.tabelas) {
      tabela.clear();
      this.sequencias.set(nome, 0);
    }
    logger.info('Banco de dados em memória limpo');
  }
}

module.exports = new InMemoryDatabase(['usuarios', 'servicos', 'fotos', 'clientes', 'agendamentos']);
