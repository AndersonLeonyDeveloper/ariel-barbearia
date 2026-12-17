const { criarLogger } = require('../utils/logger');
const { formatarMoeda } = require('../utils/formatadores');

const logger = criarLogger('Model:Servico');

const CATEGORIAS = {
  corte: 'Corte de cabelo',
  barba: 'Barba',
  extra: 'Serviços extras',
};

function temNoMaximoDuasCasas(valor) {
  return Math.abs(valor * 100 - Math.round(valor * 100)) < 1e-9;
}

class Servico {
  static CATEGORIAS = CATEGORIAS;

  static ehCategoriaValida(categoria) {
    return Object.hasOwn(CATEGORIAS, categoria);
  }

  /** Regras 1, 2 e 3: categoria, nome e valor positivo em reais. */
  static validar(dados) {
    const erros = [];
    const corpo = dados && typeof dados === 'object' && !Array.isArray(dados) ? dados : {};

    if (typeof corpo.nome !== 'string' || !corpo.nome.trim()) {
      erros.push({ campo: 'nome', mensagem: 'O nome é obrigatório.' });
    } else if (corpo.nome.trim().length > 80) {
      erros.push({ campo: 'nome', mensagem: 'O nome deve ter no máximo 80 caracteres.' });
    }

    if (corpo.descricao !== undefined && corpo.descricao !== null) {
      if (typeof corpo.descricao !== 'string') {
        erros.push({ campo: 'descricao', mensagem: 'A descrição deve ser um texto.' });
      } else if (corpo.descricao.trim().length > 255) {
        erros.push({ campo: 'descricao', mensagem: 'A descrição deve ter no máximo 255 caracteres.' });
      }
    }

    if (!Servico.ehCategoriaValida(corpo.categoria)) {
      erros.push({ campo: 'categoria', mensagem: 'A categoria deve ser: corte, barba ou extra.' });
    }

    if (typeof corpo.valor !== 'number' || !Number.isFinite(corpo.valor)) {
      erros.push({ campo: 'valor', mensagem: 'O valor é obrigatório e deve ser numérico.' });
    } else if (corpo.valor <= 0) {
      erros.push({ campo: 'valor', mensagem: 'O valor deve ser maior que zero.' });
    } else if (!temNoMaximoDuasCasas(corpo.valor)) {
      erros.push({ campo: 'valor', mensagem: 'O valor deve ter no máximo 2 casas decimais.' });
    }

    if (erros.length) logger.debug('Validação de serviço falhou', { erros });

    return {
      valido: erros.length === 0,
      erros,
      valores: erros.length
        ? null
        : {
            nome: corpo.nome.trim(),
            descricao: typeof corpo.descricao === 'string' ? corpo.descricao.trim() : '',
            categoria: corpo.categoria,
            valor: Math.round(corpo.valor * 100) / 100,
          },
    };
  }

  static paraResposta(servico) {
    return {
      id: servico.id,
      nome: servico.nome,
      descricao: servico.descricao,
      categoria: servico.categoria,
      categoriaDescricao: CATEGORIAS[servico.categoria],
      valor: servico.valor,
      valorFormatado: formatarMoeda(servico.valor),
      criadoEm: servico.criadoEm,
      atualizadoEm: servico.atualizadoEm,
    };
  }
}

module.exports = Servico;
