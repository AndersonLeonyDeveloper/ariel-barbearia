const BaseRepository = require('./BaseRepository');

class UsuarioRepository extends BaseRepository {
  constructor() {
    super('usuarios', 'Usuario');
  }

  buscarPorUsuario(usuario) {
    return this.db.buscarUm(this.tabela, (registro) => registro.usuario === usuario);
  }
}

module.exports = new UsuarioRepository();
