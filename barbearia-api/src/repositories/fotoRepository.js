const BaseRepository = require('./BaseRepository');

class FotoRepository extends BaseRepository {
  constructor() {
    super('fotos', 'Foto');
  }

  listarPorCategoria(categoria) {
    return this.listar((foto) => !categoria || foto.categoria === categoria);
  }
}

module.exports = new FotoRepository();
