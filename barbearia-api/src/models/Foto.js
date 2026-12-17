const { criarLogger } = require('../utils/logger');

const logger = criarLogger('Model:Foto');

const CATEGORIAS = {
  espaco: 'Fotos do espaço',
  cortes: 'Fotos dos cortes',
};

function ehUrlValida(texto) {
  try {
    const url = new URL(texto);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

class Foto {
  static CATEGORIAS = CATEGORIAS;

  static ehCategoriaValida(categoria) {
    return Object.hasOwn(CATEGORIAS, categoria);
  }

  /** Regra 20: galerias "espaco" e "cortes". */
  static validar(dados) {
    const erros = [];
    const corpo = dados && typeof dados === 'object' && !Array.isArray(dados) ? dados : {};

    if (!Foto.ehCategoriaValida(corpo.categoria)) {
      erros.push({ campo: 'categoria', mensagem: 'A categoria deve ser: espaco ou cortes.' });
    }

    if (typeof corpo.url !== 'string' || !corpo.url.trim()) {
      erros.push({ campo: 'url', mensagem: 'A URL da foto é obrigatória.' });
    } else if (corpo.url.trim().length > 500 || !ehUrlValida(corpo.url.trim())) {
      erros.push({ campo: 'url', mensagem: 'A URL deve ser válida e começar com http:// ou https://.' });
    }

    if (corpo.descricao !== undefined && corpo.descricao !== null) {
      if (typeof corpo.descricao !== 'string') {
        erros.push({ campo: 'descricao', mensagem: 'A descrição deve ser um texto.' });
      } else if (corpo.descricao.trim().length > 255) {
        erros.push({ campo: 'descricao', mensagem: 'A descrição deve ter no máximo 255 caracteres.' });
      }
    }

    if (erros.length) logger.debug('Validação de foto falhou', { erros });

    return {
      valido: erros.length === 0,
      erros,
      valores: erros.length
        ? null
        : {
            categoria: corpo.categoria,
            url: corpo.url.trim(),
            descricao: typeof corpo.descricao === 'string' ? corpo.descricao.trim() : '',
          },
    };
  }

  static paraResposta(foto) {
    return {
      id: foto.id,
      categoria: foto.categoria,
      categoriaDescricao: CATEGORIAS[foto.categoria],
      url: foto.url,
      descricao: foto.descricao,
      criadoEm: foto.criadoEm,
    };
  }
}

module.exports = Foto;
