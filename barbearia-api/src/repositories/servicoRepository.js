const BaseRepository = require('./BaseRepository');

class ServicoRepository extends BaseRepository {
  constructor() {
    super('servicos', 'Servico');
  }

  listarPorCategoria(categoria) {
    return this.listar((servico) => !categoria || servico.categoria === categoria);
  }

  buscarPorNomeECategoria(nome, categoria) {
    const nomeNormalizado = nome.trim().toLowerCase();
    return this.db.buscarUm(
      this.tabela,
      (servico) => servico.categoria === categoria && servico.nome.toLowerCase() === nomeNormalizado,
    );
  }
}

module.exports = new ServicoRepository();
